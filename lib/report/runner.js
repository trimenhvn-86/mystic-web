/**
 * Chạy nền cho báo cáo của khách: mỗi lần gọi làm xong tối đa một chương rồi trả lại.
 * Hai nơi gọi: lịch chạy mỗi phút (/api/cron/lap-bao-cao) và trang chờ của khách (/api/bao-cao/tien-do).
 * Khóa theo báo cáo để không hai nơi cùng viết một chương (tốn tiền AI).
 */
import { getReport, saveReport, queueDel } from './store';
import { generateChapter } from './engine';
import { sendReportReady, notifyAdmin } from './notify';

const LOCK_MS = 200000;   // quá thời gian này coi như lần trước đã chết
const MAX_AUTO_TRIES = 3; // số lần tự thử lại một chương lỗi mạng

export const progress = (r) => {
  const total = r.chapters.length, done = r.chapters.filter((c) => c.status === 'ready').length;
  const pending = r.chapters.some((c) => c.status === 'queued' || (c.status === 'failed' && (c.autoTries || 0) < MAX_AUTO_TRIES));
  const stage = r.released ? 'xong' : pending ? 'dang-lap' : 'cho-duyet';
  return { stage, done, total };
};

async function settle(r) {
  // Hết chương cần làm: gỡ khỏi hàng đợi, rồi tự phát hành (nếu bật) hoặc báo admin vào duyệt.
  await queueDel(r.id);
  if (r.settledAt) return;
  r.settledAt = new Date().toISOString();
  const allReady = r.chapters.every((c) => c.status === 'ready');
  if (allReady && process.env.REPORT_AUTO_RELEASE === 'true') {
    r.released = true; r.releasedAt = r.settledAt; await saveReport(r);
    await sendReportReady(r);
  } else {
    await saveReport(r);
    await notifyAdmin(r, allReady ? 'đã lập xong, chờ duyệt và phát hành' : 'có chương cần xem lại');
  }
}

/** Làm một chương kế tiếp. Trả { busy } nếu báo cáo đang được xử lý, { advanced } nếu vừa xong một chương. */
export async function advance(id) {
  const r = await getReport(id);
  if (!r) { await queueDel(id); return { missing: true }; }
  if (r.released) { await queueDel(id); return { progress: progress(r) }; }
  if (r.lock && Date.now() - r.lock < LOCK_MS) return { busy: true, progress: progress(r) };
  const ch = r.chapters.find((c) => c.status === 'queued') || r.chapters.find((c) => c.status === 'failed' && (c.autoTries || 0) < MAX_AUTO_TRIES);
  if (!ch) { await settle(r); return { progress: progress(r) }; }
  r.lock = Date.now();
  if (ch.status === 'failed') ch.autoTries = (ch.autoTries || 0) + 1;
  await saveReport(r);
  let out;
  try { out = await generateChapter(id, ch.id); } finally {
    const again = await getReport(id);
    if (again) { again.lock = null; await saveReport(again); out = again; }
  }
  if (!progress(out).stage || progress(out).stage !== 'dang-lap') await settle(out);
  return { advanced: ch.id, progress: progress(out) };
}

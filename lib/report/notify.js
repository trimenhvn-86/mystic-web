/** Email gửi khách về báo cáo. Lỗi gửi thư không làm hỏng việc lập báo cáo. */
import { sendMail, mailerConfigured } from '../mailer';
import { sign, SITE } from '../emailToken';
import { saveReport } from './store';

export const reportUrl = (id) => `${SITE()}/bao-cao-cua-toi/${id}?k=${sign(`report:${id}`)}`;
const wrap = (inner) => `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#253B32;line-height:1.6">${inner}<hr style="border:none;border-top:1px solid #DDE5DE;margin:24px 0"><p style="font-size:12px;color:#52645B">Trí Mệnh · trimenh.com. Nội dung báo cáo mang tính tham khảo theo quan niệm truyền thống.</p></div>`;

async function send(r, flag, subject, html, text) {
  if (!r.email || r[flag] || !mailerConfigured()) return false;
  try { await sendMail({ to: r.email, subject, html: wrap(html), text }); r[flag] = new Date().toISOString(); await saveReport(r); return true; } catch (e) { return false; }
}

export function sendReportStarted(r) {
  const u = reportUrl(r.id);
  return send(r, 'startedMailAt', 'Trí Mệnh đang lập báo cáo của bạn',
    `<p>Chào ${r.profile.name},</p><p>Chúng tôi đã nhận hồ sơ và đang lập báo cáo cho bạn. Việc này mất vài phút, sau đó báo cáo được đội ngũ Trí Mệnh xem lại rồi gửi tới bạn.</p><p>Bạn có thể mở trang theo dõi tiến độ bất cứ lúc nào, hoặc đóng trang và đợi email:</p><p><a href="${u}" style="background:#146B50;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Theo dõi báo cáo</a></p>`,
    `Chào ${r.profile.name}, Trí Mệnh đang lập báo cáo cho bạn. Theo dõi tại: ${u}`);
}
export function sendReportReady(r) {
  const u = reportUrl(r.id);
  return send(r, 'readyMailAt', 'Báo cáo của bạn đã sẵn sàng',
    `<p>Chào ${r.profile.name},</p><p>Báo cáo của bạn đã hoàn tất. Bạn có thể đọc trực tuyến và bấm nút “Tải PDF” trên trang để lưu về máy.</p><p><a href="${u}" style="background:#146B50;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Mở báo cáo</a></p><p style="font-size:13px">Báo cáo có chứa ngày giờ sinh của bạn, vui lòng không chia sẻ công khai.</p>`,
    `Chào ${r.profile.name}, báo cáo của bạn đã sẵn sàng: ${u}`);
}
export async function notifyAdmin(r, why) {
  const to = process.env.REPORT_ADMIN_EMAIL;
  if (!to || !mailerConfigured()) return false;
  try { await sendMail({ to, subject: `Báo cáo ${r.id} ${why}`, html: wrap(`<p>Báo cáo <b>${r.id}</b> của ${r.profile.name} ${why}.</p><p>Vào ${SITE()}/admin/bao-cao để xem và phát hành.</p>`), text: `Báo cáo ${r.id} ${why}. Vào ${SITE()}/admin/bao-cao` }); return true; } catch (e) { return false; }
}

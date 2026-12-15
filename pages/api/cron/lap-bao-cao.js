/** Mỗi phút: làm tiếp một chương cho các báo cáo của khách đang lập (khi khách đã đóng trang chờ). Hàng đợi rỗng thì không làm gì. */
import { queueAll } from '../../../lib/report/store';
import { advance } from '../../../lib/report/runner';

export const config = { maxDuration: 180 };

export default async function handler(req, res) {
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end();
  const ids = await queueAll();
  if (!ids.length) return res.status(200).json({ queue: 0 });
  const started = Date.now(), done = [];
  for (const id of ids) {
    if (Date.now() - started > 25000) break; // chừa thời gian cho một chương
    try { const out = await advance(id); if (out.advanced) done.push(id); } catch (e) { /* báo cáo này lỗi, để vòng sau */ }
  }
  return res.status(200).json({ queue: ids.length, advanced: done });
}

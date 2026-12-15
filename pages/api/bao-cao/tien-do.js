/** Trang chờ của khách gọi liên tục: trả tiến độ và (nếu không ai đang viết) làm xong thêm một chương. Cần đúng khóa k của báo cáo. */
import { getReport } from '../../../lib/report/store';
import { advance, progress } from '../../../lib/report/runner';
import { verify } from '../../../lib/emailToken';

export const config = { maxDuration: 180 };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const id = String(req.query.id || ''), k = String(req.query.k || '');
  if (!id || !verify(`report:${id}`, k)) return res.status(404).json({ error: 'Không tìm thấy báo cáo.' });
  const r = await getReport(id);
  if (!r) return res.status(404).json({ error: 'Không tìm thấy báo cáo.' });
  if (r.released) return res.status(200).json(progress(r));
  if (req.query.lam === '1') {
    try { const out = await advance(id); return res.status(200).json(out.progress || progress(r)); } catch (e) { return res.status(200).json(progress(r)); }
  }
  return res.status(200).json(progress(r));
}

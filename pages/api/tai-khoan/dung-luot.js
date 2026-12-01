import { safe } from '../../../lib/safe';
import { requireUser, consume, usage } from '../../../lib/users';

/** Mọi tính năng tốn hạn mức (xuất PDF, báo cáo...) gọi API này TRƯỚC khi tạo kết quả. 402 = hết lượt. */
async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const u = await requireUser(req, res);
  if (!u) return;
  const key = String((req.body || {}).key || '').slice(0, 40) || undefined;
  const ok = await consume(u, key);
  if (!ok) return res.status(402).json({ error: 'Bạn đã dùng hết lượt trong tháng này. Nâng cấp gói hoặc chờ sang tháng mới.', usage: usage(u) });
  return res.status(200).json({ ok: true, usage: usage(u) });
}

export default safe(handler);

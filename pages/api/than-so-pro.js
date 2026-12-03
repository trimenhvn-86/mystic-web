import { safe } from '../../lib/safe';
import { getAccess } from '../../lib/session';
import { consume, usage } from '../../lib/users';
import { computeSo, computeCompat } from '../../lib/thanSoPro';
import lifePath from '../../content/numerology/life-path.json';

/** Thần số học Pro. Chỉ gói trả phí; nội dung chỉ nằm ở máy chủ. Mở lại cùng hồ sơ trong tháng không tốn thêm lượt. */
async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const { user, paid } = await getAccess(req);
  if (!user) return res.status(401).json({ error: 'Bạn cần đăng nhập.' });
  if (!paid) return res.status(403).json({ error: 'Thần số học chi tiết dành cho gói trả phí.', code: 'upgrade' });
  const b = req.body || {};
  const list = user.profiles || [];
  const p1 = list.find((p) => p.id === String(b.id || ''));
  if (!p1) return res.status(404).json({ error: 'Không thấy hồ sơ.' });
  const p2 = b.id2 ? list.find((p) => p.id === String(b.id2)) : null;
  if (b.id2 && (!p2 || p2.id === p1.id)) return res.status(404).json({ error: 'Không thấy hồ sơ thứ hai.' });

  const ok = await consume(user, `tsp:${p1.id}${p2 ? ':' + p2.id : ''}`);
  if (!ok) return res.status(402).json({ error: 'Bạn đã dùng hết lượt trong tháng này. Nâng cấp gói hoặc chờ sang tháng mới.', usage: usage(user) });

  const r = computeSo(p1);
  r.lpText = lifePath[String(r.lifePath)] || null;
  r.core[0].text = r.lpText ? r.lpText.tongQuan : '';
  const out = { data: r, usage: usage(user) };
  if (p2) out.compat = computeCompat(p1, p2);
  return res.status(200).json(out);
}
export default safe(handler);

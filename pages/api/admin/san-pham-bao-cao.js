import { guard } from '../../../lib/adminAuth';
import { getProducts, PRODUCT_CODES } from '../../../lib/report/products';
import { saveProductConfig, getProductConfig } from '../../../lib/report/store';

/** Admin cấu hình sản phẩm báo cáo: tên, giá, khuyến mại, hoa hồng, trạng thái công bố, quyền lợi. Không viết cứng giá trong mã. */
export default async function handler(req, res) {
  if (guard(req, res)) return;
  if (req.method === 'GET') return res.status(200).json({ products: await getProducts() });
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  if (!PRODUCT_CODES.includes(b.code)) return res.status(400).json({ error: 'Sản phẩm không đúng.' });
  const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
  const cur = (await getProductConfig(b.code)) || {};
  const next = { ...cur };
  if (typeof b.name === 'string' && b.name.trim()) next.name = b.name.trim().slice(0, 120);
  if (b.price !== undefined) { const n = num(b.price, 0, 100000000); if (n === null) return res.status(400).json({ error: 'Giá không hợp lệ.' }); next.price = Math.round(n); }
  if (b.promoPrice !== undefined) { if (b.promoPrice === '' || b.promoPrice === null) next.promoPrice = null; else { const n = num(b.promoPrice, 0, 100000000); if (n === null) return res.status(400).json({ error: 'Giá khuyến mại không hợp lệ.' }); next.promoPrice = Math.round(n); } }
  if (b.commission !== undefined) { const n = num(b.commission, 0, 0.9); if (n === null) return res.status(400).json({ error: 'Hoa hồng từ 0 đến 0,9.' }); next.commission = n; }
  if (b.published !== undefined) next.published = !!b.published;
  if (Array.isArray(b.perks)) next.perks = b.perks.map((x) => String(x).slice(0, 200)).slice(0, 12);
  await saveProductConfig(b.code, next);
  return res.status(200).json({ products: await getProducts() });
}

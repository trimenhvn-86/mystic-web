import crypto from 'crypto';
import { getOrder, markPaid } from '../../../lib/orders';

/**
 * SePay gọi vào đây khi có tiền vào tài khoản. Đặt biến SEPAY_API_KEY, rồi khai trong SePay:
 * URL https://trimenh.com/api/webhook/sepay, kiểu xác thực "API Key" cùng giá trị.
 * Nội dung chuyển khoản phải chứa mã đơn (TMxxxxxx). Chưa thử với SePay thật: hãy chạy thử đơn nhỏ.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const key = process.env.SEPAY_API_KEY;
  const got = String(req.headers.authorization || '').replace(/^Apikey\s+/i, '');
  const a = crypto.createHash('sha256').update(got).digest(), b = crypto.createHash('sha256').update(String(key || '')).digest();
  if (!key || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ success: false });
  const p = req.body || {};
  if (p.transferType && p.transferType !== 'in') return res.status(200).json({ success: true, ignored: true });
  const m = String(p.content || p.code || '').toUpperCase().match(/TM[A-Z0-9]{6}/);
  if (!m) return res.status(200).json({ success: true, ignored: 'no-order-code' });
  const order = await getOrder(m[0]);
  if (!order) return res.status(200).json({ success: true, ignored: 'unknown-order' });
  if (Number(p.transferAmount) < Number(order.amount)) return res.status(200).json({ success: true, ignored: 'amount-too-low' });
  try { await markPaid(order.id, 'sepay'); } catch (e) { return res.status(500).json({ success: false, error: e.message }); }
  return res.status(200).json({ success: true });
}

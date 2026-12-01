import { guard } from '../../../lib/adminAuth';
import { allOrders, markPaid, cancelOrder } from '../../../lib/orders';

export default async function handler(req, res) {
  if (guard(req, res)) return;
  if (req.method === 'GET') return res.status(200).json({ orders: await allOrders() });
  if (req.method === 'POST') {
    const { id, action } = req.body || {};
    try {
      const o = action === 'cancel' ? await cancelOrder(id) : await markPaid(id, 'admin');
      return res.status(200).json({ order: o });
    } catch (e) { return res.status(400).json({ error: e.message }); }
  }
  return res.status(405).end();
}

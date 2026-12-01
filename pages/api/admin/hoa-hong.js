import { guard } from '../../../lib/adminAuth';
import { allOrders, ORDERS } from '../../../lib/orders';
import { hset } from '../../../lib/redis';
import { REFUND_DAYS, MIN_PAYOUT } from '../../../lib/plans';

export default async function handler(req, res) {
  if (guard(req, res)) return;
  const cut = Date.now() - REFUND_DAYS * 86400000;
  const orders = (await allOrders()).filter((o) => o.status === 'paid' && o.agentEmail && o.commission > 0);
  if (req.method === 'POST') {
    // đánh dấu đã chi cho một đại lý: chỉ các đơn đã qua thời gian hoàn tiền
    const email = String((req.body || {}).email || '');
    const todo = orders.filter((o) => o.agentEmail === email && !o.commissionPaid && new Date(o.paidAt).getTime() <= cut);
    const total = todo.reduce((s, o) => s + o.commission, 0);
    if (total < MIN_PAYOUT) return res.status(400).json({ error: `Chưa đủ mức chi tối thiểu ${MIN_PAYOUT.toLocaleString('vi-VN')}đ.` });
    for (const o of todo) { o.commissionPaid = true; o.commissionPaidAt = new Date().toISOString(); await hset(ORDERS, o.id, o); }
    return res.status(200).json({ paid: total, orders: todo.length });
  }
  const by = {};
  for (const o of orders) {
    const a = (by[o.agentEmail] = by[o.agentEmail] || { email: o.agentEmail, orders: 0, total: 0, waiting: 0, payable: 0, paidOut: 0 });
    a.orders++; a.total += o.commission;
    if (o.commissionPaid) a.paidOut += o.commission;
    else if (new Date(o.paidAt).getTime() > cut) a.waiting += o.commission;
    else a.payable += o.commission;
  }
  return res.status(200).json({ agents: Object.values(by).sort((a, b) => b.payable - a.payable), minPayout: MIN_PAYOUT });
}

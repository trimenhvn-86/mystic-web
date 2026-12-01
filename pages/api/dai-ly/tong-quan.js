import { safe } from '../../../lib/safe';
import { requireUser, allUsers } from '../../../lib/users';
import { allOrders } from '../../../lib/orders';
import { REFUND_DAYS, MIN_PAYOUT } from '../../../lib/plans';

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const u = await requireUser(req, res);
  if (!u) return;
  if (!u.agent) return res.status(403).json({ error: 'Bạn chưa là đại lý.' });
  const [users, orders] = await Promise.all([allUsers(), allOrders()]);
  const referred = users.filter((x) => x.refBy === u.agent.code);
  const mine = orders.filter((o) => o.agentEmail === u.email && o.status === 'paid');
  const cut = Date.now() - REFUND_DAYS * 86400000;
  const sum = (arr) => arr.reduce((s, o) => s + (o.commission || 0), 0);
  const eligible = mine.filter((o) => !o.commissionPaid && new Date(o.paidAt).getTime() <= cut);
  return res.status(200).json({
    code: u.agent.code, tier: u.agent.tier, proExpires: u.agent.proExpires || null, paidCount: u.agent.paidCount || 0,
    signups: referred.length,
    totalCommission: sum(mine), paidOut: sum(mine.filter((o) => o.commissionPaid)),
    waiting: sum(mine.filter((o) => !o.commissionPaid && new Date(o.paidAt).getTime() > cut)),
    payable: sum(eligible), minPayout: MIN_PAYOUT,
    recent: mine.slice(0, 20).map((o) => ({ id: o.id, name: o.name, amount: o.amount, commission: o.commission, rate: o.rate, paidAt: o.paidAt, commissionPaid: o.commissionPaid, customer: o.email.replace(/^(.).*(@.*)$/, '$1***$2') }))
  });
}

export default safe(handler);

import { currentUser, publicUser, usage, activePlan, agentTier, limits } from '../../../lib/users';
import { salesOpen, bankInfo } from '../../../lib/orders';
import { isReportTester } from '../../../lib/plans';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const u = await currentUser(req);
  if (!u) return res.status(200).json({ user: null, salesOpen: salesOpen() });
  const tier = agentTier(u);
  return res.status(200).json({
    user: publicUser(u), plan: activePlan(u), limits: limits(u), usage: usage(u),
    agentTier: tier ? tier.id : null, salesOpen: salesOpen(), reportTester: isReportTester(u.email), bank: bankInfo()
  });
}

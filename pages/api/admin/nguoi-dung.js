import { guard } from '../../../lib/adminAuth';
import { allUsers, getUser, saveUser, publicUser, usage, normEmail } from '../../../lib/users';
import { PLANS } from '../../../lib/plans';

export default async function handler(req, res) {
  if (guard(req, res)) return;
  if (req.method === 'GET') {
    const list = (await allUsers()).map((u) => ({ ...publicUser(u), profiles: (u.profiles || []).length, usage: usage(u) }))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return res.status(200).json({ users: list, plans: Object.keys(PLANS) });
  }
  if (req.method === 'POST') {
    const b = req.body || {};
    const u = await getUser(normEmail(b.email));
    if (!u) return res.status(404).json({ error: 'Không thấy người dùng.' });
    if (b.plan !== undefined) {
      if (!PLANS[b.plan]) return res.status(400).json({ error: 'Gói không đúng.' });
      u.plan = b.plan;
      u.planExpires = b.plan === 'free' ? null : (b.planExpires ? new Date(b.planExpires + 'T23:59:59+07:00').toISOString() : new Date(Date.now() + 365 * 86400000).toISOString());
    }
    if (b.bonusProfiles !== undefined || b.bonusPdf !== undefined) {
      u.bonus = { profiles: Math.max(0, Number(b.bonusProfiles) || 0), pdf: Math.max(0, Number(b.bonusPdf) || 0) };
    }
    if (b.credits !== undefined) u.credits = Math.max(0, Number(b.credits) || 0);
    if (b.blocked !== undefined) u.blocked = !!b.blocked;
    if (b.agentStatus && u.agent) u.agent.status = b.agentStatus === 'blocked' ? 'blocked' : 'active';
    if (b.resetUsage) u.used = {};
    await saveUser(u);
    return res.status(200).json({ user: { ...publicUser(u), profiles: (u.profiles || []).length, usage: usage(u) } });
  }
  return res.status(405).end();
}

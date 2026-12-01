import { safe } from '../../../lib/safe';
import { hset } from '../../../lib/redis';
import { requireUser, saveUser, newCode, CODES } from '../../../lib/users';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const u = await requireUser(req, res);
  if (!u) return;
  if (u.agent) return res.status(200).json({ ok: true, code: u.agent.code });
  u.agent = { tier: 'ctv', code: await newCode(), status: 'active', paidCount: 0, createdAt: new Date().toISOString() };
  await hset(CODES, u.agent.code, u.email);
  await saveUser(u);
  return res.status(200).json({ ok: true, code: u.agent.code });
}

export default safe(handler);

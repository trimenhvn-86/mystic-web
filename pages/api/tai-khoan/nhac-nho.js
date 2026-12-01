import { safe } from '../../../lib/safe';
import { requireUser, saveUser } from '../../../lib/users';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const u = await requireUser(req, res);
  if (!u) return;
  u.remind = !!(req.body || {}).on;
  await saveUser(u);
  return res.status(200).json({ ok: true, remind: u.remind });
}

export default safe(handler);

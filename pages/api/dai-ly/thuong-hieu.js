import { safe } from '../../../lib/safe';
import { requireUser, saveUser } from '../../../lib/users';

/** Tên và liên hệ của đại lý in trên báo cáo (chỉ hiện khi là Đại lý Pro). */
async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const u = await requireUser(req, res);
  if (!u) return;
  if (!u.agent) return res.status(403).json({ error: 'Bạn chưa là đại lý.' });
  const b = req.body || {};
  u.agent.brand = { name: String(b.name || '').trim().slice(0, 60), phone: String(b.phone || '').trim().slice(0, 30), email: String(b.email || '').trim().slice(0, 80) };
  await saveUser(u);
  return res.status(200).json({ ok: true, brand: u.agent.brand });
}

export default safe(handler);

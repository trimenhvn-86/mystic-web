import { safe } from '../../../lib/safe';
import { getUser, saveUser, hashPassword, normEmail } from '../../../lib/users';
import { verify } from '../../../lib/emailToken';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  const email = normEmail(Buffer.from(String(b.e || ''), 'base64url').toString('utf8'));
  const u = email ? await getUser(email) : null;
  const ok = u && Number(b.x) > Date.now() && verify(`reset:${email}:${b.x}:${String(u.hash).slice(0, 12)}`, b.s);
  if (!ok) return res.status(400).json({ error: 'Liên kết đã hết hạn hoặc đã dùng rồi. Bạn yêu cầu lại nhé.' });
  if (String(b.password || '').length < 8) return res.status(400).json({ error: 'Mật khẩu cần ít nhất 8 ký tự.' });
  Object.assign(u, hashPassword(b.password));
  await saveUser(u);
  return res.status(200).json({ ok: true });
}

export default safe(handler);

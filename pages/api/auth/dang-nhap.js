import { safe } from '../../../lib/safe';
import { redisConfigured } from '../../../lib/redis';
import { getUser, checkPw, normEmail, sessionCookie, clearSession, publicUser } from '../../../lib/users';

async function handler(req, res) {
  if (req.method === 'DELETE') { res.setHeader('Set-Cookie', clearSession()); return res.status(200).json({ ok: true }); }
  if (req.method !== 'POST') return res.status(405).end();
  if (!redisConfigured()) return res.status(503).json({ error: 'Hệ thống tài khoản chưa được cài đặt.' });
  await new Promise((r) => setTimeout(r, 500)); // làm chậm việc đoán mật khẩu
  const b = req.body || {};
  const u = await getUser(normEmail(b.email));
  if (!u || u.blocked || !checkPw(u, b.password || '')) return res.status(401).json({ error: 'Email hoặc mật khẩu chưa đúng.' });
  res.setHeader('Set-Cookie', sessionCookie(u.email));
  return res.status(200).json({ ok: true, user: publicUser(u) });
}

export default safe(handler);

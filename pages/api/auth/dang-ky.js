import { safe } from '../../../lib/safe';
import { redisConfigured, hset, hget } from '../../../lib/redis';
import { getUser, saveUser, hashPassword, normEmail, validEmail, sessionCookie, publicUser, newCode, CODES } from '../../../lib/users';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!redisConfigured()) return res.status(503).json({ error: 'Hệ thống tài khoản chưa được cài đặt.' });
  const b = req.body || {};
  const email = normEmail(b.email);
  const name = String(b.name || '').trim().slice(0, 80);
  if (!validEmail(email)) return res.status(400).json({ error: 'Email chưa đúng.' });
  if (!name) return res.status(400).json({ error: 'Bạn nhập họ tên giúp.' });
  if (String(b.password || '').length < 8) return res.status(400).json({ error: 'Mật khẩu cần ít nhất 8 ký tự.' });
  if (await getUser(email)) return res.status(409).json({ error: 'Email này đã có tài khoản. Bạn đăng nhập nhé.' });

  // mã giới thiệu: ưu tiên ô nhập, sau đó cookie 60 ngày (last-click)
  const cookieRef = (String(req.headers.cookie || '').match(/(?:^|;\s*)tm_ref=([A-Za-z0-9]+)/) || [])[1];
  let refBy = String(b.ref || cookieRef || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  if (refBy) {
    const owner = await hget(CODES, refBy);
    if (!owner || owner === email) refBy = '';
  }

  const { salt, hash } = hashPassword(b.password);
  const user = { email, name, salt, hash, plan: 'free', profiles: [], used: {}, credits: 0, refBy: refBy || null, createdAt: new Date().toISOString() };
  if (b.dai_ly) {
    user.agent = { tier: 'ctv', code: await newCode(), status: 'active', paidCount: 0, createdAt: user.createdAt };
    await hset(CODES, user.agent.code, email);
  }
  await saveUser(user);
  res.setHeader('Set-Cookie', sessionCookie(email));
  return res.status(200).json({ ok: true, user: publicUser(user) });
}

export default safe(handler);

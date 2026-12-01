import { readLink } from '../../lib/emailToken';
import { getUser, saveUser } from '../../lib/users';

/** Liên kết tắt email nhắc ngày tốt trong thư (bấm hoặc POST một chạm). */
export default async function handler(req, res) {
  const email = readLink('nhac-huy', req.query);
  if (!email) return res.redirect(302, '/dang-ky/loi');
  const u = await getUser(email);
  if (u) { u.remind = false; await saveUser(u); }
  if (req.method === 'POST') return res.status(200).end();
  return res.redirect(302, '/dang-ky/huy');
}

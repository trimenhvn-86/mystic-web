import { safe } from '../../../lib/safe';
import { getUser, normEmail } from '../../../lib/users';
import { sign, SITE } from '../../../lib/emailToken';
import { sendMail, mailerConfigured } from '../../../lib/mailer';
import { wrap, textToHtml, textOnly } from '../../../lib/emailTemplates';

/** Luôn trả "đã gửi" dù email có tồn tại hay không, để không lộ ai có tài khoản. */
async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const email = normEmail((req.body || {}).email);
  const u = email ? await getUser(email) : null;
  if (u && mailerConfigured()) {
    const exp = Date.now() + 3600000;
    const frag = String(u.hash).slice(0, 12); // đổi mật khẩu xong thì liên kết cũ hết hiệu lực
    const url = `${SITE()}/dat-lai-mat-khau?e=${Buffer.from(email).toString('base64url')}&x=${exp}&s=${sign(`reset:${email}:${exp}:${frag}`)}`;
    const text = `Chào ${u.name},\n\nBạn vừa yêu cầu đặt lại mật khẩu TriMenh. Bấm liên kết dưới đây trong vòng 1 giờ:\n\n[Đặt lại mật khẩu](${url})\n\nNếu không phải bạn, hãy bỏ qua email này.`;
    try { await sendMail({ to: email, subject: 'Đặt lại mật khẩu TriMenh', html: wrap({ bodyHtml: textToHtml(text), preheader: 'Liên kết có hiệu lực 1 giờ' }), text: textOnly(text) }); } catch (e) { /* không báo lỗi ra ngoài */ }
  }
  return res.status(200).json({ ok: true });
}

export default safe(handler);

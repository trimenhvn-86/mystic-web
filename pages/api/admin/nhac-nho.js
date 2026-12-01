import { guard } from '../../../lib/adminAuth';
import { mailerConfigured } from '../../../lib/mailer';
import { getUser, normEmail } from '../../../lib/users';
import { getVietnamNow } from '../../../lib/vnDate';
import { buildReminder, sendReminder, reminderRecipients } from '../../../lib/nhacNho';
import { lpush } from '../../../lib/redis';

export const config = { maxDuration: 60 };

/** GET: xem trước cho một email (?email=) hoặc người đầu tiên đủ điều kiện. POST {mode:'test'|'all'}. */
export default async function handler(req, res) {
  if (guard(req, res)) return;
  const now = getVietnamNow();
  let mm = now.getMonth() + 2, yyyy = now.getFullYear();
  if (mm > 12) { mm = 1; yyyy += 1; }
  const list = await reminderRecipients();
  if (req.method === 'GET') {
    const u = req.query.email ? await getUser(normEmail(req.query.email)) : list[0];
    if (!u) return res.status(200).json({ count: list.length, mm, yyyy, preview: null });
    const { subject, body } = buildReminder(u, mm, yyyy);
    return res.status(200).json({ count: list.length, mm, yyyy, preview: { email: u.email, subject, body } });
  }
  if (req.method !== 'POST') return res.status(405).end();
  if (!mailerConfigured()) return res.status(503).json({ error: 'Chưa đặt SMTP2GO_API_KEY.' });
  const { mode, email, offset = 0, totals } = req.body || {};
  if (mode === 'test') {
    const u = await getUser(normEmail(email));
    if (!u) return res.status(404).json({ error: 'Không thấy người dùng.' });
    await sendReminder(u, mm, yyyy);
    return res.status(200).json({ ok: true });
  }
  if (mode === 'all') {
    const slice = list.slice(offset, offset + 30);
    let sent = 0, failed = 0;
    for (const u of slice) { try { await sendReminder(u, mm, yyyy); sent++; } catch (e) { failed++; } }
    const next = offset + 30 < list.length ? offset + 30 : null;
    if (next === null && totals) await lpush('campaigns', { at: new Date().toISOString(), subject: `Nhắc ngày tốt ${mm}/${yyyy} theo hồ sơ`, sent: (totals.sent || 0) + sent, failed: (totals.failed || 0) + failed, total: list.length }).catch(() => {});
    return res.status(200).json({ sent, failed, next, total: list.length });
  }
  return res.status(400).json({ error: 'Chế độ không hợp lệ.' });
}

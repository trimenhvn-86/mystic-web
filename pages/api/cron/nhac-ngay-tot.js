/** Ngày 26 hằng tháng: gửi email nhắc ngày tốt theo hồ sơ cho khách trả phí. Chỉ chạy khi AUTO_SEND_EMAIL=true. */
import { getVietnamNow } from '../../../lib/vnDate';
import { sendReminder, reminderRecipients } from '../../../lib/nhacNho';
import { lpush } from '../../../lib/redis';

export const config = { maxDuration: 300 };

export default async function handler(req, res) {
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end();
  if (process.env.AUTO_SEND_EMAIL !== 'true') return res.status(200).json({ skipped: 'AUTO_SEND_EMAIL chưa bật' });
  const now = getVietnamNow();
  let mm = now.getMonth() + 2, yyyy = now.getFullYear();
  if (mm > 12) { mm = 1; yyyy += 1; }
  const list = await reminderRecipients();
  let sent = 0, failed = 0;
  for (const u of list) { try { await sendReminder(u, mm, yyyy); sent++; } catch (e) { failed++; } }
  await lpush('campaigns', { at: new Date().toISOString(), subject: `Nhắc ngày tốt ${mm}/${yyyy} theo hồ sơ`, sent, failed, total: list.length, auto: true }).catch(() => {});
  return res.status(200).json({ sent, failed });
}

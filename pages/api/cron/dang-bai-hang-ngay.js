/**
 * Mỗi ngày 00:10 (giờ VN) Vercel Cron gọi vào đây. Nếu còn bài hẹn đã đến ngày đăng thì kích hoạt build lại
 * qua Deploy Hook (biến VERCEL_DEPLOY_HOOK_URL: Vercel > Settings > Git > Deploy Hooks). Hết bài hẹn thì không làm gì.
 */
const data = require('../../../lib/cmsData.generated.json');

export default async function handler(req, res) {
  if (!process.env.CRON_SECRET || req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end();
  const today = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  const due = (data.scheduled || []).filter((d) => d <= today);
  if (!due.length) return res.status(200).json({ skipped: 'Không có bài đến hạn', remaining: (data.scheduled || []).length });
  if (!process.env.VERCEL_DEPLOY_HOOK_URL) return res.status(500).json({ error: 'Chưa đặt VERCEL_DEPLOY_HOOK_URL' });
  const r = await fetch(process.env.VERCEL_DEPLOY_HOOK_URL, { method: 'POST' });
  return res.status(r.ok ? 200 : 502).json({ triggered: r.ok, due: due.length });
}

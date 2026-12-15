import { guard } from '../../../lib/adminAuth';
import { createReport, generateChapter, saveReview } from '../../../lib/report/engine';
import { getReport, listReports, deleteReport } from '../../../lib/report/store';
import { PRODUCT_CODES, getProducts } from '../../../lib/report/products';
import { sign, SITE } from '../../../lib/emailToken';
import { saveReport } from '../../../lib/report/store';
import { buildVisuals } from '../../../lib/report/visuals';
import { sendReportReady } from '../../../lib/report/notify';
import { queueDel } from '../../../lib/report/store';
import { providerName, costConfigured } from '../../../lib/report/provider';

export const config = { maxDuration: 60 };
const brief = (r) => ({ id: r.id, product: r.product, name: r.profile && r.profile.name, createdAt: r.createdAt, status: r.status, chapters: r.chapters.length, ready: r.chapters.filter((c) => c.status === 'ready').length, cost: r.cost, scored: r.chapters.filter((c) => c.review).length });

export default async function handler(req, res) {
  if (guard(req, res)) return;
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      if (req.query.id) { const r = await getReport(String(req.query.id)); return r ? res.status(200).json({ report: { ...r, visuals: r.visuals || await buildVisuals(r.product, r.profile) } }) : res.status(404).json({ error: 'Không thấy báo cáo.' }); }
      return res.status(200).json({ reports: (await listReports()).map(brief), products: await getProducts(), provider: providerName(), costConfigured: costConfigured() });
    }
    if (req.method !== 'POST') return res.status(405).end();
    const b = req.body || {};
    if (b.action === 'create') {
      if (!PRODUCT_CODES.includes(b.product)) return res.status(400).json({ error: 'Sản phẩm không đúng.' });
      const r = await createReport({ product: b.product, profile: b.profile || {}, createdBy: 'admin' });
      return res.status(200).json({ report: r });
    }
    if (b.action === 'chapter') return res.status(200).json({ report: await generateChapter(String(b.id), String(b.chapter)) });
    if (b.action === 'review') return res.status(200).json({ report: await saveReview(String(b.id), String(b.chapter), { score: b.score, note: b.note, by: b.by }) });
    if (b.action === 'release') {
      const r = await getReport(String(b.id));
      if (!r) return res.status(404).json({ error: 'Không thấy báo cáo.' });
      if (r.status !== 'ready') return res.status(400).json({ error: 'Chỉ phát hành khi mọi chương đã xong.' });
      const unscored = r.chapters.filter((c) => !c.review).length;
      if (unscored && !b.force) return res.status(400).json({ error: `Còn ${unscored} chương chưa được chuyên gia chấm. Chấm xong hoặc chọn phát hành bất chấp.`, code: 'unscored' });
      r.released = !!(b.release !== false); r.releasedAt = new Date().toISOString(); await saveReport(r);
      await queueDel(r.id);
      const emailed = r.released && r.email ? await sendReportReady(r) : false;
      return res.status(200).json({ emailed, report: r, link: `${SITE()}/bao-cao-cua-toi/${r.id}?k=${sign(`report:${r.id}`)}` });
    }
    if (b.action === 'delete') { await deleteReport(String(b.id)); return res.status(200).json({ ok: true }); }
    return res.status(400).json({ error: 'Hành động không đúng.' });
  } catch (e) {
    return res.status(400).json({ error: e.message, code: e.code || null });
  }
}

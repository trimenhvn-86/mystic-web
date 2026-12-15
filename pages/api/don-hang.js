import { safe } from '../../lib/safe';
import { requireUser } from '../../lib/users';
import { createOrder, allOrders, salesOpen, bankInfo } from '../../lib/orders';
import { ITEMS, REPORT_ITEMS, isReportTester } from '../../lib/plans';
import { reportUrl } from '../../lib/report/notify';

async function handler(req, res) {
  const u = await requireUser(req, res);
  if (!u) return;
  if (req.method === 'GET') {
    const mine = (await allOrders()).filter((o) => o.email === u.email).map(({ commission, rate, agentEmail, commissionPaid, profile, ...o }) => ({ ...o, reportUrl: o.reportId ? reportUrl(o.reportId) : undefined }));
    return res.status(200).json({ orders: mine, bank: bankInfo() });
  }
  if (req.method === 'POST') {
    const id = String((req.body || {}).item || '');
    const testReport = !ITEMS[id] && REPORT_ITEMS[id] && isReportTester(u.email);
    if (!salesOpen() && !testReport) return res.status(403).json({ error: 'Chưa mở bán. Bạn quay lại sau nhé.' });
    if (!ITEMS[id] && !testReport) return res.status(400).json({ error: 'Gói không đúng.' });
    try { return res.status(200).json({ order: await createOrder(u, id, (req.body || {}).profile), bank: bankInfo() }); }
    catch (e) { return res.status(400).json({ error: e.message }); }
  }
  return res.status(405).end();
}

export default safe(handler);

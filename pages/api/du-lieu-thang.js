/**
 * pages/api/du-lieu-thang.js
 * Endpoint HTTP cong khai cho cong cu ben ngoai (VD tools.visamon) goi lay du lieu.
 * Logic tinh toan thuc su nam o lib/monthlyContentData.js (dung chung voi cron job noi bo).
 *
 * Cach goi: GET https://trimenh.com/api/du-lieu-thang
 *           GET https://trimenh.com/api/du-lieu-thang?mm=8&yyyy=2026
 */
import { buildTuViThangData } from '../../lib/monthlyContentData';
import { getVietnamNow } from '../../lib/vnDate';

export default function handler(req, res) {
  const today = getVietnamNow();
  const mm = req.query.mm ? Number(req.query.mm) : today.getMonth() + 1;
  const yyyy = req.query.yyyy ? Number(req.query.yyyy) : today.getFullYear();

  if (!Number.isInteger(yyyy) || yyyy < 2020 || yyyy > 2040) {
    return res.status(400).json({ error: 'Năm không hợp lệ (2020-2040)' });
  }
  if (!Number.isInteger(mm) || mm < 1 || mm > 12) {
    return res.status(400).json({ error: 'Tháng không hợp lệ (1-12)' });
  }

  try {
    const data = buildTuViThangData(mm, yyyy);
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=3600');
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

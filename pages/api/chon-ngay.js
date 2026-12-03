import { safe } from '../../lib/safe';
import { getAccess } from '../../lib/session';
import { limitsFor } from '../../lib/features';
import { chonNgay, chiNamSinh, occasions } from '../../lib/chonNgay';
import { getCanChiNam, convertSolar2Lunar } from '../../lib/lunar';
import { getVietnamNow } from '../../lib/vnDate';

const OCC = new Set(occasions.map((o) => o.slug));
const int = (v) => (Number.isInteger(Number(v)) ? Number(v) : NaN);
const validDate = (d) => d && d.yyyy >= 1900 && d.yyyy <= 2100 && d.mm >= 1 && d.mm <= 12 && d.dd >= 1 && d.dd <= new Date(d.yyyy, d.mm, 0).getDate();

/**
 * Chọn ngày theo tuổi. Giới hạn miễn phí / trả phí áp ở ĐÂY (máy chủ), không chỉ ở giao diện:
 * khách miễn phí chỉ nhận về 3 ngày đầu và số lượng còn lại, không nhận dữ liệu của phần còn lại.
 */
async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const { paid, plan } = await getAccess(req);
  const lim = limitsFor(paid);
  const b = req.body || {};
  const occ = String(b.occ || '');
  if (!OCC.has(occ)) return res.status(400).json({ error: 'Việc cần chọn ngày chưa đúng.' });

  const births = (Array.isArray(b.births) ? b.births : []).slice(0, lim.people).map((x) => ({ dd: int(x.dd), mm: int(x.mm), yyyy: int(x.yyyy) }));
  if (!births.length || !births.every(validDate)) return res.status(400).json({ error: 'Nhập ngày sinh dương lịch cho đúng, ví dụ 15/06/1990.' });

  const now = getVietnamNow();
  const today = { dd: now.getDate(), mm: now.getMonth() + 1, yyyy: now.getFullYear() };
  const from = b.from && validDate({ dd: int(b.from.dd), mm: int(b.from.mm), yyyy: int(b.from.yyyy) }) ? { dd: int(b.from.dd), mm: int(b.from.mm), yyyy: int(b.from.yyyy) } : today;
  const days = Math.min(lim.days, Math.max(7, int(b.days) || 30));

  const chiTuois = births.map((x) => chiNamSinh(x.dd, x.mm, x.yyyy));
  const canChis = births.map((x) => getCanChiNam(convertSolar2Lunar(x.dd, x.mm, x.yyyy).year));
  const r = chonNgay({ from, days, occ, chiTuois });
  const cut = (x) => ({ ...x, ly: x.ly.slice(0, lim.reasons), gioTot: lim.gio ? x.gioTot : [], luu: x.luu });
  const top = r.tot.slice(0, lim.top).map(cut);
  const base = { paid, plan, chiTuois, canChis, from, days, occ, soNgayTot: r.tot.length, soNgayTranh: r.tranh.length, top, locked: !paid, maxDays: lim.days };
  if (lim.tatca) {
    base.tatca = r.tot.map((x) => ({ iso: x.iso, dd: x.dd, mm: x.mm, yyyy: x.yyyy, thu: x.thu, diem: x.diem, canChiNgay: x.canChiNgay, amLich: x.amLich }));
    base.tranh = r.tranh;
  }
  return res.status(200).json(base);
}

export default safe(handler);

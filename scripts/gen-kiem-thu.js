/* Sinh bộ kiểm thử Tử Vi: đầu vào, kết quả PHẦN MỀM (JSON đầy đủ), bộ 150 tổ hợp. KHÔNG sinh dữ liệu chuẩn: chuẩn do chuyên gia cung cấp. */
import fs from 'fs';
import { exportChart, IZTRO_VERSION } from '../lib/report/tuviExport';
import { buildChart, diffTuHoa, gioIndex, RULESET, CHI } from '../lib/report/tuviVN';
import { cucNum, chinhTinhPos, menhThan, locTonPos, kinhPos, daPos, thienMaPos, tuanTriet } from '../lib/report/tuviCheck';
import { convertSolar2Lunar, convertLunar2Solar } from '../lib/lunar';


// Tự đối chiếu: iztro (qua Adapter) so với công thức độc lập. KHÔNG phải tiêu chuẩn nghiệm thu.
const lday = (a) => +a.lunarDate.match(/ngày (\d+)/)[1];
const lmon = (a) => +a.lunarDate.match(/tháng (?:nhuận )?(\d+)/)[1];
const posOf = (a, star) => { const p = a.palaces.find((x) => [...x.majorStars, ...x.minorStars].some((s) => s.name === star)); return p ? CHI.indexOf(p.earthlyBranch) : null; };
function tuKiem(a, hourIdx) {
  const r = []; const put = (truong, ok, chiTiet) => r.push({ truong, trangThai: ok ? 'PASS' : 'FAIL', ...(ok ? {} : { chiTiet }) });
  const D = lday(a), C = cucNum(a.fiveElementsClass), [can, chiNam] = a.chineseDate.split(' ');
  const exp = chinhTinhPos(D, C);
  for (const [st, p] of Object.entries(exp)) put(`chinhTinh.${st}`, posOf(a, st) === p, `phần mềm ${CHI[posOf(a, st)]} / công thức ${CHI[p]}`);
  const mt = menhThan(lmon(a), hourIdx);
  const menh = a.palaces.find((x) => x.name === 'Mệnh'), than = a.palaces.find((x) => x.isBodyPalace);
  put('anMenh', CHI.indexOf(menh.earthlyBranch) === mt.menh, `phần mềm ${menh.earthlyBranch} / công thức ${CHI[mt.menh]}`);
  put('anThan', CHI.indexOf(than.earthlyBranch) === mt.than, `phần mềm ${than.earthlyBranch} / công thức ${CHI[mt.than]}`);
  put('locTon', posOf(a, 'Lộc Tồn') === locTonPos(can), 'lệch'); put('kinhDuong', posOf(a, 'Kình Dương') === kinhPos(can), 'lệch');
  put('daLa', posOf(a, 'Đà La') === daPos(can), 'lệch'); put('thienMa', posOf(a, 'Thiên Mã') === thienMaPos(chiNam), 'lệch');
  put('thanCuHopLe', ['Mệnh', 'Phúc Đức', 'Quan Lộc', 'Thiên Di', 'Tài Bạch', 'Phu Thê'].includes(than.name), `Thân cư ${than.name}`);
  const dt = diffTuHoa(a); put('tuHoaNamSinh', dt.length === 0, dt.join('; '));
  return r;
}

const OUT = 'kiem-thu';
['', '/ket-qua-phan-mem', '/chuan-chuyen-gia'].forEach((d) => fs.mkdirSync(OUT + d, { recursive: true }));
let seed = 20261213; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296; const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const addDays = (y, m, d, n) => { const t = new Date(Date.UTC(y, m - 1, d + n)); return { yyyy: t.getUTCFullYear(), mm: t.getUTCMonth() + 1, dd: t.getUTCDate() }; };

const cases = []; let n = 0;
const add = (group, p, note = '') => cases.push({ id: `KT-${String(++n).padStart(3, '0')}`, group, note, input: { name: `KT-${String(n).padStart(3, '0')}`, gender: n % 2 ? 'nam' : 'nu', minute: 0, ...p } });

// 1. thường
for (let i = 0; i < 20; i++) add('thuong', { yyyy: rint(1976, 2005), mm: rint(1, 12), dd: rint(1, 28), hour: rint(2, 21), minute: rint(0, 59) });
// 2. giờ sinh đến phút quanh giờ Tý
const EDGE = [[22, 59, 'Hợi'], [23, 0, 'Tý'], [23, 59, 'Tý'], [0, 0, 'Tý'], [0, 59, 'Tý'], [1, 0, 'Sửu']];
for (const [y, m, d] of [[1990, 5, 15], [1985, 8, 3], [2000, 12, 20]]) for (const [h, mi, kq] of EDGE) add('gio-ty-theo-phut', { yyyy: y, mm: m, dd: d, hour: h, minute: mi }, `${h}:${String(mi).padStart(2, '0')} dự kiến giờ ${kq} (ngày dân sự không đổi)`);
// 3. tháng nhuận thực tế: ngày 1, 15, 16 và ngày cuối của tháng nhuận
const leapInfo = [];
for (const y of [1987, 1990, 1993, 2001, 2004, 2017, 2020, 2023, 2025]) {
  const days = [];
  for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 2, 1); t += 86400000) { const dt = new Date(t); const l = convertSolar2Lunar(dt.getUTCDate(), dt.getUTCMonth() + 1, dt.getUTCFullYear()); if (l.leap) days.push({ s: { yyyy: dt.getUTCFullYear(), mm: dt.getUTCMonth() + 1, dd: dt.getUTCDate() }, l }); }
  if (!days.length) continue;
  const by = (d) => days.find((x) => x.l.day === d);
  const last = days[days.length - 1];
  leapInfo.push(`${y}: nhuận tháng ${days[0].l.month}, ${days.length} ngày`);
  [['ngày 1', by(1)], ['ngày 15', by(15)], ['ngày 16', by(16)], [`ngày cuối (${last.l.day})`, last]].forEach(([lab, x]) => add('thang-nhuan', { ...x.s, hour: 10 }, `Nhuận tháng ${x.l.month} năm ${x.l.year}, ${lab} âm lịch`));
}
// 4. ranh giới năm âm lịch (mùng 1 Tết): ngày trước, đúng ngày, ngày sau; kèm 23:30 đêm giao thừa
for (const y of [1990, 1998, 2000, 2004, 2023]) {
  const t = convertLunar2Solar(1, 1, y, 0);
  const tet = { yyyy: t.year, mm: t.month, dd: t.day };
  [['trước Tết 1 ngày', -1], ['đúng mùng 1 Tết', 0], ['sau Tết 1 ngày', 1]].forEach(([lab, k]) => add('ranh-gioi-nam', { ...addDays(tet.yyyy, tet.mm, tet.dd, k), hour: 10 }, `${lab} (mùng 1 Tết ${y} = ${tet.dd}/${tet.mm}/${tet.yyyy})`));
}
{ const t = convertLunar2Solar(1, 1, 1990, 0); add('ranh-gioi-nam', { ...addDays(t.year, t.month, t.day, -1), hour: 23, minute: 30 }, '23:30 đêm trước mùng 1 Tết 1990: theo quy ước ngày dân sự vẫn là năm cũ');
  const u = convertLunar2Solar(1, 1, 2023, 0); add('ranh-gioi-nam', { yyyy: 2023, mm: 1, dd: 30, hour: 10 }, 'Sau Tết 2023 nhưng trước Lập Xuân: Tử Vi lấy năm theo mùng 1 Tết (Quý Mão)'); }
// 5. vô chính diệu
(async () => {
  let k = 0;
  for (let y = 1976; y <= 2005 && k < 10; y++) for (let m = 2; m <= 12 && k < 10; m += 3) for (let d = 3; d <= 27 && k < 10; d += 6) for (const h of [2, 8, 14, 20]) {
    const a = await buildChart({ yyyy: y, mm: m, dd: d, gender: 'nam', hour: h });
    if (!a.palaces.find((x) => x.name === 'Mệnh').majorStars.length) { add('vo-chinh-dieu', { yyyy: y, mm: m, dd: d, hour: h }); k++; break; }
  }

  // ---- xuất kết quả phần mềm
  const SPLIT = { ...RULESET, leap_month_policy: 'SPLIT_AT_15' };
  const summary = [];
  for (const c of cases) {
    const res = await exportChart(c.input);
    const out = { id: c.id, group: c.group, note: c.note, input: c.input, ketQua: res };
    if (c.group === 'thang-nhuan') { out.bienThe_fixLeap_true = await exportChart(c.input, SPLIT); const a = res, b = out.bienThe_fixLeap_true; out.fixLeapKhacNhau = a.menhChi !== b.menhChi || a.thanChi !== b.thanChi || a.cuc !== b.cuc || JSON.stringify(a.palaces.map((p) => p.major)) !== JSON.stringify(b.palaces.map((p) => p.major)); }
    // đối chiếu lịch âm: iztro (lunar-javascript) và lib/lunar.js của site
    const sl = convertSolar2Lunar(c.input.dd, c.input.mm, c.input.yyyy);
    out.doiChieuLich = { dungDeLapLaSo_lichVN: { day: res.lunar.day, month: res.lunar.month, leap: res.lunar.leap, year: res.lunar.year }, lib_lunar_js_cuaSite: { day: sl.day, month: sl.month, leap: !!sl.leap, year: sl.year }, iztroMacDinh_lichTrungQuoc: res.lichIztroMacDinhTrungQuoc };
    out.doiChieuLich.khop = JSON.stringify(out.doiChieuLich.dungDeLapLaSo_lichVN) === JSON.stringify(out.doiChieuLich.lib_lunar_js_cuaSite);
    out.doiChieuLich.khacLichTrungQuoc = res.khacLichTrungQuoc;
    out.tuKiemTra = { luuY: 'Phần mềm tự đối chiếu với công thức dự thảo. KHÔNG phải căn cứ nghiệm thu; chuẩn nghiệm thu nằm ở kiem-thu/chuan-chuyen-gia/', ketQua: tuKiem(await buildChart(c.input), gioIndex(c.input.hour)) };
    if (out.bienThe_fixLeap_true) out.bienThe_fixLeap_true.tuKiemTra = tuKiem(await buildChart(c.input, SPLIT), gioIndex(c.input.hour));
    fs.writeFileSync(`${OUT}/ket-qua-phan-mem/${c.id}.json`, JSON.stringify(out, null, 1));
    summary.push({ id: c.id, group: c.group, note: c.note, input: c.input });
  }
  fs.writeFileSync(`${OUT}/dau-vao.json`, JSON.stringify({ taoLuc: new Date().toISOString(), iztro: IZTRO_VERSION, ruleset: RULESET, thangNhuan: leapInfo, cases: summary }, null, 1));

  // ---- 150 tổ hợp riêng
  const need = new Set(); for (let D = 1; D <= 30; D++) for (let C = 2; C <= 6; C++) need.add(`${D}-${C}`);
  const found = {};
  for (let y = 1950; y <= 2030 && Object.keys(found).length < 150; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) for (const h of [0, 6, 12, 18]) {
    const a = await buildChart({ yyyy: y, mm: m, dd: d, gender: 'nam', hour: h });
    const D = +a.lunarDate.match(/ngày (\d+)/)[1], C = cucNum(a.fiveElementsClass), key = `${D}-${C}`;
    if (need.has(key) && !found[key]) found[key] = { mau: { yyyy: y, mm: m, dd: d, hour: h }, a };
    if (Object.keys(found).length >= 150) break;
  }
  const rows = [];
  for (let D = 1; D <= 30; D++) for (let C = 2; C <= 6; C++) {
    const f = found[`${D}-${C}`]; const exp = chinhTinhPos(D, C);
    if (!f) { rows.push({ ngayAm: D, cuc: C, trangThai: 'KHONG_TIM_DUOC_MAU' }); continue; }
    const sw = {}; for (const s of Object.keys(exp)) { const p = f.a.palaces.find((x) => x.majorStars.some((z) => z.name === s)); sw[s] = p ? p.earthlyBranch : null; }
    const loi = Object.keys(exp).filter((s) => sw[s] !== CHI[exp[s]]).map((s) => ({ truong: s, phanMem: sw[s], congThuc: CHI[exp[s]] }));
    rows.push({ ngayAm: D, cuc: C, hoSoMau: f.mau, phanMem: sw, congThuc: Object.fromEntries(Object.entries(exp).map(([s, v]) => [s, CHI[v]])), trangThai: loi.length ? 'FAIL' : 'PASS', loi });
  }
  fs.writeFileSync(`${OUT}/150-to-hop.json`, JSON.stringify({ moTa: 'An 14 chính tinh theo (ngày âm lịch 1–30) x (Cục 2–6). Chuẩn = công thức dự thảo TRIMENH-TUVI-VN, chuyên gia cần duyệt công thức này.', iztro: IZTRO_VERSION, rows }, null, 1));
  console.log('Đã tạo', cases.length, 'hồ sơ;', rows.filter((r) => r.trangThai === 'PASS').length, '/150 tổ hợp PASS');
})();

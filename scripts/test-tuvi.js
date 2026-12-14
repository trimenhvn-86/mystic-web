/* Đối chiếu iztro (qua Adapter) với phép tính độc lập theo TRIMENH-TUVI-VN. Chạy: xem scripts/chay-kiem-thu.md */
import { buildChart, diffTuHoa, RULESET, CHI, gioIndex } from '../lib/report/tuviVN';
import { cucNum, chinhTinhPos, menhThan, locTonPos, kinhPos, daPos, thienMaPos, tuViPos } from '../lib/report/tuviCheck';

const lunarDay = (a) => Number(a.lunarDate.match(/ngày (\d+)/)[1]);
const lunarMonth = (a) => Number(a.lunarDate.match(/tháng (?:nhuận )?(\d+)/)[1]);
const isLeap = (a) => /tháng nhuận/.test(a.lunarDate);
const idx = (b) => CHI.indexOf(b);
const posOf = (a, star) => { const p = a.palaces.find((x) => [...x.majorStars, ...x.minorStars].some((s) => s.name === star)); return p ? idx(p.earthlyBranch) : null; };

function check(a, hourIdx) {
  const errs = [];
  const D = lunarDay(a), C = cucNum(a.fiveElementsClass), can = a.chineseDate.split(' ')[0], chiNam = a.chineseDate.split(' ')[1];
  const exp = chinhTinhPos(D, C);
  for (const [s, p] of Object.entries(exp)) if (posOf(a, s) !== p) errs.push(`${s}: iztro ${CHI[posOf(a, s)]} khác công thức ${CHI[p]}`);
  const mt = menhThan(lunarMonth(a), hourIdx);
  const menh = a.palaces.find((x) => x.name === 'Mệnh'), than = a.palaces.find((x) => x.isBodyPalace);
  if (idx(menh.earthlyBranch) !== mt.menh) errs.push(`Mệnh iztro ${menh.earthlyBranch} khác ${CHI[mt.menh]}`);
  if (idx(than.earthlyBranch) !== mt.than) errs.push(`Thân iztro ${than.earthlyBranch} khác ${CHI[mt.than]}`);
  if (posOf(a, 'Lộc Tồn') !== locTonPos(can)) errs.push('Lộc Tồn lệch');
  if (posOf(a, 'Kình Dương') !== kinhPos(can)) errs.push('Kình Dương lệch');
  if (posOf(a, 'Đà La') !== daPos(can)) errs.push('Đà La lệch');
  if (posOf(a, 'Thiên Mã') !== thienMaPos(chiNam)) errs.push('Thiên Mã lệch');
  const thanOk = ['Mệnh', 'Phúc Đức', 'Quan Lộc', 'Thiên Di', 'Tài Bạch', 'Phu Thê'].includes(than.name);
  if (!thanOk) errs.push(`Thân cư ${than.name} không hợp lệ`);
  diffTuHoa(a).forEach((x) => errs.push('Tứ Hóa: ' + x));
  return errs;
}

(async () => {
  // 1. 150 tổ hợp ngày âm (1-30) x Cục (2-6): duyệt nhiều ngày sinh cho tới khi phủ kín
  const seen = new Set(); let charts = 0, bad = [];
  for (let y = 1976; y <= 2005 && seen.size < 150; y++) for (let m = 1; m <= 12 && seen.size < 150; m++) for (let d = 1; d <= 28; d += 1) for (const h of [0, 3, 7, 10]) {
    const a = await buildChart({ yyyy: y, mm: m, dd: d, gender: (d + m) % 2 ? 'nam' : 'nu', hour: h * 2 });
    charts++; const key = `${lunarDay(a)}-${cucNum(a.fiveElementsClass)}`;
    const e = check(a, gioIndex(h * 2)); if (e.length) bad.push(`${y}-${m}-${d} h${h * 2}: ${e.join('; ')}`);
    seen.add(key); if (seen.size >= 150 && charts > 4000) break;
  }
  console.log(`Tổ hợp ngày x Cục phủ được: ${seen.size}/150; số lá số kiểm: ${charts}; lỗi: ${bad.length}`);
  bad.slice(0, 8).forEach((x) => console.log('  ' + x));

  // 2. 100 hồ sơ tổng hợp theo nhóm
  const rnd = (() => { let s = 12345; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; })();
  const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const prof = [];
  for (let i = 0; i < 30; i++) prof.push(['thường', { yyyy: rint(1976, 2005), mm: rint(1, 12), dd: rint(1, 28), hour: rint(1, 22) }]);
  for (let i = 0; i < 15; i++) prof.push(['giờ Tý', { yyyy: rint(1976, 2005), mm: rint(1, 12), dd: rint(1, 28), hour: [23, 0, 0, 22, 1][i % 5], }]);
  const LEAP = [[1984, 10, 12], [1987, 6, 25], [1990, 5, 24], [1993, 3, 22], [1995, 8, 25], [1998, 5, 27], [2001, 4, 23], [2004, 2, 21], [2006, 7, 28]];
  for (let i = 0; i < 15; i++) { const l = LEAP[i % LEAP.length]; prof.push(['tháng nhuận', { yyyy: l[0], mm: l[1], dd: l[2] + (i % 12), hour: rint(1, 22) }]); }
  for (let i = 0; i < 10; i++) prof.push(['sát Tết', { yyyy: rint(1976, 2005), mm: i % 2 ? 2 : 1, dd: rint(18, 28), hour: rint(1, 22) }]);
  // 10 hồ sơ Mệnh vô chính diệu: tìm trong các ngày sinh
  for (let y = 1976, n = 0; y <= 2005 && n < 10; y++) for (let m = 1; m <= 12 && n < 10; m += 3) for (let d = 3; d <= 27 && n < 10; d += 5) for (const h of [2, 8, 14, 20]) {
    if (n >= 10) break; const a = await buildChart({ yyyy: y, mm: m, dd: d, gender: 'nam', hour: h });
    if (!a.palaces.find((x) => x.name === 'Mệnh').majorStars.length) { prof.push(['vô chính diệu', { yyyy: y, mm: m, dd: d, hour: h }]); n++; }
  }
  let mism = 0; const rows = [];
  for (let i = 0; i < prof.length; i++) {
    const [grp, p] = prof[i]; p.dd = Math.min(p.dd, 28); p.gender = i % 2 ? 'nam' : 'nu';
    const a = await buildChart(p); const e = check(a, gioIndex(p.hour));
    if (e.length) { mism++; console.log(`  [${grp}] ${p.yyyy}-${p.mm}-${p.dd} ${p.hour}h: ${e.join('; ')}`); }
    rows.push({ nhom: grp, ngaySinhDuongLich: `${p.dd}/${p.mm}/${p.yyyy}`, gio: p.hour, gioiTinh: p.gender, amLich: a.lunarDate, canChi: a.chineseDate, cuc: a.fiveElementsClass, menh: a.palaces.find((x) => x.name === 'Mệnh').earthlyBranch, than: a.palaces.find((x) => x.isBodyPalace).earthlyBranch, chinhTinhMenh: a.palaces.find((x) => x.name === 'Mệnh').majorStars.map((s) => s.name).join(', ') || 'vô chính diệu' });
  }
  console.log(`100 hồ sơ (kết quả theo công thức độc lập, CHƯA chuyên gia xác nhận): hồ sơ lệch ${mism}/${prof.length}`);
  require('fs').writeFileSync('/tmp/ho-so-kiem-thu-100.json', JSON.stringify({ ruleset: RULESET, ghiChu: 'Kết quả do phần mềm tính, cần chuyên gia đối chiếu', rows }, null, 1));

  // 3. Giờ Tý: 23h và 0h cùng ngày phải ra cùng ngày âm, giờ Tý
  const t23 = await buildChart({ yyyy: 1990, mm: 5, dd: 15, gender: 'nam', hour: 23 }), t0 = await buildChart({ yyyy: 1990, mm: 5, dd: 15, gender: 'nam', hour: 0 });
  console.log('Giờ Tý 23h và 0h cùng ngày dân sự:', t23.lunarDate === t0.lunarDate ? 'KHỚP' : 'LỆCH');
  // 4. Tháng nhuận: SAME_MONTH và SPLIT_AT_15 cho kết quả khác nhau với ngày sau 15
  const s1 = await buildChart({ yyyy: 2023, mm: 4, dd: 25, gender: 'nam', hour: 10 }), s2 = await buildChart({ yyyy: 2023, mm: 4, dd: 25, gender: 'nam', hour: 10 }, { ...RULESET, leap_month_policy: 'SPLIT_AT_15' });
  const l1 = await buildChart({ yyyy: 2023, mm: 4, dd: 15, gender: 'nam', hour: 10 }), l2 = await buildChart({ yyyy: 2023, mm: 4, dd: 15, gender: 'nam', hour: 10 }, { ...RULESET, leap_month_policy: 'SPLIT_AT_15' });
  console.log('2023-4-25 (ngày thường):', s1.palaces.find((x) => x.name === 'Mệnh').earthlyBranch, s2.palaces.find((x) => x.name === 'Mệnh').earthlyBranch);
  const pairs = [];
  for (const [dd, mm] of [[22, 3], [5, 4], [12, 4], [20, 4], [28, 4]]) { const a = await buildChart({ yyyy: 2023, mm, dd, gender: 'nam', hour: 10 }), b = await buildChart({ yyyy: 2023, mm, dd, gender: 'nam', hour: 10 }, { ...RULESET, leap_month_policy: 'SPLIT_AT_15' }); pairs.push(`${dd}/${mm}: ${a.lunarDate.replace('Âm lịch ', '')} | Mệnh ${a.palaces.find((x) => x.name === 'Mệnh').earthlyBranch} vs ${b.palaces.find((x) => x.name === 'Mệnh').earthlyBranch}`); }
  console.log('Tháng nhuận (2023 nhuận tháng 2):\n  ' + pairs.join('\n  '));
})();

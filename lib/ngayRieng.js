/**
 * Thông tin riêng của từng ngày cho trang đổi lịch: ngày lễ, tiết khí, đếm ngược đến Tết.
 * Mọi giá trị tính từ chính ngày đó bằng thuật toán lịch của site, không tra bảng cố định theo năm.
 */
const { convertSolar2Lunar, convertLunar2Solar, getCanChiNam, getTietKhi, jdFromDate, jdToDate } = require('./lunar');

// Ngày lễ theo âm lịch: [ngày, tháng, tên]
const LE_AM = [
  [1, 1, 'Mùng 1 Tết Nguyên Đán'], [2, 1, 'Mùng 2 Tết'], [3, 1, 'Mùng 3 Tết'],
  [10, 1, 'Vía Thần Tài (mùng 10 tháng Giêng)'], [15, 1, 'Rằm tháng Giêng (Tết Nguyên tiêu)'],
  [3, 3, 'Tết Hàn thực'], [10, 3, 'Giỗ Tổ Hùng Vương'], [15, 4, 'Lễ Phật Đản'], [5, 5, 'Tết Đoan Ngọ'],
  [15, 7, 'Rằm tháng Bảy (Vu Lan)'], [15, 8, 'Tết Trung thu'], [9, 9, 'Tết Trùng Cửu'], [23, 12, 'Ngày cúng ông Công ông Táo']
];
// Ngày lễ theo dương lịch: [ngày, tháng, tên]
const LE_DUONG = [
  [1, 1, 'Tết Dương lịch'], [14, 2, 'Lễ Tình nhân (Valentine)'], [8, 3, 'Quốc tế Phụ nữ'], [30, 4, 'Ngày Giải phóng miền Nam'],
  [1, 5, 'Quốc tế Lao động'], [2, 9, 'Quốc khánh'], [20, 10, 'Ngày Phụ nữ Việt Nam'], [20, 11, 'Ngày Nhà giáo Việt Nam'],
  [24, 12, 'Đêm Giáng sinh'], [25, 12, 'Lễ Giáng sinh']
];

function addDays(dd, mm, yyyy, n) { const [d, m, y] = jdToDate(jdFromDate(dd, mm, yyyy) + n); return { dd: d, mm: m, yyyy: y }; }

function getNgayLe(dd, mm, yyyy, lunar) {
  const out = [];
  LE_AM.forEach(([d, m, ten]) => { if (!lunar.leap && lunar.day === d && lunar.month === m) out.push(ten); });
  LE_DUONG.forEach(([d, m, ten]) => { if (dd === d && mm === m) out.push(ten); });
  // Giao thừa: ngày cuối tháng Chạp, ngay trước mùng 1 Tết
  const n = addDays(dd, mm, yyyy, 1);
  const ln = convertSolar2Lunar(n.dd, n.mm, n.yyyy);
  if (ln.day === 1 && ln.month === 1) out.unshift('Giao thừa (đêm 30 hoặc 29 tháng Chạp)');
  if (lunar.day === 1 && !(lunar.month === 1)) out.push('Mùng 1 âm lịch (ngày sóc)');
  if (lunar.day === 15 && ![1, 7, 8].includes(lunar.month)) out.push('Ngày Rằm âm lịch');
  return out;
}

function getTietKhiInfo(dd, mm, yyyy) {
  const now = getTietKhi(dd, mm, yyyy);
  const p = addDays(dd, mm, yyyy, -1);
  const prev = getTietKhi(p.dd, p.mm, p.yyyy);
  return { ten: now && (now.ten || now.name || now), batDau: JSON.stringify(now) !== JSON.stringify(prev) };
}

/** Số ngày từ ngày này đến mùng 1 Tết kế tiếp. days = 0 nếu đúng mùng 1 Tết. */
function getTetCountdown(dd, mm, yyyy) {
  const jd = jdFromDate(dd, mm, yyyy);
  for (let y = yyyy; y <= yyyy + 1; y++) {
    const t = convertLunar2Solar(1, 1, y, 0);
    if (!t) continue;
    const tj = jdFromDate(t.day, t.month, t.year);
    if (tj >= jd) return { days: tj - jd, tet: { dd: t.day, mm: t.month, yyyy: t.year }, canChi: getCanChiNam(y) };
  }
  return null;
}

module.exports = { getNgayLe, getTietKhiInfo, getTetCountdown };

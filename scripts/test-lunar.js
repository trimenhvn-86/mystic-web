/* Kiểm thử lịch âm Việt Nam (múi giờ 7). Chạy: node scripts/test-lunar.js  (không cần cài thêm) */
const L = require('../lib/lunar.js');
const T = [ // [dd, mm, yy, âm ngày, âm tháng, nhuận]
  [28, 12, 1997, 29, 11, 0], [29, 12, 1997, 1, 12, 0], [30, 12, 1997, 2, 12, 0], [12, 1, 1998, 15, 12, 0], [26, 1, 1998, 29, 12, 0], [27, 1, 1998, 30, 12, 0], [28, 1, 1998, 1, 1, 0],
  [21, 3, 2023, 30, 2, 0], [22, 3, 2023, 1, 2, 1], [19, 4, 2023, 29, 2, 1], [20, 4, 2023, 1, 3, 0],
  [24, 8, 1987, 1, 7, 1], [13, 8, 2026, 1, 7, 0], [23, 5, 2020, 1, 4, 1], [15, 2, 1991, 1, 1, 0]
];
let bad = 0;
for (const [d, m, y, ld, lm, lp] of T) { const r = L.convertSolar2Lunar(d, m, y); const ok = r.day === ld && r.month === lm && !!r.leap === !!lp; if (!ok) { bad++; console.log('SAI', d, m, y, JSON.stringify(r), 'mong đợi', ld, lm, lp); } }
console.log(bad ? `${bad} ca sai` : `Đạt ${T.length}/${T.length} ca`);
process.exit(bad ? 1 : 0);

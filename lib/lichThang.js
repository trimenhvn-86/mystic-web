const { convertSolar2Lunar, getCanChiNgay, getCanChiNam, jdFromDate, jdToDate } = require('./lunar');
const { getTruc, getSuggestedActivities } = require('./dayQuality');
const { getNgayLe, getTietKhiInfo } = require('./ngayRieng');

const THANG_RE = /^lich-am-thang-(\d{1,2})-nam-(\d{4})$/;
const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

/** Dữ liệu bảng lịch âm của một tháng dương lịch, tính từ thuật toán lịch của site. */
function getThangData(mm, yyyy) {
  const n = new Date(yyyy, mm, 0).getDate();
  const days = [];
  for (let d = 1; d <= n; d++) {
    const lunar = convertSolar2Lunar(d, mm, yyyy);
    const good = getSuggestedActivities(getTruc(d, mm, yyyy, lunar.month)).isGoodDay;
    days.push({
      d, thu: THU[new Date(yyyy, mm - 1, d).getDay()],
      am: `${lunar.day}/${lunar.month}${lunar.leap ? ' nhuận' : ''}`, amDay: lunar.day, amMonth: lunar.month, leap: !!lunar.leap,
      canChi: getCanChiNgay(d, mm, yyyy), good, le: getNgayLe(d, mm, yyyy, lunar)
    });
  }
  const first = convertSolar2Lunar(1, mm, yyyy), last = convertSolar2Lunar(n, mm, yyyy);
  const mung1 = days.filter((x) => x.amDay === 1).map((x) => ({ d: x.d, thang: x.amMonth, leap: x.leap }));
  const ram = days.filter((x) => x.amDay === 15).map((x) => ({ d: x.d, thang: x.amMonth, leap: x.leap }));
  const tietKhi = [];
  for (let d = 1; d <= n; d++) { const t = getTietKhiInfo(d, mm, yyyy); if (t.batDau) tietKhi.push({ d, ten: t.ten }); }
  return {
    mm, yyyy, soNgay: n, days, mung1, ram, tietKhi,
    soHoangDao: days.filter((x) => x.good).length,
    namAm: [getCanChiNam(first.year), getCanChiNam(last.year)],
    le: days.filter((x) => x.le.length).map((x) => ({ d: x.d, ten: x.le }))
  };
}

module.exports = { THANG_RE, getThangData };

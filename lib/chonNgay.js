/**
 * lib/chonNgay.js
 * Chọn ngày theo tuổi: chấm điểm từng ngày trong một khoảng cho một việc và một năm sinh.
 * Chỉ dùng lại dữ liệu đã có trên site (Trực, 28 Sao, Không Minh, giờ Hoàng đạo, tam hợp, lục hợp, tứ hành xung, lục hại).
 * Điểm là chỉ số tham khảo nội bộ của TriMenh, không phải quy chuẩn truyền thống; mỗi cộng/trừ đều có lý do hiển thị cho người dùng.
 */
const { convertSolar2Lunar, getCanChiNam, getCanChiNgay, jdFromDate, jdToDate, CHI } = require('./lunar');
const { getTruc, getSao28, TRUC_TOT, SAO_TOT } = require('./dayQuality');
const { getGioHoangDao } = require('./gioHoangDao');
const { getNgayKhongMinh } = require('./khongMinh');
const { getChiRelation } = require('./tuoiHop');
const occasions = require('../content/occasions.json');

const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
// Việc lớn: cân nhắc kỹ Tam Nương, Nguyệt kỵ
const VIEC_LON = new Set(['cuoi-hoi', 'khai-truong', 'mo-cua-hang', 'dong-tho', 'nhap-trach', 'chuyen-nha', 'xuat-hanh']);
const TAM_NUONG = [3, 7, 13, 18, 22, 27];
const NGUYET_KY = [5, 14, 23];

const lastWord = (s) => String(s).trim().split(/\s+/).pop();
const xungOf = (chi) => CHI[(CHI.indexOf(chi) + 6) % 12];

/** Con giáp (chi năm âm lịch) của người sinh dd/mm/yyyy dương lịch. */
function chiNamSinh(dd, mm, yyyy) {
  return lastWord(getCanChiNam(convertSolar2Lunar(dd, mm, yyyy).year));
}

function danhGiaNgay(dd, mm, yyyy, chiTuoi, occ) {
  const lunar = convertSolar2Lunar(dd, mm, yyyy);
  const truc = getTruc(dd, mm, yyyy, lunar.month);
  const sao = getSao28(dd, mm, yyyy);
  const km = getNgayKhongMinh(lunar.day, lunar.month);
  const chiNgay = lastWord(getCanChiNgay(dd, mm, yyyy));
  const ly = []; // lý do cộng điểm
  const luu = []; // cảnh báo
  let diem = 50;
  let loai = false; // ngày bị loại (xung tuổi)

  if (TRUC_TOT.has(truc)) { diem += 16; ly.push(`Trực ${truc} là Trực tốt`); } else { diem -= 14; luu.push(`Trực ${truc} không thuộc nhóm Trực tốt`); }
  if (SAO_TOT.has(sao)) { diem += 6; ly.push(`Sao ${sao} thuộc nhóm sao tốt`); } else { diem -= 4; luu.push(`Sao ${sao} không thuộc nhóm sao tốt`); }
  if (km && km.tot) { diem += 5; ly.push(`Giờ xuất hành ${km.ten} thuận`); }

  const rel = chiTuoi ? getChiRelation(chiNgay, chiTuoi) : 'binh-thuong';
  if (chiTuoi) {
    if (chiNgay === xungOf(chiTuoi)) { diem -= 40; loai = true; luu.push(`Ngày ${chiNgay} xung với tuổi ${chiTuoi}`); }
    else if (rel === 'tu-hanh-xung') { diem -= 18; luu.push(`Ngày ${chiNgay} thuộc tứ hành xung với tuổi ${chiTuoi}`); }
    else if (rel === 'luc-hai') { diem -= 12; luu.push(`Ngày ${chiNgay} là lục hại với tuổi ${chiTuoi}`); }
    else if (rel === 'luc-hop') { diem += 14; ly.push(`Ngày ${chiNgay} lục hợp với tuổi ${chiTuoi}`); }
    else if (rel === 'tam-hop') { diem += 12; ly.push(`Ngày ${chiNgay} tam hợp với tuổi ${chiTuoi}`); }
  }

  if (VIEC_LON.has(occ)) {
    if (TAM_NUONG.includes(lunar.day) && !lunar.leap) { diem -= 12; luu.push('Ngày Tam Nương, nhiều nhà kiêng khi làm việc lớn'); }
    if (NGUYET_KY.includes(lunar.day)) { diem -= 12; luu.push('Ngày Nguyệt kỵ, nhiều nhà kiêng khi làm việc lớn'); }
  }

  ly.sort((a, b) => (/tuổi/.test(b) ? 1 : 0) - (/tuổi/.test(a) ? 1 : 0)); // lý do theo tuổi lên đầu

  // Giờ Hoàng đạo, bỏ giờ xung tuổi
  const gioHD = getGioHoangDao(dd, mm, yyyy);
  const gioTot = chiTuoi ? gioHD.filter((g) => g.chi !== xungOf(chiTuoi)) : gioHD;
  const date = new Date(yyyy, mm - 1, dd);
  return {
    dd, mm, yyyy, thu: THU[date.getDay()], iso: `${yyyy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`,
    amLich: `${lunar.day}/${lunar.month}${lunar.leap ? ' nhuận' : ''}`, canChiNgay: getCanChiNgay(dd, mm, yyyy),
    truc, sao, diem: Math.max(0, Math.min(100, diem)), loai, ly, luu, gioTot, xungGio: chiTuoi ? xungOf(chiTuoi) : null
  };
}

/**
 * Chọn ngày trong khoảng [from, from + days) cho một việc và một hoặc nhiều năm sinh (tối đa 2, ví dụ cô dâu và chú rể).
 * from: { dd, mm, yyyy }; chiTuois: mảng con giáp (chi năm âm lịch), rỗng nếu không xét tuổi.
 * Điểm nhiều người = trung bình; ngày xung với BẤT KỲ người nào bị loại và đưa vào danh sách "nên tránh".
 * Trả về { tot: [...xếp theo điểm giảm dần, rồi theo ngày], tranh: [...ngày xung tuổi, theo ngày], tong: số ngày xét }.
 */
function chonNgay({ from, days = 90, occ = 'cuoi-hoi', chiTuois = [] }) {
  const start = jdFromDate(from.dd, from.mm, from.yyyy);
  const tuois = chiTuois.length ? chiTuois : [null];
  const tot = [];
  const tranh = [];
  for (let i = 0; i < days; i++) {
    const [dd, mm, yyyy] = jdToDate(start + i);
    const per = tuois.map((c) => danhGiaNgay(dd, mm, yyyy, c, occ));
    const first = per[0];
    if (per.some((x) => x.loai)) {
      const bad = per.filter((x) => x.loai).flatMap((x) => x.luu.filter((t) => /xung với tuổi/.test(t)));
      tranh.push({ iso: first.iso, dd, mm, yyyy, thu: first.thu, amLich: first.amLich, canChiNgay: first.canChiNgay, lyDo: [...new Set(bad)] });
      continue;
    }
    const uniq = (k) => [...new Set(per.flatMap((x) => x[k]))];
    const gioTot = first.gioTot.filter((g) => per.every((x) => x.gioTot.some((y) => y.chi === g.chi)));
    tot.push({ ...first, diem: Math.round(per.reduce((t, x) => t + x.diem, 0) / per.length), ly: uniq('ly'), luu: uniq('luu'), gioTot });
  }
  tot.sort((a, b) => b.diem - a.diem || a.iso.localeCompare(b.iso));
  return { tot, tranh, tong: days };
}

module.exports = { chonNgay, danhGiaNgay, chiNamSinh, occasions, xungOf };

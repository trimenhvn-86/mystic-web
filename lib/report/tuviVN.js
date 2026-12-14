/**
 * Adapter Tử Vi: bọc thư viện iztro, áp bộ quy ước TRIMENH-TUVI-VN (bản dự thảo, chờ chuyên gia duyệt).
 * Mọi quy ước còn tranh luận nằm ở RULESET, đổi được mà không sửa phần tính.
 */
import { convertSolar2Lunar } from '../lunar';

export const RULESET = {
  calendar: 'VN_UTC7',                 // lịch âm Việt Nam (múi giờ 7). iztro mặc định dùng lịch Trung Quốc (múi giờ 8) nên có ngày, tháng nhuận khác

  ruleset_id: 'TRIMENH-TUVI-VN', version: '1.0-draft', school: 'Vietnamese-TamHop',
  year_boundary: 'LUNAR_NEW_YEAR',
  ty_hour_policy: 'CIVIL_DATE',        // 23h–24h tính theo ngày đang sinh, giờ Tý; không cộng ngày
  leap_month_policy: 'SAME_MONTH',     // SAME_MONTH | SPLIT_AT_15 (SPLIT_HALF là tên cũ, vẫn nhận)
  leap_split_keep_day: true,           // SPLIT_AT_15: chỉ đổi THÁNG dùng để an sao, giữ nguyên NGÀY âm. CHƯA được chuyên gia xác nhận
  age_policy: 'LUNAR_NOMINAL_AGE',
  tu_hoa_table: 'VN_V1', approval_status: 'PENDING'
};

/** Tứ Hóa theo thiên can năm sinh, thứ tự: Lộc, Quyền, Khoa, Kỵ (VN_V1). */
export const TU_HOA = {
  Giáp: ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],
  Ất: ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
  Bính: ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],
  Đinh: ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
  Mậu: ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],
  Kỷ: ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
  Canh: ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],
  Tân: ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
  Nhâm: ['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'],
  Quý: ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
};
export const HOA = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

/** Hồ sơ có giờ 0–23 và phút. Trả về chỉ số giờ chi 0–11 theo CIVIL_DATE: 23h và 0h đều là giờ Tý của ngày dân sự. */
export const gioIndex = (hour) => Math.floor(((Number(hour) + 1) % 24) / 2);

/** Lập lá số bằng iztro với các quy ước đã điều chỉnh. */
export async function buildChart(p, ruleset = RULESET) {
  const { astro } = await import('iztro');
  const idx = p.hour !== undefined && p.hour !== null && p.hour !== '' ? gioIndex(p.hour) : Number(p.gio);
  // iztro có chỉ số 12 = giờ Tý muộn và sẽ cộng ngày; theo CIVIL_DATE ta luôn dùng chỉ số 0.
  const fixLeap = ruleset.leap_month_policy === 'SPLIT_AT_15' || ruleset.leap_month_policy === 'SPLIT_HALF';
  const gender = p.gender === 'nu' ? '女' : '男';
  if (ruleset.calendar === 'CN_UTC8') return astro.bySolar(`${p.yyyy}-${p.mm}-${p.dd}`, idx, gender, fixLeap, 'vi-VN');
  // Đổi dương sang âm theo lịch Việt Nam, rồi nạp ngày âm cho iztro lập lá số.
  const l = convertSolar2Lunar(+p.dd, +p.mm, +p.yyyy);
  // Tháng nhuận: tự áp chính sách ở đây (SAME_MONTH: giữ tháng; SPLIT_HALF: ngày >15 tính sang tháng sau),
  // vì bảng tháng nhuận của iztro theo lịch Trung Quốc nên có thể khác lịch Việt Nam.
  let month = l.month;
  if (l.leap && fixLeap && l.day > 15) month = l.month === 12 ? 12 : l.month + 1;
  // iztro kiểm tra số ngày của tháng theo lịch Trung Quốc (có thể 29 thay vì 30). Chu kỳ Can Chi lặp sau 60 năm
  // nên nếu ngày không hợp lệ ta dùng năm cách 60 năm có cùng Can Chi để lập lá số (kết quả lá số không đổi).
  let lastErr;
  for (const off of [0, -60, 60, -120, 120]) {
    try { return astro.byLunar(`${l.year + off}-${month}-${l.day}`, idx, gender, false, false, 'vi-VN'); } catch (e) { lastErr = e; }
  }
  throw lastErr;
}

/** Tứ Hóa theo bảng cấu hình (không lấy của iztro), kèm cung chứa sao. */
export function tuHoaOf(a) {
  const can = String(a.chineseDate).split(' ')[0];
  const row = TU_HOA[can];
  if (!row) return [];
  return row.map((sao, i) => {
    const pl = a.palaces.find((x) => [...x.majorStars, ...x.minorStars].some((s) => s.name === sao));
    return { loai: HOA[i], sao, cung: pl ? pl.name : null };
  });
}

/** So Tứ Hóa của iztro với bảng cấu hình; trả danh sách khác biệt để ghi nhận. */
export function diffTuHoa(a) {
  const mine = tuHoaOf(a), out = [];
  for (const m of mine) {
    const pl = a.palaces.find((x) => x.name === m.cung);
    const star = pl && [...pl.majorStars, ...pl.minorStars].find((s) => s.name === m.sao);
    if (!star || star.mutagen !== m.loai) out.push(`Hóa ${m.loai} ${m.sao}: iztro ${star && star.mutagen ? 'Hóa ' + star.mutagen : 'không có'}`);
  }
  return out;
}

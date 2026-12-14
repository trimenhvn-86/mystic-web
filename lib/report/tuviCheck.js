/** Phép tính ĐỘC LẬP theo công thức dự thảo TRIMENH-TUVI-VN, chỉ dùng để đối chiếu với iztro trong kiểm thử. */
import { CHI } from './tuviVN';
const mod = (n) => ((n % 12) + 12) % 12;
const CUC_NUM = { 'Thủy Nhị Cục': 2, 'Mộc Tam Cục': 3, 'Kim Tứ Cục': 4, 'Thổ Ngũ Cục': 5, 'Hỏa Lục Cục': 6 };
export const cucNum = (name) => CUC_NUM[name];

/** Cung Tử Vi (chỉ số địa chi) từ ngày âm lịch D và số Cục C. */
export function tuViPos(D, C) {
  let K = 0; while ((D + K) % C !== 0) K++;
  const Q = (D + K) / C;
  const base = 2 + (Q - 1); // Dần là vị trí thứ nhất
  return mod(K % 2 === 0 ? base + K : base - K);
}
export const thienPhuPos = (tv) => mod(4 - tv);
const TV_OFF = { 'Tử Vi': 0, 'Thiên Cơ': -1, 'Thái Dương': -3, 'Vũ Khúc': -4, 'Thiên Đồng': -5, 'Liêm Trinh': -8 };
const TP_OFF = { 'Thiên Phủ': 0, 'Thái Âm': 1, 'Tham Lang': 2, 'Cự Môn': 3, 'Thiên Tướng': 4, 'Thiên Lương': 5, 'Thất Sát': 6, 'Phá Quân': 10 };
export function chinhTinhPos(D, C) {
  const tv = tuViPos(D, C), tp = thienPhuPos(tv), out = {};
  for (const [s, o] of Object.entries(TV_OFF)) out[s] = mod(tv + o);
  for (const [s, o] of Object.entries(TP_OFF)) out[s] = mod(tp + o);
  return out;
}
/** Mệnh và Thân (chỉ số địa chi) từ tháng âm M (1–12) và chỉ số giờ H (0–11). */
export const menhThan = (M, H) => ({ menh: mod(2 + M - 1 - H), than: mod(2 + M - 1 + H) });
const LOC = { Giáp: 2, Ất: 3, Bính: 5, Mậu: 5, Đinh: 6, Kỷ: 6, Canh: 8, Tân: 9, Nhâm: 11, Quý: 0 };
export const locTonPos = (can) => LOC[can];
export const kinhPos = (can) => mod(LOC[can] + 1);
export const daPos = (can) => mod(LOC[can] - 1);
export function thienMaPos(chiNam) {
  const i = CHI.indexOf(chiNam);
  if ([2, 6, 10].includes(i)) return 8;
  if ([8, 0, 4].includes(i)) return 2;
  if ([5, 9, 1].includes(i)) return 11;
  return 5;
}

/** Tuần và Triệt theo quy ước Việt Nam (mỗi cái chiếm HAI cung liền kề), tính độc lập. Bản dự thảo, chờ chuyên gia xác nhận. */
const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export function tuanTriet(canNam, chiNam) {
  const c = CAN.indexOf(canNam), z = CHI.indexOf(chiNam);
  let i60 = -1; for (let i = 0; i < 60; i++) if (i % 10 === c && i % 12 === z) { i60 = i; break; }
  const startChi = (Math.floor(i60 / 10) * 10) % 12; // chi của ngày Giáp mở đầu tuần
  const tuan = [mod(startChi + 10), mod(startChi + 11)];
  const T = { Giáp: [8, 9], Kỷ: [8, 9], Ất: [6, 7], Canh: [6, 7], Bính: [4, 5], Tân: [4, 5], Đinh: [2, 3], Nhâm: [2, 3], Mậu: [0, 1], Quý: [0, 1] };
  return { tuan: tuan.map((x) => CHI[x]), triet: T[canNam].map((x) => CHI[x]) };
}

/**
 * Công thức Tuần/Triệt do nhóm chuyên môn chốt (Can: Giáp=0..Quý=9, Chi: Tý=0..Hợi=11). Trả về chỉ số 2 cung liền kề.
 * Tuần và Triệt là MỘT đối tượng án ngữ hai cung, không phải hai sao độc lập.
 */
export function calculateTuanTriet(can, chi) {
  const giap = mod(chi - can, 12);
  const trietStart = 8 - 2 * (can % 5);
  return { tuan: [mod(giap - 2), mod(giap - 1)], triet: [trietStart, trietStart + 1] };
}
export const CAN_NAMES = CAN;

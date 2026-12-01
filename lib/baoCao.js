/**
 * Tính dữ liệu báo cáo lá số: Bát tự (lunar-javascript) và Tử vi (iztro). Chạy trên trình duyệt.
 * gio = 0..11 là chi giờ (0 Tý, 1 Sửu ... 11 Hợi), hoặc null khi không rõ giờ sinh.
 */
import { Solar } from 'lunar-javascript';

import { CHI_GIO } from './chiGio';
export { CHI_GIO };
const GAN = { 甲: 'Giáp', 乙: 'Ất', 丙: 'Bính', 丁: 'Đinh', 戊: 'Mậu', 己: 'Kỷ', 庚: 'Canh', 辛: 'Tân', 壬: 'Nhâm', 癸: 'Quý' };
const CHI = { 子: 'Tý', 丑: 'Sửu', 寅: 'Dần', 卯: 'Mão', 辰: 'Thìn', 巳: 'Tỵ', 午: 'Ngọ', 未: 'Mùi', 申: 'Thân', 酉: 'Dậu', 戌: 'Tuất', 亥: 'Hợi' };
const HANH_GAN = { Giáp: 'Mộc', Ất: 'Mộc', Bính: 'Hỏa', Đinh: 'Hỏa', Mậu: 'Thổ', Kỷ: 'Thổ', Canh: 'Kim', Tân: 'Kim', Nhâm: 'Thủy', Quý: 'Thủy' };
const HANH_CHI = { Tý: 'Thủy', Sửu: 'Thổ', Dần: 'Mộc', Mão: 'Mộc', Thìn: 'Thổ', Tỵ: 'Hỏa', Ngọ: 'Hỏa', Mùi: 'Thổ', Thân: 'Kim', Dậu: 'Kim', Tuất: 'Thổ', Hợi: 'Thủy' };
export const HANH_LIST = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];

export function computeBatTu(p) {
  const hour = p.gio === null || p.gio === undefined || p.gio === '' ? null : [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22][Number(p.gio)];
  const lunar = Solar.fromYmdHms(p.yyyy, p.mm, p.dd, hour === null ? 12 : hour, 0, 0).getLunar();
  const ec = lunar.getEightChar();
  const split = (s) => ({ can: GAN[s[0]], chi: CHI[s[1]] });
  const pillars = [
    { ten: 'Trụ năm', ...split(ec.getYear()) },
    { ten: 'Trụ tháng', ...split(ec.getMonth()) },
    { ten: 'Trụ ngày', ...split(ec.getDay()) },
    ...(hour === null ? [] : [{ ten: 'Trụ giờ', ...split(ec.getTime()) }])
  ];
  const count = { Kim: 0, Mộc: 0, Thủy: 0, Hỏa: 0, Thổ: 0 };
  pillars.forEach((x) => { x.hanhCan = HANH_GAN[x.can]; x.hanhChi = HANH_CHI[x.chi]; count[x.hanhCan]++; count[x.hanhChi]++; });
  const total = Object.values(count).reduce((a, b) => a + b, 0);
  const missing = HANH_LIST.filter((h) => count[h] === 0);
  const max = Math.max(...Object.values(count));
  const strong = HANH_LIST.filter((h) => count[h] === max && max >= 3);
  const day = pillars[2];
  return {
    pillars, count, total, missing, strong,
    nhatChu: { can: day.can, hanh: day.hanhCan },
    amLich: `${lunar.getDay()}/${lunar.getMonth() < 0 ? `${-lunar.getMonth()} nhuận` : lunar.getMonth()}/${lunar.getYear()}`,
    hasHour: hour !== null
  };
}

export async function computeTuVi(p) {
  if (p.gio === null || p.gio === undefined || p.gio === '') return null;
  const { astro } = await import('iztro');
  const timeIndex = Number(p.gio); // 0 = Tý
  const date = `${p.yyyy}-${p.mm}-${p.dd}`;
  const a = astro.bySolar(date, timeIndex, p.gender === 'nu' ? '女' : '男', true, 'vi-VN');
  return {
    cuc: a.fiveElementsClass, menhChu: a.soul, thanChu: a.body, conGiap: a.zodiac, cungHoangDao: a.sign,
    canChi: a.chineseDate, amLich: a.lunarDate,
    palaces: a.palaces.map((x) => ({ ten: x.name, canChi: `${x.heavenlyStem} ${x.earthlyBranch}`, chi: x.earthlyBranch, isBody: x.isBodyPalace, sao: x.majorStars.map((s) => ({ ten: s.name, sang: s.brightness || '' })) }))
  };
}

/** Thứ tự 12 cung trên lưới 4x4 theo địa chi (Tỵ ở góc trên trái, đi theo chiều kim đồng hồ). */
export const GRID = [
  ['Tỵ', 'Ngọ', 'Mùi', 'Thân'],
  ['Thìn', null, null, 'Dậu'],
  ['Mão', null, null, 'Tuất'],
  ['Dần', 'Sửu', 'Tý', 'Hợi']
];

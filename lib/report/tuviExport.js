/** Xuất lá số đầy đủ ra JSON (12 cung, chính tinh, phụ tinh, Tứ Hóa, Tuần, Triệt, độ sáng, đại vận, lưu niên) kèm phiên bản và cấu hình tính. */
import { buildChart, tuHoaOf, RULESET, gioIndex, CHI } from './tuviVN';
import { calculateTuanTriet, CAN_NAMES as CANS } from './tuviCheck';
import { convertSolar2Lunar, getCanChiNam, getCanChiNgay } from '../lunar';
import iztroPkg from 'iztro/package.json';

export const IZTRO_VERSION = iztroPkg.version;
const parseLunar = (s) => ({ day: +s.match(/ngày (\d+)/)[1], month: +s.match(/tháng (?:nhuận )?(\d+)/)[1], leap: /tháng nhuận/.test(s), year: +s.match(/năm (\d+)/)[1] });

export async function exportChart(p, ruleset = RULESET, luuNienYears = [2025, 2026, 2027, 2028]) {
  const a = await buildChart(p, ruleset);
  const { astro } = await import('iztro');
  const hIdx = p.hour !== undefined && p.hour !== null && p.hour !== '' ? gioIndex(p.hour) : Number(p.gio);
  const cn = parseLunar(astro.bySolar(`${p.yyyy}-${p.mm}-${p.dd}`, hIdx, p.gender === 'nu' ? '女' : '男', false, 'vi-VN').lunarDate);
  const vn = convertSolar2Lunar(+p.dd, +p.mm, +p.yyyy);
  const lunar = { day: vn.day, month: vn.month, leap: !!vn.leap, year: vn.year, raw: `Âm lịch Việt Nam ngày ${vn.day} tháng ${vn.leap ? 'nhuận ' : ''}${vn.month} năm ${vn.year}`, nguon: 'lib/lunar.js (múi giờ 7)' };
  const [canNam, chiNam] = getCanChiNam(lunar.year).split(' ');
  const khacTQ = JSON.stringify({ d: lunar.day, m: lunar.month, l: lunar.leap, y: lunar.year }) !== JSON.stringify({ d: cn.day, m: cn.month, l: cn.leap, y: cn.year });
  const hoa = tuHoaOf(a);
  const palaces = a.palaces.map((x) => ({
    name: x.name, canChi: `${x.heavenlyStem} ${x.earthlyBranch}`, chi: x.earthlyBranch, isBody: !!x.isBodyPalace,
    major: x.majorStars.map((s) => ({ ten: s.name, sang: s.brightness || null, hoaIztro: s.mutagen || null })),
    minor: x.minorStars.map((s) => ({ ten: s.name, hoaIztro: s.mutagen || null })),
    adjective: x.adjectiveStars.map((s) => s.name),
    decadal: x.decadal.range, ages: x.ages
  }));
  const ct = calculateTuanTriet(CANS.indexOf(canNam), CHI.indexOf(chiNam));
  const tt = { tuan: ct.tuan.map((i) => CHI[i]), triet: ct.triet.map((i) => CHI[i]) };
  const thangAnSao = parseLunar(a.lunarDate).month;
  const where = (name) => palaces.filter((x) => x.adjective.includes(name)).map((x) => x.chi);
  const luuNien = luuNienYears.map((y) => {
    const h = a.horoscope(`${y}-6-15`);
    return { nam: y, canChi: `${h.yearly.heavenlyStem} ${h.yearly.earthlyBranch}`, menhLuuTaiCung: a.palaces[h.yearly.index].name, tuHoaLuu: (h.yearly.mutagen || []).map((s, i) => ({ loai: ['Lộc', 'Quyền', 'Khoa', 'Kỵ'][i], sao: s })), tuoiMu: h.age.nominalAge };
  });
  const menh = a.palaces.find((x) => x.name === 'Mệnh'), than = a.palaces.find((x) => x.isBodyPalace);
  return {
    meta: { iztro: IZTRO_VERSION, ruleset, config: { fixLeap: ruleset.leap_month_policy === 'SPLIT_AT_15' || ruleset.leap_month_policy === 'SPLIT_HALF', thangNhuanChinhSach: ruleset.leap_month_policy, giuNguyenNgayKhiTach: ruleset.leap_split_keep_day, locale: 'vi-VN', gioIndexDungDeTinh: p.hour !== undefined && p.hour !== null ? gioIndex(p.hour) : p.gio } },
    input: p,
    lunar, thangSinhGoc: { thang: lunar.month, nhuan: lunar.leap }, thangDungDeAnSao: thangAnSao, lichIztroMacDinhTrungQuoc: cn, khacLichTrungQuoc: khacTQ, canChiNam: `${canNam} ${chiNam}`, canChiNgay: getCanChiNgay(p.dd, p.mm, p.yyyy), gioSinh: a.time, cuc: a.fiveElementsClass, menhChu: a.soul, thanChu: a.body,
    menhChi: menh.earthlyBranch, thanChi: than.earthlyBranch, thanCung: than.name,
    palaces, tuHoaNamSinh: hoa,
    tuanTriet: { iztro: { tuan: where('Tuần Không'), triet: where('Triệt Lộ') }, quyUocVN: tt, doiTuongAnNgu: { tuan: { kieu: 'an-ngu-hai-cung-lien-ke', cung: tt.tuan }, triet: { kieu: 'an-ngu-hai-cung-lien-ke', cung: tt.triet } } },
    daiVan: [...palaces].sort((x, y) => x.decadal[0] - y.decadal[0]).map((x) => ({ tuoi: x.decadal, cung: x.name, canChi: x.canChi })),
    luuNien
  };
}

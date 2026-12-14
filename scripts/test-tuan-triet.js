/* Kiểm thử Tuần/Triệt: công thức chốt vs bảng tra do chuyên môn cung cấp, đủ 60 Can Chi. */
import { calculateTuanTriet, tuanTriet, CAN_NAMES } from '../lib/report/tuviCheck';
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const TUAN = { 0: ['Tuất', 'Hợi'], 10: ['Thân', 'Dậu'], 8: ['Ngọ', 'Mùi'], 6: ['Thìn', 'Tỵ'], 4: ['Dần', 'Mão'], 2: ['Tý', 'Sửu'] }; // theo chi của năm Giáp mở tuần
const TRIET = { Giáp: ['Thân', 'Dậu'], Kỷ: ['Thân', 'Dậu'], Ất: ['Ngọ', 'Mùi'], Canh: ['Ngọ', 'Mùi'], Bính: ['Thìn', 'Tỵ'], Tân: ['Thìn', 'Tỵ'], Đinh: ['Dần', 'Mão'], Nhâm: ['Dần', 'Mão'], Mậu: ['Tý', 'Sửu'], Quý: ['Tý', 'Sửu'] };
let n = 0, bad = [];
for (let i = 0; i < 60; i++) {
  const can = i % 10, chi = i % 12, name = `${CAN_NAMES[can]} ${CHI[chi]}`; n++;
  const r = calculateTuanTriet(can, chi), t = r.tuan.map((x) => CHI[x]), g = r.triet.map((x) => CHI[x]);
  const startChi = (Math.floor(i / 10) * 10) % 12; // chi của Giáp mở tuần
  const expT = TUAN[startChi], expG = TRIET[CAN_NAMES[can]];
  const old = tuanTriet(CAN_NAMES[can], CHI[chi]);
  if (t.join() !== expT.join()) bad.push(`${name}: Tuần ${t} khác bảng ${expT}`);
  if (g.join() !== expG.join()) bad.push(`${name}: Triệt ${g} khác bảng ${expG}`);
  if (old.tuan.join() !== t.join() || old.triet.join() !== g.join()) bad.push(`${name}: công thức chốt khác bản tính cũ`);
}
console.log(`Tuần/Triệt: ${n}/60 Can Chi, lỗi ${bad.length}`); bad.slice(0, 10).forEach((x) => console.log('  ' + x));
process.exit(bad.length ? 1 : 0);

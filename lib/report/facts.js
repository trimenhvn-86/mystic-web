/** Dựng danh sách dữ kiện (fact) cho từng sản phẩm. Dữ kiện do code tính, AI chỉ được dùng đúng các dữ kiện này. */
import { computeSo } from '../thanSoPro';
import { computeBatTu } from '../baoCao';
import { Solar } from 'lunar-javascript';
import { getRule } from './rules';
import { buildChart, tuHoaOf, diffTuHoa, RULESET, gioIndex } from './tuviVN';
import { getVietnamNow } from '../vnDate';

const GAN = { 甲: 'Giáp', 乙: 'Ất', 丙: 'Bính', 丁: 'Đinh', 戊: 'Mậu', 己: 'Kỷ', 庚: 'Canh', 辛: 'Tân', 壬: 'Nhâm', 癸: 'Quý' };
const CHI = { 子: 'Tý', 丑: 'Sửu', 寅: 'Dần', 卯: 'Mão', 辰: 'Thìn', 巳: 'Tỵ', 午: 'Ngọ', 未: 'Mùi', 申: 'Thân', 酉: 'Dậu', 戌: 'Tuất', 亥: 'Hợi' };
const THAP_THAN = { 比肩: 'Tỷ Kiên', 劫财: 'Kiếp Tài', 劫財: 'Kiếp Tài', 食神: 'Thực Thần', 伤官: 'Thương Quan', 傷官: 'Thương Quan', 偏财: 'Thiên Tài', 偏財: 'Thiên Tài', 正财: 'Chính Tài', 正財: 'Chính Tài', 七杀: 'Thất Sát', 七殺: 'Thất Sát', 正官: 'Chính Quan', 偏印: 'Thiên Ấn', 正印: 'Chính Ấn' };
const gz = (s) => (s && s.length === 2 ? `${GAN[s[0]] || s[0]} ${CHI[s[1]] || s[1]}` : '');
const F = (id, group, value, rules = []) => ({ id, group, value, rules: rules.filter((r) => getRule(r)) });
const single = (n) => { n = Number(n); while (n > 9 && ![11, 22, 33].includes(n)) n = String(n).split('').reduce((a, b) => a + +b, 0); return n; };
const hourOf = (p) => (p.hour === undefined || p.hour === null || p.hour === '' ? null : Number(p.hour));

/** Đưa hồ sơ về dạng chuẩn (và đổi giờ 0–23 sang chỉ số giờ chi cho code cũ). */
export function normProfile(p) {
  const h = hourOf(p);
  return { name: String(p.name || '').trim(), gender: p.gender === 'nu' ? 'nu' : 'nam', dd: +p.dd, mm: +p.mm, yyyy: +p.yyyy, hour: h, minute: p.minute ? +p.minute : 0, gio: h === null ? null : gioIndex(h) };
}

export function numFacts(p) {
  const s = computeSo(p), f = [];
  const [lp, de, so, pe, ma] = [s.lifePath, s.core[1].so, s.core[2].so, s.core[3].so, s.core[4].so];
  f.push(F('NUM_LP', 'core', `Số chủ đạo: ${lp}`, [`NUM.lifePath.${lp}`, `NUM.lifePath.${single(lp)}`]));
  f.push(F('NUM_DE', 'core', `Số sứ mệnh: ${de}`, [`NUM.destiny.${de}`]));
  f.push(F('NUM_SO', 'core', `Số linh hồn: ${so}`, [`NUM.soul.${so}`]));
  f.push(F('NUM_PE', 'core', `Số nhân cách: ${pe}`, [`NUM.personality.${pe}`]));
  f.push(F('NUM_MA', 'core', `Số trưởng thành: ${ma}`, [`NUM.maturity.${ma}`]));
  f.push(F('NUM_MISS', 'chart', s.missing.length ? `Các số không xuất hiện trong ngày sinh: ${s.missing.map((m) => m.so).join(', ')}` : 'Ngày sinh có đủ các số từ 1 đến 9', s.missing.map((m) => `NUM.missing.${m.so}`)));
  s.pinnacles.forEach((x, i) => f.push(F(`NUM_PIN${i + 1}`, 'cycle', `Đỉnh cao ${i + 1}: số ${x.so}, từ ${x.tu} tuổi${x.den ? ` đến ${x.den} tuổi` : ' trở đi'}`, [`NUM.pinnacle.${x.so}`])));
  s.challenges.forEach((x, i) => f.push(F(`NUM_CH${i + 1}`, 'cycle', `Thử thách ${i + 1}: số ${x.so}, từ ${x.tu} tuổi${x.den ? ` đến ${x.den} tuổi` : ' trở đi'}`, [`NUM.challenge.${x.so}`])));
  f.push(F('NUM_PY', 'year', `Năm cá nhân ${s.nowYear}: số ${s.personalYear.so}`, [`NUM.personalYear.${s.personalYear.so}`]));
  s.forecast.forEach((x, i) => f.push(F(`NUM_FC${i + 1}`, 'month', `${x.label}: năm cá nhân ${x.nam}, tháng cá nhân ${x.thang}`, [`NUM.personalMonth.${x.thang}`])));
  s.karmic.forEach((k, i) => f.push(F(`NUM_KA${i + 1}`, 'karmic', `Có số nợ nghiệp ${k.so} ở ${k.o}`, [`NUM.karmic.${k.so}`])));
  return { facts: f, meta: { nowYear: s.nowYear } };
}

export async function tuviFacts(p, ruleset = RULESET) {
  if (p.gio === null || p.gio === undefined) { const e = new Error('Tử Vi cần giờ sinh. Không tự đoán giờ sinh.'); e.code = 'need_hour'; throw e; }
  const a = await buildChart(p, ruleset);
  const f = [];
  f.push(F('TV_CUC', 'chart', `Cục: ${a.fiveElementsClass}; Mệnh chủ: ${a.soul}; Thân chủ: ${a.body}`, [`TV.cuc.${a.fiveElementsClass}`]));
  f.push(F('TV_CAN', 'chart', `Năm sinh âm lịch: ${a.chineseDate.split(' - ')[0]}; ${a.lunarDate}`));
  const than = a.palaces.find((x) => x.isBodyPalace);
  f.push(F('TV_THAN', 'chart', `Cung Thân đặt tại cung ${than.name}`, [`TV.cung.${than.name}`]));
  const hoa = tuHoaOf(a);
  f.push(F('TV_HOA', 'chart', `Tứ Hóa năm sinh: ${hoa.map((h) => `Hóa ${h.loai} ${h.sao}${h.cung ? ` (cung ${h.cung})` : ''}`).join('; ')}`, hoa.map((h) => `TV.hoa.${h.loai}`)));
  for (const pl of a.palaces) {
    const maj = pl.majorStars.map((s) => `${s.name}${s.brightness ? ` (${s.brightness})` : ''}`);
    const min = pl.minorStars.map((s) => s.name);
    const hh = hoa.filter((h) => h.cung === pl.name).map((h) => `Hóa ${h.loai} ${h.sao}`);
    const rules = [`TV.cung.${pl.name}`];
    pl.majorStars.forEach((s) => { rules.push(`TV.sao.${s.name}`); if (s.brightness) rules.push(`TV.sang.${s.brightness}`); });
    pl.minorStars.forEach((s) => rules.push(`TV.phu.${s.name}`));
    hh.forEach((h) => rules.push(`TV.hoa.${h.split(' ')[1]}`));
    if (!pl.majorStars.length) rules.push('TV.quytac.vo-chinh-dieu');
    f.push(F(`TV_P_${pl.name}`, 'palace', `Cung ${pl.name} (${pl.heavenlyStem} ${pl.earthlyBranch})${pl.isBodyPalace ? ', có cung Thân' : ''}: ${maj.length ? `chính tinh ${maj.join(', ')}` : 'vô chính diệu (không có chính tinh)'}${min.length ? `; phụ tinh ${min.join(', ')}` : ''}${hh.length ? `; ${hh.join(', ')}` : ''}`, rules));
  }
  a.palaces.slice().sort((x, y) => x.decadal.range[0] - y.decadal.range[0]).slice(0, 9).forEach((pl, i) => f.push(F(`TV_DV${i + 1}`, 'decade', `Đại vận tuổi ${pl.decadal.range[0]} đến ${pl.decadal.range[1]} đặt tại cung ${pl.name} (${pl.heavenlyStem} ${pl.earthlyBranch})`, ['TV.quytac.dai-van', `TV.cung.${pl.name}`])));
  const now = getVietnamNow(), ds = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const h = a.horoscope(ds);
  const dec = a.palaces[h.decadal.index];
  f.push(F('TV_NOW', 'now', `Tuổi mụ hiện tại: ${h.age.nominalAge}; đang trong đại vận tuổi ${dec.decadal.range[0]} đến ${dec.decadal.range[1]} tại cung ${dec.name}`, ['TV.quytac.dai-van', `TV.cung.${dec.name}`]));
  const yr = a.palaces[h.yearly.index];
  const yh = h.yearly.mutagen || [];
  f.push(F('TV_LN', 'now', `Năm ${now.getFullYear()} (${h.yearly.heavenlyStem} ${h.yearly.earthlyBranch}): Mệnh lưu niên rơi vào cung gốc ${yr.name}; Tứ Hóa lưu niên: ${HOA4.map((k, i) => `Hóa ${k} ${yh[i]}`).join('; ')}`, ['TV.quytac.luu-nien', `TV.cung.${yr.name}`, ...HOA4.map((k) => `TV.hoa.${k}`)]));
  return { facts: f, meta: { adapter: { ruleset: ruleset.ruleset_id, version: ruleset.version, tuHoaDiff: diffTuHoa(a) } } };
}
const HOA4 = ['Lộc', 'Quyền', 'Khoa', 'Kỵ'];

export async function batuFacts(p) {
  const bt = computeBatTu(p);
  const f = [];
  const hour = p.hour === null ? 12 : p.hour;
  const lunar = Solar.fromYmdHms(p.yyyy, p.mm, p.dd, hour, 0, 0).getLunar();
  const ec = lunar.getEightChar();
  f.push(F('BT_TRU', 'chart', `${bt.pillars.map((x) => `${x.ten}: ${x.can} ${x.chi}`).join('; ')}${bt.hasHour ? '' : '; không có trụ giờ vì không biết giờ sinh'}`, bt.hasHour ? [] : ['BT.quytac.tru-gio']));
  f.push(F('BT_NC', 'chart', `Nhật chủ: ${bt.nhatChu.can} (${bt.nhatChu.hanh})`, [`BT.nhatchu.${bt.nhatChu.can}`]));
  f.push(F('BT_HANH', 'chart', `Đếm ngũ hành: ${Object.entries(bt.count).map(([k, v]) => `${k} ${v}`).join(', ')}; thiếu: ${bt.missing.join(', ') || 'không'}; nhiều: ${bt.strong.join(', ') || 'không'}`, [...bt.missing.map((h) => `BT.hanh.thieu.${h}`), ...bt.strong.map((h) => `BT.hanh.vuong.${h}`), 'BT.quytac.dung-than']));
  const hide = [['năm', ec.getYearHideGan()], ['tháng', ec.getMonthHideGan()], ['ngày', ec.getDayHideGan()]].concat(bt.hasHour ? [['giờ', ec.getTimeHideGan()]] : []);
  f.push(F('BT_TANG', 'chart', `Tàng can: ${hide.map(([k, v]) => `trụ ${k}: ${v.map((c) => GAN[c] || c).join(', ')}`).join('; ')}`));
  const ts = [['trụ năm', ec.getYearShiShenGan()], ['trụ tháng', ec.getMonthShiShenGan()]].concat(bt.hasHour ? [['trụ giờ', ec.getTimeShiShenGan()]] : []).map(([k, v]) => [k, THAP_THAN[v] || v]);
  f.push(F('BT_TT', 'chart', `Thập thần (so với nhật chủ): ${ts.map(([k, v]) => `${k} là ${v}`).join('; ')}`, ts.map(([, v]) => `BT.thapthan.${v}`)));
  const yun = ec.getYun(p.gender === 'nu' ? 0 : 1);
  const dys = yun.getDaYun().filter((d) => d.getGanZhi());
  dys.slice(0, 9).forEach((d, i) => f.push(F(`BT_DV${i + 1}`, 'bt-decade', `Đại vận ${i + 1}: ${gz(d.getGanZhi())}, từ ${d.getStartAge()} tuổi, năm ${d.getStartYear()} đến ${d.getEndYear()}`, ['BT.quytac.dai-van'])));
  const now = getVietnamNow().getFullYear();
  for (let y = now; y < now + 3; y++) f.push(F(`BT_LN${y}`, 'bt-year', `Lưu niên ${y}: ${gz(Solar.fromYmd(y, 6, 15).getLunar().getYearInGanZhi())}`, ['BT.quytac.luu-nien']));
  return { facts: f, meta: { hasHour: bt.hasHour } };
}

export async function buildFacts(product, profile) {
  const p = normProfile(profile);
  if (product === 'NUM_PRO') return numFacts(p);
  if (product === 'TV_PRO') return tuviFacts(p);
  if (product === 'BT_PRO') return batuFacts(p);
  if (product === 'COMBO_PRO') {
    const a = await tuviFacts(p), b = await batuFacts(p);
    return { facts: [...a.facts, ...b.facts], meta: { ...a.meta, ...b.meta } };
  }
  throw new Error('Sản phẩm không tồn tại.');
}
export { normProfile as _norm };

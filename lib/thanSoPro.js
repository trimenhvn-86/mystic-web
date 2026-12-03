import N from './numerology';
import pro from '../content/numerology/pro.json';
import { getVietnamNow } from './vnDate';

const { reduceNumber, calcLifePathNumber, calcDestinyNumber, calcSoulUrgeNumber, calcPersonalityNumber, calcMaturityNumber, calcPersonalYearNumber, calcPersonalMonthNumber, getMissingNumbers, getCompatibleNumbers, removeVietnameseTones } = N;
const KARMIC = [13, 14, 16, 19];
const MONTHS = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
const MAP = { a: 1, j: 1, s: 1, b: 2, k: 2, t: 2, c: 3, l: 3, u: 3, d: 4, m: 4, v: 4, e: 5, n: 5, w: 5, f: 6, o: 6, x: 6, g: 7, p: 7, y: 7, h: 8, q: 8, z: 8, i: 9, r: 9 };
const digitSum = (n) => String(Math.abs(n)).split('').reduce((s, d) => s + Number(d), 0);
const single = (n) => { while (n > 9) n = digitSum(n); return n; };
const txt = (group, n) => (pro[group] && (pro[group][String(n)] || pro[group][String(single(n))])) || '';

function nameSums(name) {
  const c = removeVietnameseTones(name).toLowerCase().replace(/[^a-z]/g, '').split('');
  const v = new Set(['a', 'e', 'i', 'o', 'u']);
  const sum = (a) => a.reduce((s, ch) => s + (MAP[ch] || 0), 0);
  return { destiny: sum(c), soul: sum(c.filter((x) => v.has(x))), pers: sum(c.filter((x) => !v.has(x))) };
}

/** Nợ nghiệp: tổng thô (trước khi rút gọn) trùng 13, 14, 16, 19 ở ngày sinh hoặc các chỉ số chính. */
function karmic(p, ns) {
  const lpRaw = digitSum(p.dd) + digitSum(p.mm) + digitSum(p.yyyy);
  const lpStep = digitSum(lpRaw);
  const where = [['ngày sinh', p.dd], ['số chủ đạo', lpRaw], ['số chủ đạo', lpStep], ['số sứ mệnh', ns.destiny], ['số linh hồn', ns.soul], ['số nhân cách', ns.pers]];
  const out = [];
  where.forEach(([w, n]) => {
    let x = n;
    const seen = [];
    while (x > 9) { if (KARMIC.includes(x)) seen.push(x); x = digitSum(x); }
    seen.forEach((k) => { if (!out.find((o) => o.so === k && o.o === w)) out.push({ so: k, o: w, text: pro.karmic[String(k)] }); });
  });
  return out;
}

/** 4 đỉnh cao và 4 thử thách kèm độ tuổi (cách tính phổ biến, mang tính tham khảo). */
function pinnacles(p, lp) {
  const m = single(p.mm), d = single(p.dd), y = single(digitSum(p.yyyy));
  const r = (n) => reduceNumber(n);
  const a = r(m + d), b = r(d + y), c = r(a + b), e = r(m + y);
  const end1 = 36 - single(lp);
  const ages = [[0, end1], [end1 + 1, end1 + 9], [end1 + 10, end1 + 18], [end1 + 19, null]];
  const cs = [Math.abs(m - d), Math.abs(d - y)];
  cs.push(Math.abs(cs[0] - cs[1])); cs.push(Math.abs(m - y));
  return {
    pinnacles: [a, b, c, e].map((n, i) => ({ so: n, tu: ages[i][0], den: ages[i][1], text: txt('pinnacle', n) })),
    challenges: cs.map((n, i) => ({ so: n, tu: ages[i][0], den: ages[i][1], text: pro.challenge[String(n)] || '' }))
  };
}

function forecast(p, nowY, nowM) {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const m = ((nowM - 1 + i) % 12) + 1, y = nowY + Math.floor((nowM - 1 + i) / 12);
    const py = calcPersonalYearNumber(p.dd, p.mm, y);
    const pm = calcPersonalMonthNumber(py, m);
    out.push({ label: `${MONTHS[m - 1]}/${y}`, nam: py, thang: pm, text: txt('personalMonth', pm) });
  }
  return out;
}

export function computeSo(p) {
  const lp = calcLifePathNumber(p.dd, p.mm, p.yyyy);
  const ns = nameSums(p.name);
  const destiny = calcDestinyNumber(p.name), soul = calcSoulUrgeNumber(p.name), pers = calcPersonalityNumber(p.name);
  const now = getVietnamNow();
  const nowY = now.getFullYear(), nowM = now.getMonth() + 1;
  const py = calcPersonalYearNumber(p.dd, p.mm, nowY);
  const missing = getMissingNumbers(p.dd, p.mm, p.yyyy);
  return {
    name: p.name, dob: `${p.dd}/${p.mm}/${p.yyyy}`, nowYear: nowY,
    core: [
      { k: 'Số chủ đạo', so: lp, text: '' },
      { k: 'Số sứ mệnh', so: destiny, text: txt('destiny', destiny) },
      { k: 'Số linh hồn', so: soul, text: txt('soul', soul) },
      { k: 'Số nhân cách', so: pers, text: txt('personality', pers) },
      { k: 'Số trưởng thành', so: calcMaturityNumber(lp, destiny), text: txt('maturity', calcMaturityNumber(lp, destiny)) }
    ],
    lifePath: lp,
    personalYear: { so: py, text: txt('personalYear', py) },
    forecast: forecast(p, nowY, nowM),
    ...pinnacles(p, lp),
    karmic: karmic(p, ns),
    missing: missing.map((n) => ({ so: n, text: pro.missing[String(n)] })),
    lpText: null
  };
}

export function computeCompat(a, b) {
  const x = calcLifePathNumber(a.dd, a.mm, a.yyyy), y = calcLifePathNumber(b.dd, b.mm, b.yyyy);
  const ab = getCompatibleNumbers(x).includes(y), ba = getCompatibleNumbers(y).includes(x);
  const kind = ab && ba ? 'hop' : ab || ba ? 'motChieu' : 'khac';
  const c = pro.compat[kind];
  return { a: { name: a.name, so: x, vaiTro: pro.role[String(x)] }, b: { name: b.name, so: y, vaiTro: pro.role[String(y)] }, kind, tinhYeu: c.tinhYeu, giaDinh: c.giaDinh, congViec: c.congViec };
}

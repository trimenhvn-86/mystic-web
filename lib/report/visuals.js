/**
 * Dữ liệu để vẽ biểu đồ trong báo cáo. Toàn bộ do code tính từ cùng nguồn với dữ kiện (facts), không qua AI,
 * nên hình luôn khớp chữ. Lỗi ở phần nào thì bỏ phần đó, không làm hỏng báo cáo.
 */
import { computeSo } from '../thanSoPro';
import { computeBatTu } from '../baoCao';
import { buildChart } from './tuviVN';
import { normProfile } from './facts';
import { convertSolar2Lunar, getCanChiNam } from '../lunar';
import { getVietnamNow } from '../vnDate';

function num(p) {
  const s = computeSo(p);
  const counts = {};
  `${p.dd}${p.mm}${p.yyyy}`.split('').map(Number).forEach((d) => { if (d >= 1 && d <= 9) counts[d] = (counts[d] || 0) + 1; });
  const now = getVietnamNow();
  let age = now.getFullYear() - p.yyyy;
  if (now.getMonth() + 1 < p.mm || (now.getMonth() + 1 === p.mm && now.getDate() < p.dd)) age -= 1;
  return {
    core: [s.lifePath, s.core[1].so, s.core[2].so, s.core[3].so, s.core[4].so].map((so) => ({ so })),
    counts, missing: s.missing.map((m) => m.so), age, nowYear: s.nowYear, personalYear: s.personalYear.so,
    pinnacles: s.pinnacles.map((x) => ({ so: x.so, tu: x.tu, den: x.den })),
    challenges: s.challenges.map((x) => ({ so: x.so, tu: x.tu, den: x.den })),
    forecast: s.forecast.map((x) => ({ label: x.label, nam: x.nam, thang: x.thang }))
  };
}

async function tv(p) {
  const a = await buildChart(p);
  const vn = convertSolar2Lunar(+p.dd, +p.mm, +p.yyyy);
  const now = getVietnamNow();
  let tuoiMu = null;
  try { tuoiMu = a.horoscope(`${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`).age.nominalAge; } catch (_) { /* bỏ qua */ }
  return {
    name: p.name, dob: `${p.dd}/${p.mm}/${p.yyyy}`, hour: p.hour,
    amLich: `${vn.day}/${vn.leap ? 'nhuận ' : ''}${vn.month}/${vn.year}`, canChiNam: getCanChiNam(vn.year),
    cuc: a.fiveElementsClass, menhChu: a.soul, thanChu: a.body, tuoiMu,
    palaces: a.palaces.map((x) => ({
      name: x.name, chi: x.earthlyBranch, can: x.heavenlyStem, isBody: !!x.isBodyPalace,
      major: x.majorStars.map((s) => ({ ten: s.name, sang: s.brightness || '' })),
      minor: x.minorStars.map((s) => s.name),
      decadal: x.decadal.range
    }))
  };
}

function bt(p) {
  const b = computeBatTu(p);
  return { pillars: b.pillars.map((x) => ({ ten: x.ten, can: x.can, chi: x.chi, hanhCan: x.hanhCan, hanhChi: x.hanhChi })), count: b.count, nhatChu: b.nhatChu, hasHour: b.hasHour };
}

export async function buildVisuals(product, profile) {
  const p = normProfile(profile);
  const v = {};
  const tryDo = async (k, fn) => { try { v[k] = await fn(); } catch (e) { /* hình lỗi thì bỏ, chữ vẫn đủ */ } };
  if (product === 'NUM_PRO') await tryDo('num', () => num(p));
  if (product === 'TV_PRO' || product === 'COMBO_PRO') await tryDo('tv', () => tv(p));
  if (product === 'BT_PRO' || product === 'COMBO_PRO') await tryDo('bt', () => bt(p));
  return v;
}

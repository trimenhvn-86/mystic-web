/** Kho quy tắc luận giải (mỗi ý có mã). Nội dung là BẢN NHÁP chờ chuyên gia duyệt, xem trường status. */
import pro from '../../content/numerology/pro.json';
import lifePath from '../../content/numerology/life-path.json';
import khung from '../../content/luan-giai/khung.json';
import tv from '../../content/report-rules/tuvi-vn.json';
import bt from '../../content/report-rules/batu-vn.json';

export const RULES_VERSION = 'draft-2026-12-13';
const R = {};
const add = (id, text, src) => { if (text) R[id] = { rule_id: id, text, status: 'DRAFT', source: src }; };

Object.keys(lifePath).forEach((n) => add(`NUM.lifePath.${n}`, [lifePath[n].tongQuan, lifePath[n].conDuong, lifePath[n].tinhDuyen].filter(Boolean).join(' '), 'content/numerology/life-path.json'));
['destiny', 'soul', 'personality', 'maturity', 'personalYear', 'personalMonth', 'pinnacle', 'challenge', 'missing', 'role'].forEach((g) => {
  Object.entries(pro[g] || {}).forEach(([n, t]) => add(`NUM.${g}.${n}`, t, 'content/numerology/pro.json'));
});
Object.entries(pro.karmic || {}).forEach(([n, t]) => add(`NUM.karmic.${n}`, t, 'content/numerology/pro.json'));

Object.entries(tv.cung).forEach(([k, t]) => add(`TV.cung.${k}`, t, tv._meta.id));
Object.entries(tv.saoSang).forEach(([k, t]) => add(`TV.sang.${k}`, t, tv._meta.id));
Object.entries(tv.phuTinh).forEach(([k, t]) => add(`TV.phu.${k}`, t, tv._meta.id));
Object.entries(tv.tuHoa).forEach(([k, t]) => add(`TV.hoa.${k}`, t, tv._meta.id));
Object.entries(tv.cuc).forEach(([k, t]) => add(`TV.cuc.${k}`, t, tv._meta.id));
Object.entries(tv.quyTac).forEach(([k, t]) => add(`TV.quytac.${k}`, t, tv._meta.id));
Object.entries(khung.chinhTinh).forEach(([k, t]) => add(`TV.sao.${k}`, t, 'content/luan-giai/khung.json'));

Object.entries(bt.thapThan).forEach(([k, t]) => add(`BT.thapthan.${k}`, t, bt._meta.id));
Object.entries(bt.quyTac).forEach(([k, t]) => add(`BT.quytac.${k}`, t, bt._meta.id));
Object.entries(khung.nhatChu).forEach(([k, t]) => add(`BT.nhatchu.${k}`, t, 'content/luan-giai/khung.json'));
Object.entries(khung.nguHanh.thieu).forEach(([k, t]) => add(`BT.hanh.thieu.${k}`, t, 'content/luan-giai/khung.json'));
Object.entries(khung.nguHanh.vuong).forEach(([k, t]) => add(`BT.hanh.vuong.${k}`, t, 'content/luan-giai/khung.json'));

export const getRule = (id) => R[id] || null;
export const getRules = (ids) => [...new Set(ids)].map((i) => R[i]).filter(Boolean);
export const allRuleIds = () => Object.keys(R);

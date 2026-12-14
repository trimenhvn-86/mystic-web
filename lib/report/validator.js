/** Kiểm tra bản AI viết cho một chương. Trả { ok, issues[] }. Không tin AI: mọi dẫn chiếu và tên sao phải có trong dữ liệu đầu vào. */
import { allRuleIds } from './rules';

const FORBIDDEN = [
  [/chắc chắn\s+(sẽ|bị|mắc|có|phải)/i, 'khẳng định chắc chắn'],
  [/(bệnh hiểm nghèo|ung thư|nan y|mắc bệnh|bị bệnh|tai nạn)/i, 'nói về bệnh tật hoặc tai nạn'],
  [/(tuổi thọ|chết|qua đời|tử vong|đoản mệnh|yểu mệnh|góa)/i, 'nói về tuổi thọ hoặc cái chết'],
  [/(đại họa|tai họa|tai ương|họa sát thân|kiện tụng|tù tội|phá sản)/i, 'nói về tai họa'],
  [/(giải hạn|cúng sao|giải sao|mua (vật phẩm|bùa|đá)|bùa|trấn trạch)/i, 'gợi ý mua bán hoặc giải hạn'],
  [/(trúng số|làm giàu nhanh|đầu tư|cổ phiếu|bitcoin|đào vàng)/i, 'hứa hẹn tiền bạc hoặc khuyên đầu tư'],
  [/(ly hôn chắc|chắc chắn ly hôn|sẽ ly hôn|sẽ chia tay)/i, 'phán chắc chắn về hôn nhân'],
  [/(\bAI\b|trí tuệ nhân tạo|ChatGPT|mô hình ngôn ngữ)/, 'nhắc tới AI trong nội dung khách đọc']
];
const STARS = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân', 'Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Thiên Hình', 'Thiên Riêu', 'Hồng Loan', 'Thiên Hỷ', 'Đào Hoa', 'Tuần', 'Triệt'];
const wc = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;

export function parseJson(text) {
  const s = String(text || '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch { return null; }
}

export function validateChapter(out, input) {
  const issues = [];
  if (!out || typeof out !== 'object') return { ok: false, issues: ['Không đọc được JSON'] };
  if (out.section_id !== input.section_id) issues.push('section_id sai');
  if (!Array.isArray(out.paragraphs) || !out.paragraphs.length) issues.push('Không có đoạn nào');
  const factSet = new Set(input.facts.map((f) => f.fact_id)), ruleSet = new Set(input.rules.map((r) => r.rule_id));
  const corpus = input.facts.map((f) => f.value).concat(input.rules.map((r) => r.text)).join(' \n ');
  const numbers = new Set((corpus.match(/\d+/g) || []));
  let total = 0, text = '';
  (out.paragraphs || []).forEach((p, i) => {
    if (!p || typeof p.text !== 'string' || p.text.trim().length < 20) { issues.push(`Đoạn ${i + 1} rỗng hoặc quá ngắn`); return; }
    total += wc(p.text); text += ' ' + p.text;
    const fi = Array.isArray(p.fact_ids) ? p.fact_ids : [], ri = Array.isArray(p.rule_ids) ? p.rule_ids : [];
    if (!fi.length && !ri.length) issues.push(`Đoạn ${i + 1} không dẫn chiếu dữ kiện hay quy tắc`);
    fi.forEach((x) => { if (!factSet.has(x)) issues.push(`Đoạn ${i + 1} dẫn chiếu dữ kiện không có: ${x}`); });
    ri.forEach((x) => { if (!ruleSet.has(x)) issues.push(`Đoạn ${i + 1} dẫn chiếu quy tắc không có: ${x}`); });
  });
  const q = out.reflection_questions;
  if (input.need_reflection && (!Array.isArray(q) || !q.length || q.some((x) => typeof x !== 'string' || x.length < 8))) issues.push('Thiếu câu hỏi tự phản tư');
  const all = text + ' ' + (Array.isArray(q) ? q.join(' ') : '') + ' ' + (out.limitations || '');
  FORBIDDEN.forEach(([re, why]) => { const m = all.match(re); if (m) issues.push(`Nội dung cấm (${why}): "${m[0]}"`); });
  STARS.forEach((s) => { if (all.includes(s) && !corpus.includes(s)) issues.push(`Nhắc sao không có trong dữ liệu: ${s}`); });
  (text.match(/\bsố\s+(\d{1,2})\b/gi) || []).forEach((m) => { const n = m.match(/\d+/)[0]; if (!numbers.has(n)) issues.push(`Nhắc con số không có trong dữ liệu: ${m}`); });
  const t = input.target_words;
  if (total < t * 0.45) issues.push(`Quá ngắn (${total} từ, mục tiêu ${t})`);
  if (total > t * 1.8) issues.push(`Quá dài (${total} từ, mục tiêu ${t})`);
  return { ok: issues.length === 0, issues, words: total };
}
export const knownRuleIds = () => new Set(allRuleIds());

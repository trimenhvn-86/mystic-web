/**
 * Kiểm bài theo "Quy tắc viết như người" (docs/QUY-TAC-VIET-NHU-NGUOI.md).
 *   node scripts/kiem-quy-tac-viet.js            in tóm tắt
 *   node scripts/kiem-quy-tac-viet.js --chi-tiet in từng lỗi
 * Chỉ báo lỗi, không sửa và không làm hỏng build.
 * Máy chỉ bắt được lỗi hình thức (từ cấm, tiêu đề, câu quá dài, câu cụt). Văn có "người" hay không vẫn cần đọc.
 */
const fs = require('fs');
const path = require('path');

const CAM = ['hãy cùng tìm hiểu', 'trong bối cảnh', 'đóng vai trò quan trọng', 'giải pháp tối ưu', 'hành trình', 'đồng hành cùng bạn', 'an tâm tuyệt đối', 'nhanh chóng – tiện lợi – uy tín', 'tóm lại', 'có thể nói', 'điều này cho thấy', 'bài viết dưới đây sẽ', 'một cách hiệu quả', 'đa dạng', 'toàn diện', 'vượt trội'];
const SAO_NHAN_DIEN = [/^tóm lại/i, /^kết luận/i, /^nhìn chung/i];

const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => s.split(/\s+/).filter(Boolean).length;

function tieuDeLoi(t) {
  const e = [];
  if (!t) return e;
  if (t.length > 60) e.push(`tiêu đề dài ${t.length} ký tự (tối đa 60)`);
  if ((t.match(/:/g) || []).length > 1) e.push('tiêu đề có hơn một dấu hai chấm');
  if (/[|]|\s[–—-]\s|&/.test(t)) e.push('tiêu đề ghép cụm bằng | – - hoặc &');
  const w = t.split(':')[0].split(/\s+/).filter((x) => /^[A-Za-zÀ-ỹ]/.test(x));
  if (w.length >= 5 && w.filter((x) => /^\p{Lu}/u.test(x)).length / w.length > 0.75) e.push('viết hoa chữ cái đầu hầu hết các từ');
  return e;
}
function h2Loi(h) {
  const e = [];
  const re = /<h2[^>]*>([\s\S]*?)<\/h2>/gi; let m;
  while ((m = re.exec(h))) {
    const t = strip(m[1]);
    if (t.length > 60) e.push(`H2 dài ${t.length} ký tự: "${t}"`);
    if ((t.match(/:/g) || []).length > 1) e.push(`H2 nhiều dấu hai chấm: "${t}"`);
  }
  return e;
}
function cauLoi(h, ten) {
  const e = [];
  // Nhãn in đậm ngắn, mục danh sách ngắn và tiêu đề không phải câu, nên bỏ ra trước khi đếm câu cụt.
  const thanBai = h.replace(/<table[\s\S]*?<\/table>/gi, ' ').replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, ' ').replace(/<strong>([^<]{1,40})<\/strong>/gi, ' ').replace(/<li>([^<]{1,40})<\/li>/gi, ' ');
  const text = strip(thanBai.replace(/<\/(p|li)>/gi, '. '));
  const cau = text.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
  let dai = 0, cut = 0;
  cau.forEach((c) => {
    const n = words(c);
    if (n > NGUONG_DAI) { dai++; if (cauChiTiet) console.log(`[dài ${n}] ${ten}: ${c}`); }
    if (n <= 3 && !/[?!:]\.?$/.test(c) && !/^\d/.test(c) && !/^(Có|Không|Chưa|Được|Nên|Thường|Tùy)\b/.test(c) && /[A-Za-zÀ-ỹ]/.test(c)) { cut++; if (cauChiTiet) console.log(`[cụt] ${ten}: ${c}`); }
  });
  if (dai) e.push(`${dai} câu dài hơn ${NGUONG_DAI} từ`);
  if (cut > 2) e.push(`${cut} câu rất ngắn có vẻ là câu cụt`);
  const dau = text.slice(0, 60).toLowerCase();
  SAO_NHAN_DIEN.forEach((r) => { if (r.test(dau)) e.push('mở bài sáo'); });
  return e;
}
function tuCam(text) {
  const t = text.toLowerCase();
  const r = CAM.filter((c) => t.includes(c));
  if (/không chỉ[^.!?]{0,200}mà còn/.test(t)) r.push('không chỉ… mà còn');
  return r;
}

function loadDir(dir, loai) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir).filter((f) => f.endsWith('.json')).forEach((f) => {
    try { out.push({ loai, file: path.join(dir, f), d: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }); } catch (e) { /* bỏ qua */ }
  });
  return out;
}

const root = path.join(__dirname, '..', 'content', 'cms');
const items = [...loadDir(path.join(root, 'articles'), 'bai'), ...loadDir(path.join(root, 'terms'), 'tu-dien')];
const chiTiet = process.argv.includes('--chi-tiet');
const cauChiTiet = process.argv.includes('--cau');
const NGUONG_DAI = 40; // quy tắc nói "khoảng 30 từ"; máy chỉ báo từ 40 trở lên, 30 đến 39 từ cần người đọc xem
let loi = 0, baiLoi = 0;
const dem = {};
items.forEach(({ loai, file, d }) => {
  if (d.draft) return; // bài nháp không đăng nên bỏ qua
  const html = d.htmlContent || ['shortDefinition', 'origin', 'meaning', 'application', 'example'].map((k) => d[k] || '').join('. ');
  const text = strip(html);
  const e = [];
  tieuDeLoi(d.title).forEach((x) => e.push(x));
  tieuDeLoi(d.seoTitle).forEach((x) => e.push(`seoTitle: ${x}`));
  if (d.htmlContent) h2Loi(d.htmlContent).forEach((x) => e.push(x));
  cauLoi(html, path.basename(file, '.json')).forEach((x) => e.push(x));
  const tc = tuCam(`${d.title || ''} ${d.excerpt || ''} ${d.seoDescription || ''} ${text}`);
  if (tc.length) e.push(`từ cấm: ${tc.join(', ')}`);
  if (e.length) { baiLoi++; loi += e.length; e.forEach((x) => { const k = x.replace(/\d+/g, 'N').replace(/["].*$/, '').slice(0, 48); dem[k] = (dem[k] || 0) + 1; }); }
  if (e.length && chiTiet) console.log(`\n${path.basename(file)} (${loai})\n  - ${e.join('\n  - ')}`);
});
console.log(`\nĐã kiểm ${items.length} mục (${items.filter((x) => x.loai === 'bai').length} bài, ${items.filter((x) => x.loai === 'tu-dien').length} thuật ngữ).`);
console.log(`Mục có lỗi: ${baiLoi}, tổng ${loi} lỗi.`);
Object.entries(dem).sort((a, b) => b[1] - a[1]).slice(0, 12).forEach(([k, v]) => console.log(`  ${v}  ${k}`));

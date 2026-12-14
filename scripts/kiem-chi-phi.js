/**
 * Kiểm soát nguy cơ chi phí Vercel TRƯỚC khi deploy. Chạy tự động trong `prebuild` và trong capnhat.bat.
 *  - LỖI (chặn deploy): trang động fallback 'blocking' không giới hạn tham số; getServerSideProps lạ; revalidate < 600s.
 *  - CẢNH BÁO (báo, không chặn): revalidate < 86400s; có middleware.js.
 * Bỏ qua 1 dòng đã cân nhắc: thêm chú thích `// cost-ok: lý do` cùng dòng. Bỏ qua cả kiểm tra: SKIP_COST_CHECK=1.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
if (process.env.SKIP_COST_CHECK === '1') { console.log('⚠ Bỏ qua kiểm tra chi phí (SKIP_COST_CHECK=1)'); process.exit(0); }

const errors = [], warns = [];
function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out); else if (/\.js$/.test(f.name)) out.push(p);
  }
  return out;
}
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');
const pagesDir = path.join(ROOT, 'pages');
const SSR_OK = new Set(['pages/bao-cao-cua-toi/[id].js']); // trang riêng từng khách, no-store

for (const file of walk(pagesDir)) {
  const r = rel(file);
  if (r.startsWith('pages/api/')) continue;
  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split('\n');

  if (/getServerSideProps/.test(src) && !SSR_OK.has(r)) errors.push(`${r}: dùng getServerSideProps (mỗi lượt xem = 1 lần chạy hàm). Chuyển sang getStaticProps + revalidate dài.`);

  lines.forEach((ln, i) => {
    if (/cost-ok/.test(ln)) return;
    const m = ln.match(/revalidate\s*:\s*(\d+)/);
    if (m) {
      const n = Number(m[1]);
      if (n < 600) errors.push(`${r}:${i + 1}: revalidate ${n}s quá ngắn (mỗi lần làm mới = 1 lượt ghi ISR). Tối thiểu 600s, nên ≥ 86400.`);
      else if (n < 86400) warns.push(`${r}:${i + 1}: revalidate ${n}s < 1 ngày. Cân nhắc nâng lên 86400+ nếu nội dung không đổi theo giờ.`);
    }
  });

  // Trang động fallback 'blocking' phải có cách chặn URL ảo (ngày thật, giới hạn năm, danh sách cho phép)
  if (/fallback\s*:\s*['"]blocking['"]/.test(src.replace(/fallback:\s*process\.env\.CONTENT_SOURCE === 'sanity' \? 'blocking' : false/g, '')) && /\[[^\]]+\]\.js$/.test(r)) {
    const guarded = /(validDate\(|\.includes\(|\.find\(|\.some\()/.test(src) || /if \([^\n]*[<>][^\n]*\) return \{ notFound/.test(src);
    if (!guarded) errors.push(`${r}: fallback 'blocking' nhưng không thấy kiểm giới hạn tham số (bot dò URL vô hạn = ghi ISR vô hạn). Thêm validDate()/giới hạn năm/danh sách cho phép.`);
  }
}

if (fs.existsSync(path.join(ROOT, 'middleware.js')) || fs.existsSync(path.join(ROOT, 'middleware.ts'))) warns.push('Có middleware: chạy trên mọi request, kiểm tra matcher để không tính cả ảnh/tệp tĩnh.');
try {
  const robots = fs.readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf8');
  if (!/AhrefsBot|SemrushBot/i.test(robots)) warns.push('public/robots.txt không còn chặn bot SEO/scraper (AhrefsBot, SemrushBot...).');
} catch (e) { warns.push('Không đọc được public/robots.txt'); }

warns.forEach((w) => console.log('⚠ CẢNH BÁO chi phí: ' + w));
if (errors.length) {
  errors.forEach((e) => console.error('✖ LỖI chi phí: ' + e));
  console.error(`\nDừng: ${errors.length} nguy cơ chi phí cao. Sửa rồi chạy lại, hoặc ghi chú "// cost-ok: lý do" vào dòng đã cân nhắc.`);
  process.exit(1);
}
console.log(`✔ Kiểm tra chi phí: không có lỗi chặn (${warns.length} cảnh báo).`);

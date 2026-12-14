/* Chạy 30 báo cáo mẫu cho MỖI gói (NUM_PRO, TV_PRO, BT_PRO, COMBO_PRO) bằng AI thật để chấm chất lượng.
   Cần: ANTHROPIC_API_KEY (+ REPORT_AI=claude), Redis cấu hình hoặc chạy dev.
   Chạy:  xem scripts/chay-kiem-thu.md  (build bằng esbuild như chay-kiem-thu.md)
   Kết quả: kiem-thu/bao-cao-mau/<SKU>/<n>.json + tong-hop.csv (số chương ready/review_required, số lần thử lại, chi phí). Chấm điểm: trang /admin/bao-cao. */
import fs from 'fs';
import { createReport, generateChapter } from '../lib/report/engine';
const SKUS = (process.argv[2] || 'NUM_PRO,TV_PRO,BT_PRO,COMBO_PRO').split(','); const N = +(process.argv[3] || 30);
let seed = 99; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296; const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
(async () => {
  if (process.env.REPORT_AI !== 'claude' || !process.env.ANTHROPIC_API_KEY) { console.log('Thiếu REPORT_AI=claude hoặc ANTHROPIC_API_KEY: không chạy (mock không đánh giá được chất lượng).'); return; }
  const csv = ['sku,stt,chuongReady,chuongReview,tongLanThuLai,chiPhiVnd'];
  for (const sku of SKUS) { fs.mkdirSync(`kiem-thu/bao-cao-mau/${sku}`, { recursive: true });
    for (let i = 1; i <= N; i++) {
      const profile = { name: `Mẫu ${sku} ${i}`, gender: i % 2 ? 'nam' : 'nu', yyyy: ri(1976, 2004), mm: ri(1, 12), dd: ri(1, 28), hour: ri(0, 23), minute: ri(0, 59) };
      let rep = await createReport({ product: sku, profile, createdBy: 'batch-mau' });
      for (const ch of rep.chapters) rep = await generateChapter(rep.id, ch.id);
      fs.writeFileSync(`kiem-thu/bao-cao-mau/${sku}/${i}.json`, JSON.stringify(rep, null, 1));
      csv.push([sku, i, rep.chapters.filter((c) => c.status === 'ready').length, rep.chapters.filter((c) => c.status === 'review_required').length, rep.chapters.reduce((x, c) => x + c.attempts, 0), rep.cost.vnd].join(','));
      console.log(sku, i, 'xong');
    } }
  fs.writeFileSync('kiem-thu/bao-cao-mau/tong-hop.csv', csv.join('\n'));
})();

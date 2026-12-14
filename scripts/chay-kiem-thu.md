# Cách chạy kiểm thử báo cáo

1. Bộ kiểm tra nội dung AI (không cần server):
   esbuild scripts/test-validator.js --bundle --platform=node --format=cjs --packages=external --loader:.json=json --outfile=.tmp-test/t-val.js && node .tmp-test/t-val.js
2. Đối chiếu lá số iztro với công thức độc lập (150 tổ hợp ngày x Cục, hồ sơ tổng hợp, giờ Tý, tháng nhuận):
   esbuild scripts/test-tuvi.js ... --outfile=.tmp-test/t-tuvi.js && node .tmp-test/t-tuvi.js
3. Chạy trọn đường ống báo cáo với AI giả lập: đặt REPORT_AI=mock ADMIN_PASSWORD=... rồi `next start -p 3077`, sau đó
   ADMIN_PASSWORD=... node scripts/test-report.js
Lưu ý: REPORT_AI=mock chỉ để thử. Khi chạy thật, bỏ biến này và đặt ANTHROPIC_API_KEY.

## Bộ kiểm thử Tử Vi (kiem-thu/)
- Sinh lại kết quả phần mềm: `esbuild scripts/gen-kiem-thu.js --bundle --platform=node --format=cjs --packages=external --loader:.json=json --outfile=.tmp-test/gen.js && node .tmp-test/gen.js`
- Nhập chuẩn chuyên gia: `node scripts/nhap-chuan-chuyen-gia.js Chuan_chuyen_gia_DIEN.xlsx`
- Báo cáo PASS/FAIL: `node scripts/so-sanh-kiem-thu.js`
- 30 báo cáo mẫu mỗi gói (cần ANTHROPIC_API_KEY): bundle `scripts/chay-bao-cao-mau.js` như trên rồi `REPORT_AI=claude ANTHROPIC_API_KEY=... node .tmp-test/mau.js`

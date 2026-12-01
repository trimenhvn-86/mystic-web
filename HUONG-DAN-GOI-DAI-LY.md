# Hệ thống gói, đại lý, hạn mức

Biến môi trường trên Vercel (đã có Upstash, SMTP2GO, ADMIN_PASSWORD, EMAIL_SECRET từ phần email):
- SALES_OPEN=true  → mở bán. Để trống thì nút mua hiện "Sắp mở bán".
- BANK_NAME, BANK_ACCOUNT, BANK_OWNER → thông tin chuyển khoản hiện cho khách.
- SEPAY_API_KEY → tự bật gói khi có tiền vào. Khai webhook trong SePay: https://trimenh.com/api/webhook/sepay (xác thực API Key). Nội dung chuyển khoản phải chứa mã đơn TMxxxxxx.
- Không có SEPAY: vào /admin > Đơn hàng > "Đã nhận tiền".

Sửa giá, hạn mức, hoa hồng: file lib/plans.js (một nơi duy nhất).
Gắn hạn mức vào tính năng: gọi POST /api/tai-khoan/dung-luot trước khi tạo báo cáo (402 = hết lượt).
Trang: /goi, /dai-ly, /dang-ky-tai-khoan, /dang-nhap, /tai-khoan, /dat-lai-mat-khau. Admin: /admin (tab Người dùng và gói, Đơn hàng, Hoa hồng).

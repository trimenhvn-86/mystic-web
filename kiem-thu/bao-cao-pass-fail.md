# Báo cáo kiểm thử Tử Vi – PASS/FAIL tự động

Tạo lúc: 2026-12-13T14:34:46.718Z · iztro 2.6.5 · ruleset TRIMENH-TUVI-VN 1.0-draft (PENDING)
Số hồ sơ: 101

## A. Nghiệm thu: phần mềm so với CHUẨN CHUYÊN GIA

- Hồ sơ đã có chuẩn chuyên gia: **101/101** · PASS 101 · FAIL 0 · CHƯA CÓ CHUẨN 0

## B. Tự đối chiếu công thức dự thảo (chỉ dành cho dev, không phải nghiệm thu)

- Hồ sơ có trường lệch công thức: **0/101**
- Nhóm tháng nhuận: 36 hồ sơ, trong đó 18 hồ sơ cho kết quả **khác nhau** giữa SAME_MONTH và SPLIT_AT_15 (ngày 16 trở đi) – đây là điểm chuyên gia phải quyết.

### Lịch âm: site (lib/lunar.js) và bộ lập lá số
- Khớp 100%.

### Khác biệt lịch Việt Nam so với lịch Trung Quốc mặc định của iztro: 6 hồ sơ
Adapter đã chuyển sang lịch Việt Nam (múi giờ 7) trước khi lập lá số.
- KT-009 · 11/9/1978: VN 10/8 · TQ 9/8
- KT-039 · 24/8/1987: VN 1/7 nhuận · TQ 1/7
- KT-040 · 7/9/1987: VN 15/7 nhuận · TQ 15/7
- KT-041 · 8/9/1987: VN 16/7 nhuận · TQ 16/7
- KT-042 · 22/9/1987: VN 30/7 nhuận · TQ 30/7
- KT-078 · 27/1/1998: VN 30/12 · TQ 29/12

## C. 150 tổ hợp (ngày âm 1–30 × Cục 2–6) – thuật toán 14 chính tinh

- PASS 150/150 · FAIL 0 · không tìm được mẫu 0
- Lưu ý: chuẩn ở đây là công thức dự thảo; chuyên gia cần duyệt chính bảng công thức.
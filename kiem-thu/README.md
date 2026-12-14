# Bộ kiểm thử Tử Vi – TriMenh (TRIMENH-TUVI-VN v1.0-draft)

Nguyên tắc: **kết quả phần mềm** và **chuẩn chuyên gia** là hai thứ tách biệt. Phần mềm không được tự làm chuẩn nghiệm thu cho chính nó.

| Thư mục / file | Nội dung | Ai tạo |
|---|---|---|
| `dau-vao.json` | Danh sách hồ sơ + phiên bản iztro + ruleset | script |
| `ket-qua-phan-mem/KT-xxx.json` | Lá số đầy đủ: 12 cung, 14 chính tinh + độ sáng, phụ tinh, Tứ Hóa, Tuần/Triệt, Đại vận, Lưu niên; `meta` có phiên bản iztro, ruleset, cấu hình tính | phần mềm |
| `chuan-chuyen-gia/KT-xxx.json` | Chuẩn do chuyên gia xác nhận (mẫu: `_mau.json`) | **chuyên gia** |
| `Chuan_chuyen_gia_DIEN.xlsx` | File đưa chuyên gia điền (chỉ có đề bài, không có kết quả phần mềm) | chuyên gia |
| `150-to-hop.json` | 150 tổ hợp ngày âm × Cục cho thuật toán 14 chính tinh | script |
| `bao-cao-pass-fail.md/.json` | Báo cáo PASS/FAIL tự động, chỉ rõ trường sai | script |

## Nhóm hồ sơ
`thuong` (20) · `gio-ty-theo-phut` (18: 22:59, 23:00, 23:59, 00:00, 00:59, 01:00) · `thang-nhuan` (36: ngày 1, 15, 16, ngày cuối của 9 tháng nhuận thật; mỗi hồ sơ có thêm `bienThe_fixLeap_true`) · `ranh-gioi-nam` (17: trước/đúng/sau mùng 1 Tết) · `vo-chinh-dieu` (10).

## Quy trình
1. `node scripts/nhap-chuan-chuyen-gia.js Chuan_chuyen_gia_DIEN.xlsx` (cần `npm i xlsx --no-save`) → tạo `chuan-chuyen-gia/*.json`.
2. `node scripts/so-sanh-kiem-thu.js` → `bao-cao-pass-fail.md`.
3. Phần A của báo cáo (so với chuẩn chuyên gia) là căn cứ nghiệm thu. Phần B (tự đối chiếu công thức) và C (150 tổ hợp, chuẩn = công thức dự thảo) chỉ để dev dò lỗi.
4. Tạo lại kết quả phần mềm sau khi đổi code/ruleset/iztro: xem `scripts/chay-kiem-thu.md` (esbuild `scripts/gen-kiem-thu.js`).

## Phát hiện cần chuyên gia xác nhận
- Lịch âm: gốc lỗi của `lib/lunar.js` là công thức tính Sóc rút gọn và ΔT thô (sai tới vài phút). Đã thay bằng công thức Meeus đầy đủ + ΔT Espenak/Meeus và xóa bảng ngoại lệ. Đối chiếu tính thiên văn 1900–2100: 2.400 tháng khớp, chỉ 1 ca lệch 2,5 giây sau nửa đêm (8/7/1967). Tháng Chạp 1997 bắt đầu 29/12 (27/1/1998 = 30 tháng Chạp). Nên có chuyên gia đối chiếu thêm lịch in Nhà nước cho các sóc sát nửa đêm (dưới 2 phút): 20/6/1944, 8/7/1967, 21/9/1998, 8/5/2054, 9/12/2072, 15/11/2077, 18/10/2085.
- iztro mặc định dùng lịch Trung Quốc (múi giờ 8). Adapter đã chuyển sang lịch Việt Nam; các ngày khác nhau: KT-009 (1978), 1987 (nhuận tháng 7 theo VN, nhuận tháng 6 theo TQ).
- Tháng nhuận: ngày 16 trở đi an theo tháng nào (SAME_MONTH hay SPLIT_AT_15): 18/36 hồ sơ cho lá số khác nhau.
- Tuần/Triệt: iztro đặt mỗi sao trong 1 cung, quy ước VN là 2 cung liền kề; JSON có cả hai (`tuanTriet.iztro` / `quyUocVN`).

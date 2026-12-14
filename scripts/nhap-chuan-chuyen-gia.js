/* Nhập file Excel chuyên gia đã điền -> kiem-thu/chuan-chuyen-gia/KT-xxx.json
   Chạy:  node scripts/nhap-chuan-chuyen-gia.js duong-dan/Chuyen_gia_dien.xlsx   (cần: npm i xlsx --no-save) */
const fs = require('fs'); const XLSX = require('xlsx');
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const file = process.argv[2]; if (!file) { console.log('Thiếu đường dẫn file xlsx'); process.exit(1); }
const ws = XLSX.readFile(file).Sheets['CHUAN_CHUYEN_GIA'];
const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
const list = (v) => String(v || '').split(/[,;+]/).map((x) => x.trim()).filter(Boolean);
let n = 0;
for (const r of rows) {
  if (!r['Mã hồ sơ'] || !r['Ngày âm (chuyên gia)']) continue;   // dòng chưa điền thì bỏ qua
  const o = {
    id: r['Mã hồ sơ'], nguoiXacNhan: r['Chuyên gia'], ngayXacNhan: r['Ngày xác nhận'], nguon: r['Nguồn lập lá số'],
    amLich: { ngay: +r['Ngày âm (chuyên gia)'], thang: +r['Tháng âm (chuyên gia)'], nhuan: /^(x|có|1|true|nhuận)/i.test(String(r['Nhuận? (x nếu có)'])), nam: +r['Năm âm (chuyên gia)'] },
    canChiNam: r['Can Chi năm (chuyên gia)'], cuc: r['Cục (chuyên gia)'], menhChi: r['Mệnh tại (chuyên gia)'], thanChi: r['Thân tại (chuyên gia)'], thanCung: r['Thân cư cung (chuyên gia)'],
    chinhTinh: Object.fromEntries(CHI.map((c) => [c, list(r['Chính tinh ' + c])])),
    tuHoaNamSinh: { Lộc: r['Hóa Lộc (chuyên gia)'], Quyền: r['Hóa Quyền (chuyên gia)'], Khoa: r['Hóa Khoa (chuyên gia)'], Kỵ: r['Hóa Kỵ (chuyên gia)'] },
    tuan: list(r['Tuần (chuyên gia)']), triet: list(r['Triệt (chuyên gia)']), ghiChu: r['Ghi chú chuyên gia']
  };
  fs.writeFileSync(`kiem-thu/chuan-chuyen-gia/${o.id}.json`, JSON.stringify(o, null, 1)); n++;
}
console.log('Đã nhập', n, 'hồ sơ chuẩn');

/* Tạo báo cáo PASS/FAIL tự động.  Chạy: node scripts/so-sanh-kiem-thu.js   (không cần cài thêm gì)
   A. Phần mềm so với CHUẨN CHUYÊN GIA  -> đây là căn cứ nghiệm thu
   B. Phần mềm tự đối chiếu công thức dự thảo -> chỉ để dev phát hiện lỗi, KHÔNG dùng nghiệm thu
   C. 150 tổ hợp (ngày âm x Cục) cho thuật toán 14 chính tinh                                   */
const fs = require('fs'); const D = 'kiem-thu';
const sw = fs.readdirSync(D + '/ket-qua-phan-mem').filter((f) => /^KT-\d+\.json$/.test(f)).sort().map((f) => JSON.parse(fs.readFileSync(`${D}/ket-qua-phan-mem/${f}`, 'utf8')));
const stdDir = D + '/chuan-chuyen-gia';
const std = (id) => { const p = `${stdDir}/${id}.json`; return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sortA = (x) => [...(x || [])].sort();

// ---- A
const A = [], fieldFail = {}; let coChuan = 0;
for (const h of sw) {
  const s = std(h.id); if (!s) { A.push({ id: h.id, nhom: h.group, trangThai: 'CHUA_CO_CHUAN' }); continue; }
  coChuan++; const k = h.ketQua, sai = [];
  const chk = (truong, phanMem, chuan) => { if (!eq(phanMem, chuan)) sai.push({ truong, phanMem, chuan }); };
  chk('amLich', { ngay: k.lunar.day, thang: k.lunar.month, nhuan: !!k.lunar.leap, nam: k.lunar.year }, s.amLich);
  chk('canChiNam', k.canChiNam, s.canChiNam); chk('cuc', k.cuc, s.cuc); chk('menhChi', k.menhChi, s.menhChi); chk('thanChi', k.thanChi, s.thanChi); chk('thanCung', k.thanCung, s.thanCung);
  for (const p of k.palaces) chk(`chinhTinh.${p.chi}`, sortA(p.major.map((m) => m.ten)), sortA((s.chinhTinh || {})[p.chi]));
  for (const t of k.tuHoaNamSinh) chk(`tuHoa.${t.loai}`, t.sao, (s.tuHoaNamSinh || {})[t.loai]);
  chk('tuan', sortA(k.tuanTriet.quyUocVN.tuan), sortA(s.tuan)); chk('triet', sortA(k.tuanTriet.quyUocVN.triet), sortA(s.triet));
  sai.forEach((x) => (fieldFail[x.truong.replace(/\.\w+$/, '')] = (fieldFail[x.truong.replace(/\.\w+$/, '')] || 0) + 1));
  A.push({ id: h.id, nhom: h.group, trangThai: sai.length ? 'FAIL' : 'PASS', sai });
}
// ---- B
const B = sw.map((h) => ({ id: h.id, nhom: h.group, fail: h.tuKiemTra.ketQua.filter((x) => x.trangThai === 'FAIL'), nhuan: h.bienThe_fixLeap_true ? { fixLeapKhacNhau: h.fixLeapKhacNhau, failBienThe: h.bienThe_fixLeap_true.tuKiemTra.filter((x) => x.trangThai === 'FAIL') } : undefined }));
const lich = sw.filter((h) => !h.doiChieuLich.khop).map((h) => ({ id: h.id, duongLich: `${h.input.dd}/${h.input.mm}/${h.input.yyyy}`, dungDeLap: h.doiChieuLich.dungDeLapLaSo_lichVN, lunarJsSite: h.doiChieuLich.lib_lunar_js_cuaSite }));
const khacTQ = sw.filter((h) => h.doiChieuLich.khacLichTrungQuoc).map((h) => ({ id: h.id, duongLich: `${h.input.dd}/${h.input.mm}/${h.input.yyyy}`, vn: h.doiChieuLich.dungDeLapLaSo_lichVN, trungQuoc: h.doiChieuLich.iztroMacDinh_lichTrungQuoc }));
// ---- C
const C = JSON.parse(fs.readFileSync(D + '/150-to-hop.json', 'utf8')).rows;

const cnt = (arr, t) => arr.filter((x) => x.trangThai === t).length;
const rep = { taoLuc: new Date().toISOString(), iztro: sw[0].ketQua.meta.iztro, ruleset: sw[0].ketQua.meta.ruleset, tong: sw.length,
  A: { coChuan, chuaCoChuan: sw.length - coChuan, pass: cnt(A, 'PASS'), fail: cnt(A, 'FAIL'), truongSai: fieldFail, chiTiet: A },
  B: { hoSoCoLoi: B.filter((x) => x.fail.length).length, chiTiet: B, lichAmLechVoiLunarJsCuaSite: lich, hoSoKhacLichTrungQuoc: khacTQ },
  C: { pass: cnt(C, 'PASS'), fail: cnt(C, 'FAIL'), khongTimDuocMau: cnt(C, 'KHONG_TIM_DUOC_MAU'), chiTiet: C.filter((r) => r.trangThai !== 'PASS') } };
fs.writeFileSync(D + '/bao-cao-pass-fail.json', JSON.stringify(rep, null, 1));

const L = [];
L.push('# Báo cáo kiểm thử Tử Vi – PASS/FAIL tự động', '', `Tạo lúc: ${rep.taoLuc} · iztro ${rep.iztro} · ruleset ${rep.ruleset.ruleset_id} ${rep.ruleset.version} (${rep.ruleset.approval_status})`, `Số hồ sơ: ${rep.tong}`, '');
L.push('## A. Nghiệm thu: phần mềm so với CHUẨN CHUYÊN GIA', '');
L.push(`- Hồ sơ đã có chuẩn chuyên gia: **${coChuan}/${sw.length}** · PASS ${rep.A.pass} · FAIL ${rep.A.fail} · CHƯA CÓ CHUẨN ${rep.A.chuaCoChuan}`);
if (!coChuan) L.push('- **Chưa thể nghiệm thu**: thư mục `kiem-thu/chuan-chuyen-gia/` đang trống. Cần chuyên gia lập chuẩn độc lập (xem README).');
for (const [f, n] of Object.entries(fieldFail)) L.push(`- Trường sai: \`${f}\` – ${n} lần`);
const failA = A.filter((x) => x.trangThai === 'FAIL'); if (failA.length) { L.push('', '| Hồ sơ | Trường sai | Phần mềm | Chuẩn chuyên gia |', '|---|---|---|---|'); failA.forEach((x) => x.sai.forEach((s) => L.push(`| ${x.id} | ${s.truong} | ${JSON.stringify(s.phanMem)} | ${JSON.stringify(s.chuan)} |`))); }
L.push('', '## B. Tự đối chiếu công thức dự thảo (chỉ dành cho dev, không phải nghiệm thu)', '');
L.push(`- Hồ sơ có trường lệch công thức: **${rep.B.hoSoCoLoi}/${sw.length}**`);
B.filter((x) => x.fail.length).forEach((x) => x.fail.forEach((f) => L.push(`  - ${x.id} (${x.nhom}) · \`${f.truong}\` · ${f.chiTiet}`)));
const nh = B.filter((x) => x.nhuan); L.push(`- Nhóm tháng nhuận: ${nh.length} hồ sơ, trong đó ${nh.filter((x) => x.nhuan.fixLeapKhacNhau).length} hồ sơ cho kết quả **khác nhau** giữa SAME_MONTH và SPLIT_AT_15 (ngày 16 trở đi) – đây là điểm chuyên gia phải quyết.`);
L.push('', '### Lịch âm: site (lib/lunar.js) và bộ lập lá số', lich.length ? '' : '- Khớp 100%.');
lich.forEach((x) => L.push(`- ${x.id} · ${x.duongLich}: dùng để lập = ${JSON.stringify(x.dungDeLap)} · lunar.js site = ${JSON.stringify(x.lunarJsSite)}`));
L.push('', `### Khác biệt lịch Việt Nam so với lịch Trung Quốc mặc định của iztro: ${khacTQ.length} hồ sơ`, 'Adapter đã chuyển sang lịch Việt Nam (múi giờ 7) trước khi lập lá số.');
khacTQ.forEach((x) => L.push(`- ${x.id} · ${x.duongLich}: VN ${x.vn.day}/${x.vn.month}${x.vn.leap ? ' nhuận' : ''} · TQ ${x.trungQuoc.day}/${x.trungQuoc.month}${x.trungQuoc.leap ? ' nhuận' : ''}`));
L.push('', '## C. 150 tổ hợp (ngày âm 1–30 × Cục 2–6) – thuật toán 14 chính tinh', '', `- PASS ${rep.C.pass}/150 · FAIL ${rep.C.fail} · không tìm được mẫu ${rep.C.khongTimDuocMau}`, '- Lưu ý: chuẩn ở đây là công thức dự thảo; chuyên gia cần duyệt chính bảng công thức.');
rep.C.chiTiet.forEach((r) => L.push(`  - ngày ${r.ngayAm} Cục ${r.cuc}: ` + (r.loi || []).map((l) => `${l.truong} phần mềm ${l.phanMem} / công thức ${l.congThuc}`).join('; ')));
fs.writeFileSync(D + '/bao-cao-pass-fail.md', L.join('\n'));
console.log(L.slice(0, 12).join('\n'));

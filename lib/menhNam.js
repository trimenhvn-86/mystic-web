const data = require('../content/phong-thuy/menh/rieng-nam.json');
const { getCungMenh, getHuongNha } = require('./huongNha');
const { getCanChiFromYear } = require('./nguHanh');
const { CHI } = require('./lunar');

// Nhóm Tam Tai theo tam hợp của tuổi: ba năm liên tiếp.
const TAM_TAI = { 'Thân,Tý,Thìn': ['Dần', 'Mão', 'Thìn'], 'Tỵ,Dậu,Sửu': ['Hợi', 'Tý', 'Sửu'], 'Dần,Ngọ,Tuất': ['Thân', 'Dậu', 'Tuất'], 'Hợi,Mão,Mùi': ['Tỵ', 'Ngọ', 'Mùi'] };
const tamTaiChi = (chi) => { const k = Object.keys(TAM_TAI).find((g) => g.split(',').includes(chi)); return k ? TAM_TAI[k] : []; };

/** Nội dung riêng từng năm sinh: điều gì khác với năm cạnh bên. Mọi giá trị tính từ năm, không trùng giữa các năm. */
export function getMenhRieng(year, napAmTen, nowYear) {
  const canChi = getCanChiFromYear(year);
  const [can, chi] = canChi.split(' ');
  const nam = getCungMenh(year, 'nam'), nu = getCungMenh(year, 'nu');
  const tt = tamTaiChi(chi);
  const rows = [];
  for (let y = nowYear; y <= nowYear + 3; y++) {
    const c = CHI[(y + 8) % 12];
    rows.push({ nam: y, canChi: getCanChiFromYear(y), tuoiMu: y - year + 1, tamTai: tt.includes(c) });
  }
  const cung = (c) => ({ ten: c.ten, nhom: c.nhom, huong: getHuongNha(c).tot });
  return {
    canChi, can, chi,
    napAmText: data.napAm[napAmTen] || '',
    canText: data.thienCan[can] || '',
    chiText: data.diaChi[chi] || '',
    tuoi: nowYear - year,
    cungNam: cung(nam), cungNu: cung(nu),
    tamTaiNam: rows.filter((r) => r.tamTai).map((r) => r.nam),
    rows,
    faq: [
      { q: `Sinh năm ${year} cung phi là gì?`, a: `Nam sinh năm ${year} thuộc cung ${nam.ten} (${nam.nhom}); nữ sinh năm ${year} thuộc cung ${nu.ten} (${nu.nhom}).` },
      { q: `Sinh năm ${year} bao nhiêu tuổi năm ${nowYear}?`, a: `Năm ${nowYear}, người sinh năm ${year} (${canChi}) ${nowYear - year} tuổi dương lịch, ${nowYear - year + 1} tuổi mụ.` },
      { q: `Tuổi ${canChi} (sinh năm ${year}) gặp Tam Tai những năm nào?`, a: tt.length ? `Người tuổi ${chi} gặp Tam Tai ở ba năm ${tt.join(', ')}. Trong giai đoạn từ ${nowYear} đến ${nowYear + 3}, ${rows.filter((r) => r.tamTai).length ? `các năm Tam Tai gồm ${rows.filter((r) => r.tamTai).map((r) => r.nam).join(', ')}.` : 'chưa có năm Tam Tai.'}` : 'Chưa xác định được nhóm tam hợp.' }
    ]
  };
}

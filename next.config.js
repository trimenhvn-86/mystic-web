/** @type {import('next').NextConfig} */

// ---------------------------------------------------------------------------------------------
// CHẶN URL "ẢO" NGAY TẠI BIÊN (không tốn lượt chạy hàm, không tốn lượt ghi ISR):
// ngày/tháng/năm ngoài khoảng cho phép và biến thể thiếu số 0 đầu (ngay-5-thang-1...) được chuyển
// 308 về dạng chuẩn hoặc về trang công cụ. Khoảng năm phải KHỚP với validDate trong pages/*/[slug].js.
// ---------------------------------------------------------------------------------------------
function rng(a, b) { // các chuỗi số cùng độ dài, trả về danh sách mẫu regex phủ đúng [a, b]
  if (!a.length) return [''];
  if (a[0] === b[0]) return rng(a.slice(1), b.slice(1)).map((r) => a[0] + r);
  const n = a.length - 1, out = [];
  rng(a.slice(1), '9'.repeat(n)).forEach((r) => out.push(a[0] + r));
  if (+b[0] - +a[0] > 1) out.push(`[${+a[0] + 1}-${+b[0] - 1}]` + '\\d'.repeat(n));
  rng('0'.repeat(n), b.slice(1)).forEach((r) => out.push(b[0] + r));
  return out;
}
const pad4 = (n) => String(n).padStart(4, '0');
/** Regex (4 chữ số) khớp mọi năm NGOÀI [lo, hi] */
function outsideYears(lo, hi) {
  const parts = [];
  if (lo > 0) parts.push(...rng('0000', pad4(lo - 1)));
  if (hi < 9999) parts.push(...rng(pad4(hi + 1), '9999'));
  return '(?:' + parts.join('|') + ')';
}
const BAD_DAY = '(?:00|3[2-9]|[4-9]\\d)';
const BAD_MONTH = '(?:00|1[3-9]|[2-9]\\d)';

// [thư mục, tiền tố slug, năm nhỏ nhất, năm lớn nhất]
const DATE_ROUTES = [
  ['xem-ngay-tot', 'ngay', 2020, 2040],
  ['gio-hoang-dao', 'ngay', 2020, 2040],
  ['ngay-hoang-dao', 'ngay', 2020, 2040],
  ['ngay-hac-dao', 'ngay', 2020, 2040],
  ['tu-vi-hom-nay', 'ngay', 2020, 2040],
  ['can-chi', 'ngay', 2000, 2050],
  ['tiet-khi', 'ngay', 2000, 2050],
  ['doi-lich-am-duong', 'ngay', 1900, 2100],
  ['doi-lich-am-duong', 'am-ngay', 1900, 2100]
];

function guardRedirects() {
  const r = [];
  const add = (source, destination) => r.push({ source, destination, permanent: true });
  for (const [dir, pre, lo, hi] of DATE_ROUTES) {
    const base = `/${dir}`;
    const head = `${pre}-`;
    // 1) năm ngoài khoảng, ngày > 31 / = 0, tháng > 12 / = 0 -> về trang công cụ
    add(`${base}/:s(${head}\\d{1,2}-thang-\\d{1,2}-nam-${outsideYears(lo, hi)})`, base);
    add(`${base}/:s(${head}${BAD_DAY}-thang-\\d{1,2}-nam-\\d{4})`, base);
    add(`${base}/:s(${head}\\d{1,2}-thang-${BAD_MONTH}-nam-\\d{4})`, base);
    // 2) thiếu số 0 đầu -> dạng chuẩn (cùng nội dung, tránh nhân đôi URL)
    add(`${base}/${head}:d([1-9])-thang-:m([1-9])-nam-:y(\\d{4})`, `${base}/${head}0:d-thang-0:m-nam-:y`);
    add(`${base}/${head}:d([1-9])-thang-:m(1[0-2])-nam-:y(\\d{4})`, `${base}/${head}0:d-thang-:m-nam-:y`);
    add(`${base}/${head}:d([12]\\d|3[01])-thang-:m([1-9])-nam-:y(\\d{4})`, `${base}/${head}:d-thang-0:m-nam-:y`);
  }
  // Lịch âm theo tháng: tháng 1-12, năm 1900-2100, không số 0 đầu
  add(`/doi-lich-am-duong/:s(lich-am-thang-\\d{1,2}-nam-${outsideYears(1900, 2100)})`, '/doi-lich-am-duong');
  add('/doi-lich-am-duong/:s(lich-am-thang-(?:00|1[3-9]|[2-9]\\d)-nam-\\d{4})', '/doi-lich-am-duong');
  add('/doi-lich-am-duong/lich-am-thang-0:m([1-9])-nam-:y(\\d{4})', '/doi-lich-am-duong/lich-am-thang-:m-nam-:y');
  // Tử vi tuần / tháng
  add(`/tu-vi-tuan/:s(tuan-\\d{1,2}-nam-${outsideYears(2020, 2040)})`, '/tu-vi-tuan');
  add(`/tu-vi-thang/:s(thang-\\d{1,2}-nam-${outsideYears(2020, 2040)})`, '/tu-vi-thang');
  // Cặp năm sinh (1940-2015) và trang theo năm sinh (1940-2030)
  const out1 = outsideYears(1940, 2015), out2 = outsideYears(1940, 2030);
  add(`/so-sanh-tuoi/:s(nam-${out1}-va-nam-\\d{4})`, '/so-sanh-tuoi');
  add(`/so-sanh-tuoi/:s(nam-\\d{4}-va-nam-${out1})`, '/so-sanh-tuoi');
  add(`/xem-tuoi-ket-hon/:s(co-dau-${out1}-chu-re-\\d{4})`, '/xem-tuoi-ket-hon');
  add(`/xem-tuoi-ket-hon/:s(co-dau-\\d{4}-chu-re-${out1})`, '/xem-tuoi-ket-hon');
  add(`/xem-tuoi-lam-an/:s(doi-tac-${out1}-va-\\d{4})`, '/xem-tuoi-lam-an');
  add(`/xem-tuoi-lam-an/:s(doi-tac-\\d{4}-va-${out1})`, '/xem-tuoi-lam-an');
  add(`/huong-nha-hop-tuoi/:s((?:nam|nu)-${out1})`, '/huong-nha-hop-tuoi');
  [['menh-gi', 'menh-ngu-hanh'], ['hop-tuoi-nao', 'tuoi-hop'], ['hop-mau-gi', 'mau-sac-hop-menh'], ['hop-da-gi', 'da-phong-thuy']]
    .forEach(([suffix, dest]) => add(`/:s(${out2}-${suffix})`, `/${dest}`));
  return r;
}

const nextConfig = {
  reactStrictMode: true,
  // Không lộ "X-Powered-By: Next.js" trong header
  poweredByHeader: false,
  async redirects() {
    return [
      ...guardRedirects(),
      // Trang chủ chỉ có 1 địa chỉ chuẩn là "/"
      { source: '/index', destination: '/', permanent: true },
      // Các địa chỉ cũ (từ thời nội dung nằm trên Sanity) → bài tương ứng hiện nay
      ...[
        ['/cam-nang/ngay-hac-dao-la-gi-co-nen-kieng-moi-cong-viec-khong', '/cam-nang/ngay-hoang-dao-va-hac-dao'],
        ['/cam-nang/tam-hop-va-tu-hanh-xung-co-thuc-su-quyet-dinh-van-menh', '/cam-nang/tam-hop-luc-hop-tuong-xung'],
        ['/cam-nang/ngu-hanh-la-gi-nguon-goc-quy-luat-va-ung-dung-trong-phong-thuy', '/cam-nang/ngu-hanh-tuong-sinh-tuong-khac'],
        ['/cam-nang/cach-xem-ngay-tot-theo-lich-am-chinh-xac-cho-nguoi-moi', '/cam-nang/cach-xem-ngay-tot-xau'],
        ['/cam-nang/nam-ca-nhan-trong-than-so-hoc-la-gi', '/cam-nang/than-so-hoc-la-gi'],
        ['/tu-dien/tam-hop-la-gi', '/tu-dien/tam-hop'],
        ['/tu-dien/luc-hop-la-gi', '/cam-nang/tam-hop-luc-hop-tuong-xung'],
        ['/tu-dien/tu-hanh-xung-la-gi', '/tu-dien/tuong-xung'],
        ['/tu-dien/minor-arcana-la-gi', '/tu-dien/tarot'],
        ['/tu-dien/tarot-la-gi', '/tu-dien/tarot'],
        ['/tu-dien/chinh-tinh', '/tu-dien/bo-an-chinh'],
        ['/tu-dien/thien-can-tuong-hop-la-gi', '/tu-dien/thien-can'],
        ['/tu-dien/nam-ca-nhan-personal-year', '/tu-dien/than-so-hoc'],
        ['/tu-dien/cung-menh', '/tu-dien/tu-vi'],
        ['/tu-dien/truc-la-gi', '/tu-dien/truc']
      ].map(([source, destination]) => ({ source, destination, permanent: true }))
    ];
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' }
    ]
  },
  // Site URL dùng cho sitemap generator — đổi khi có domain thật
  env: {
    SITE_URL: process.env.SITE_URL || 'https://domain.com'
  }
};

module.exports = nextConfig;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        // Bộ xanh ngọc, vàng kim, nền ngà (đặc tả UIUX V1, 01/12/2026).
        // Giữ nguyên TÊN token cũ để mọi trang tự đổi: ink = nền trang, parchment = chữ chính, gold/lich = xanh thương hiệu.
        ink: {
          DEFAULT: '#F7FBF8',   // surface-page (trắng pha mint rất nhạt)
          soft: '#F0FAF3',      // surface-soft: mint, phân vùng: vùng phụ, mục đang chọn
          line: '#DDE5DE'       // border-default
        },
        gold: {
          DEFAULT: '#146B50',   // brand-primary (tên 'gold' giữ lại cho các trang cũ)
          soft: '#146B50'
        },
        lich: {
          DEFAULT: '#146B50',   // brand-primary: nút chính, liên kết nổi bật
          deep: '#10543F'       // brand-hover
        },
        kim: '#D4AD54',         // brand-gold: chỉ cho icon và chi tiết trang trí, không làm chữ nhỏ
        jade: '#1F7A5C',        // ngày tốt / Hoàng đạo
        vermilion: '#B3261E',   // lỗi, ngày xấu / Hắc đạo
        moon: '#52645B',        // text-secondary
        parchment: '#253B32'    // text-primary
      },
      borderRadius: { DEFAULT: '10px', md: '10px', lg: '12px', xl: '16px', '2xl': '16px' },
      fontFamily: {
        display: ['"Be Vietnam Pro"', 'Arial', 'sans-serif'],
        body: ['"Be Vietnam Pro"', 'Arial', 'sans-serif'],
        read: ['"Be Vietnam Pro"', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
    }
  },
  plugins: []
};

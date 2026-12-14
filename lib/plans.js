/**
 * Bảng gói, hạn mức và hoa hồng. SỬA GIÁ VÀ HẠN MỨC Ở ĐÂY, không cần sửa nơi khác.
 * Giá tính bằng đồng. quota.pdf = số lượt xuất lá số/báo cáo mỗi tháng. profiles = số hồ sơ lưu được.
 */
export const PLANS = {
  free: { id: 'free', name: 'Miễn phí', price: 0, days: 0, profiles: 1, pdf: 2, perks: ['Tra cứu ngày tốt, lịch âm, giờ hoàng đạo', 'Lưu 1 hồ sơ', '2 lượt xuất báo cáo lá số (PDF) mỗi tháng', 'Chọn ngày theo tuổi: 3 ngày hợp nhất trong 30 ngày tới'] },
  plus: { id: 'plus', name: 'Plus', price: 149000, days: 365, profiles: 3, pdf: 20, perks: ['Lưu 3 hồ sơ (bản thân, vợ/chồng, con)', '20 lượt xuất báo cáo lá số (PDF) mỗi tháng', 'Chọn ngày theo tuổi tới 180 ngày, ghép tuổi hai người, giờ tốt đã lọc giờ xung', 'Báo cáo lá số đủ Bát tự, Tử vi, Thần số học, hướng nhà, ngày tốt 30 ngày tới', 'Trí Mệnh luận giải chi tiết trong báo cáo', 'Thần số học chi tiết: dự báo 12 tháng, đỉnh cao, thử thách, ghép đôi', 'Email nhắc ngày hợp và xung tuổi hằng tháng'] },
  giadinh: { id: 'giadinh', name: 'Gia đình', price: 349000, days: 365, profiles: 6, pdf: 60, perks: ['Lưu 6 hồ sơ', '60 lượt xuất báo cáo lá số (PDF) mỗi tháng', 'Mọi tính năng của gói Plus, dùng chung cho cả nhà', 'Email nhắc ngày tốt theo từng hồ sơ trong nhà'] }
};

/** Gói dành cho đại lý. Mua xong, tài khoản trở thành đại lý Pro. */
export const AGENT = {
  ctv: { id: 'ctv', name: 'Cộng tác viên', price: 0, profiles: 30, pdf: 30, rate: 0.30, perks: ['Miễn phí, đăng ký là dùng', 'Hoa hồng 30% mỗi đơn từ khách bạn giới thiệu', 'Lưu 30 hồ sơ khách, 30 lượt báo cáo mỗi tháng'] },
  pro: { id: 'pro', name: 'Đại lý Pro', price: 590000, days: 365, profiles: 200, pdf: 300, rate: 0.30, rateTop: 0.40, topAfter: 20, perks: ['Hoa hồng 30%, lên 40% sau 20 đơn đã thanh toán', 'Lưu 200 hồ sơ khách, 300 lượt báo cáo mỗi tháng', 'Báo cáo lá số in ra PDF mang tên và liên hệ của bạn'] }
};
export const PACK20 = { id: 'pack20', name: 'Gói 20 lá số cho đại lý', price: 2400000, credits: 20 };

export const RENEW_RATE = 0.20;       // hoa hồng gia hạn
export const RENEW_MONTHS = 12;       // chỉ trả trong 12 tháng đầu
export const REFUND_DAYS = 14;        // hoa hồng chỉ chi trả sau thời gian này
export const MIN_PAYOUT = 200000;
export const REF_DAYS = 30;           // last-click 30 ngày (chốt 13/12/2026, áp cho mọi đơn)

/**
 * Báo cáo chuyên sâu bán lẻ theo từng báo cáo (đặc tả MVP 1.0). Giá là ĐỀ XUẤT cần Product/Finance duyệt.
 * Bật bán bằng cách đặt REPORT_SALES_ENABLED = true KHI Report Engine (Laravel) đã giao được báo cáo.
 * Khi tắt: chỉ hiển thị giá và nhãn "Sắp mở bán", không có nút mua, ITEMS không chứa các SKU này.
 */
export const REPORT_SALES_ENABLED = false;
export const REPORT_SKUS = {
  NUM_PRO: { id: 'NUM_PRO', name: 'Báo cáo Thần số học chuyên sâu', price: 490000, commission: 245000, pages: '30–50 trang', perks: ['Bộ chỉ số đường đời, sứ mệnh, linh hồn, nhân cách', 'Biểu đồ ngày sinh và tên, năm cá nhân, đỉnh cao và thử thách', 'Câu hỏi tự phản tư theo từng chương'] },
  TV_PRO: { id: 'TV_PRO', name: 'Báo cáo Tử Vi chuyên sâu', price: 690000, commission: 345000, pages: '50–65 trang', perks: ['Lá số 12 cung, Mệnh và Thân, chính tinh và phụ tinh', 'Đại vận và lưu niên, phân tích năm hiện tại', 'Diễn giải theo công việc, tài lộc, quan hệ'] },
  BT_PRO: { id: 'BT_PRO', name: 'Báo cáo Bát Tự chuyên sâu', price: 690000, commission: 345000, pages: '45–65 trang', perks: ['Tứ trụ, tàng can, nhật chủ, thập thần, ngũ hành', 'Đại vận và lưu niên', 'Gợi ý truyền thống về tính cách, công việc, quan hệ'] },
  COMBO_PRO: { id: 'COMBO_PRO', name: 'Combo Tử Vi và Bát Tự', price: 1190000, commission: 595000, pages: '80–120 trang', perks: ['Hai báo cáo thành phần cho cùng một hồ sơ', 'Chương tổng hợp điểm tương đồng và khác biệt', 'Tiết kiệm 190.000đ so với mua lẻ'] }
};
/** Thưởng thêm theo doanh thu thực thu trong tháng của đại lý (đề xuất, chờ duyệt). Cơ bản 50% + thưởng. */
export const REPORT_RATE_BASE = 0.5;
export const REPORT_TIERS = [
  { from: 0, label: 'Dưới 10 triệu', bonus: 0 },
  { from: 10000000, label: '10 đến dưới 30 triệu', bonus: 0.05 },
  { from: 30000000, label: '30 đến dưới 50 triệu', bonus: 0.10 },
  { from: 50000000, label: 'Từ 50 triệu', bonus: 0.15 }
];

/** Mọi thứ có thể mua. */
export const ITEMS = {
  plus: { id: 'plus', name: 'Gói Plus 1 năm', price: PLANS.plus.price, kind: 'plan', plan: 'plus' },
  giadinh: { id: 'giadinh', name: 'Gói Gia đình 1 năm', price: PLANS.giadinh.price, kind: 'plan', plan: 'giadinh' },
  dailypro: { id: 'dailypro', name: 'Đại lý Pro 1 năm', price: AGENT.pro.price, kind: 'agentpro' },
  pack20: { id: 'pack20', name: PACK20.name, price: PACK20.price, kind: 'pack', credits: PACK20.credits }
};

/** Báo cáo luôn có ở đây để tài khoản thử (REPORT_TEST_EMAILS) mua thử khi chưa mở bán chính thức. */
export const REPORT_ITEMS = {};
Object.values(REPORT_SKUS).forEach((r) => { REPORT_ITEMS[r.id] = { id: r.id, name: r.name, price: r.price, kind: 'report', sku: r.id }; });
/** Danh sách email thử, đặt trong biến môi trường REPORT_TEST_EMAILS (cách nhau bằng dấu phẩy). */
export const isReportTester = (email) => String(process.env.REPORT_TEST_EMAILS || '').toLowerCase().split(/[,\s;]+/).filter(Boolean).includes(String(email || '').trim().toLowerCase());

if (REPORT_SALES_ENABLED) {
  Object.values(REPORT_SKUS).forEach((r) => { ITEMS[r.id] = { id: r.id, name: r.name, price: r.price, kind: 'report', sku: r.id }; });
}

export const fmtVnd = (n) => `${Number(n || 0).toLocaleString('vi-VN')}đ`;

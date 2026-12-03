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
export const REF_DAYS = 60;           // last-click 60 ngày

/** Mọi thứ có thể mua. */
export const ITEMS = {
  plus: { id: 'plus', name: 'Gói Plus 1 năm', price: PLANS.plus.price, kind: 'plan', plan: 'plus' },
  giadinh: { id: 'giadinh', name: 'Gói Gia đình 1 năm', price: PLANS.giadinh.price, kind: 'plan', plan: 'giadinh' },
  dailypro: { id: 'dailypro', name: 'Đại lý Pro 1 năm', price: AGENT.pro.price, kind: 'agentpro' },
  pack20: { id: 'pack20', name: PACK20.name, price: PACK20.price, kind: 'pack', credits: PACK20.credits }
};

export const fmtVnd = (n) => `${Number(n || 0).toLocaleString('vi-VN')}đ`;

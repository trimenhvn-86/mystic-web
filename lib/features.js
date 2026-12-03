/**
 * Ranh giới tính năng giữa miễn phí và trả phí. SỬA Ở ĐÂY, không cần sửa nơi khác.
 * Trả phí = gói Plus, Gia đình, hoặc là đại lý (cộng tác viên hay Pro).
 */
export const LIMITS = {
  free: { days: 30, top: 3, reasons: 2, people: 1, gio: false, tranh: false, tatca: false },
  paid: { days: 180, top: 10, reasons: 6, people: 2, gio: true, tranh: true, tatca: true }
};
export const limitsFor = (paid) => (paid ? LIMITS.paid : LIMITS.free);

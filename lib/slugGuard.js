/**
 * Chặn URL ngày "ảo" (31/2, năm 0001, năm 9999...) trước khi Next dựng và lưu trang.
 * Mỗi URL lạ lọt qua đây là 1 lần dựng + 1 lần ghi ISR (tốn tiền Vercel); bot dò hàng chục nghìn tổ hợp.
 */
function validDate(dd, mm, yyyy, minYear = 1900, maxYear = 2100) {
  dd = Number(dd); mm = Number(mm); yyyy = Number(yyyy);
  if (!Number.isInteger(dd) || !Number.isInteger(mm) || !Number.isInteger(yyyy)) return false;
  if (yyyy < minYear || yyyy > maxYear || mm < 1 || mm > 12 || dd < 1) return false;
  const dim = new Date(Date.UTC(yyyy, mm, 0)).getUTCDate();
  return dd <= dim;
}
module.exports = { validDate };

/** Bọc API: lỗi bất ngờ (thường do Redis chưa kết nối hoặc sai khóa) trả JSON dễ hiểu thay vì trang lỗi 500. */
export const safe = (handler) => async (req, res) => {
  try { return await handler(req, res); }
  catch (e) {
    console.error('[api]', req.url, e && e.message);
    const db = /fetch|ENOTFOUND|ECONN|UPSTASH|WRONGPASS|NOAUTH|Unauthorized|redis/i.test(String(e && e.message));
    return res.status(500).json({ error: db ? 'Không kết nối được cơ sở dữ liệu. Chủ site cần kiểm tra Upstash Redis và biến môi trường trên Vercel.' : 'Có lỗi hệ thống. Bạn thử lại sau ít phút.' });
  }
};

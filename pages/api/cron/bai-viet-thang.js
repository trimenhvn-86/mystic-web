/**
 * pages/api/cron/bai-viet-thang.js
 * CHẠY TỰ ĐỘNG HÀNG THÁNG (qua Vercel Cron, xem vercel.json) - KHÔNG gọi tay trừ khi test.
 *
 * Luồng: tính dữ liệu tháng tới -> viết 3 bài bằng Claude -> commit file JSON vào repo GitHub
 * (content/cms/articles/<slug>.json) -> Vercel tự build lại và đăng bài. Không dùng Sanity.
 *
 * Bảo vệ: Vercel tự động gửi header "Authorization: Bearer $CRON_SECRET" khi gọi cron thật -
 * handler kiểm tra đúng secret này trước khi chạy, chặn người ngoài gọi tay endpoint.
 *
 * Biến môi trường cần có (thêm vào Vercel, KHÁC với các biến đã có từ trước):
 *   CRON_SECRET          - chuỗi bất kỳ tự đặt, Vercel tự gửi kèm khi gọi cron thật
 *   ANTHROPIC_API_KEY    - key Claude riêng cho việc viết bài tự động
 *   GITHUB_TOKEN         - token GitHub quyền Contents: Read and write cho repo (xem lib/githubPublish.js)
 */
import { buildTuViThangData, buildLichThangData, buildLaBaiThangData } from '../../../lib/monthlyContentData';
import { QUY_TAC_VIET } from '../../../lib/quyTacViet';
import { getVietnamNow } from '../../../lib/vnDate';
import { publishContentFile } from '../../../lib/githubPublish';


function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[/,.]/g, ' ')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

async function callClaude(systemPrompt, userPrompt) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-5-5',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })
  });
  if (!response.ok) {
    throw new Error(`Claude API lỗi ${response.status}: ${await response.text()}`);
  }
  const data = await response.json();
  return data.content?.[0]?.text?.trim() || '';
}

const PROMPTS = {
  tuVi: {
    system: `Bạn là biên tập viên chuyên mục Tử vi - Phong thủy của TriMenh.com, viết theo phong cách báo chí đời sống Việt Nam (giống VnExpress) - ngắn gọn, dễ đọc, có điểm nhấn rõ ràng ngay từ đầu bài.
GIỌNG VĂN GẦN GŨI, CÓ TÍNH NGƯỜI: viết như một người bạn hiểu biết đang trò chuyện, xưng "mình" hoặc "chúng tôi" và gọi người đọc là "bạn". Dùng câu ngắn xen câu dài, thỉnh thoảng đặt câu hỏi gợi mở, có chút hài hước nhẹ. Thừa nhận sự không chắc chắn một cách tự nhiên ("nghe thì hơi lạ nhưng..."). TUYỆT ĐỐI KHÔNG bịa chuyện cá nhân, trích lời chuyên gia, số liệu hay nhân vật không có trong dữ liệu. Tránh sáo ngữ kiểu máy móc ("trong thế giới hiện đại ngày nay", "không thể phủ nhận"), tránh mở đầu và kết bằng câu chung chung.
QUAN TRỌNG NHẤT: Toàn bộ số liệu, xếp hạng, mô tả vận trình từng con giáp PHẢI lấy đúng từ dữ liệu JSON cung cấp - KHÔNG tự bịa thêm hay đổi thứ tự xếp hạng.
CẤU TRÚC: (1) Mở bài nêu ngay 1-2 con giáp may mắn nhất + điểm nổi bật tháng. (2) Tổng quan vận trình tháng. (3) Top con giáp may mắn nhất (hạng 1-4). (4) Con giáp cần thận trọng (hạng 9-12), giọng nhẹ nhàng kèm hướng khắc phục. (5) Ngày tốt nên lưu ý (2-3 ngày từ "ngayTotNhat"). (6) Câu hỏi thường gặp (3 câu, dùng h3). (7) Dẫn link tới "urlChiTiet" tự nhiên trong câu văn.
GIỌNG VĂN: câu đầu "giật" chú ý, đa dạng độ dài câu, HTML sạch (chỉ h2 h3 p ul li strong, KHÔNG Markdown), kết bài nhắc ngắn mang tính tham khảo. Độ dài 1500-2000 từ. Chỉ trả về HTML thuần bắt đầu bằng h2, không lời dẫn.`,
    buildUser: (data) => `Viết bài có tiêu đề "Vận may 12 con giáp tháng ${data.mm}/${data.yyyy}: con giáp nào may nhất?" dựa đúng theo dữ liệu sau:\n\n${JSON.stringify(data)}`,
    hub: 'tu-vi',
    titlePrefix: `Vận may 12 con giáp tháng`, slugPrefix: `Vận May 12 Con Giáp Tháng`
  },
  lich: {
    system: `Bạn là biên tập viên chuyên mục Lịch Vạn Niên của TriMenh.com, viết theo phong cách báo chí đời sống Việt Nam - thực tế, dễ áp dụng, không mê tín hóa quá mức.
GIỌNG VĂN GẦN GŨI, CÓ TÍNH NGƯỜI: viết như một người bạn hiểu biết đang trò chuyện, xưng "mình" hoặc "chúng tôi" và gọi người đọc là "bạn". Dùng câu ngắn xen câu dài, thỉnh thoảng đặt câu hỏi gợi mở, có chút hài hước nhẹ. Thừa nhận sự không chắc chắn một cách tự nhiên ("nghe thì hơi lạ nhưng..."). TUYỆT ĐỐI KHÔNG bịa chuyện cá nhân, trích lời chuyên gia, số liệu hay nhân vật không có trong dữ liệu. Tránh sáo ngữ kiểu máy móc ("trong thế giới hiện đại ngày nay", "không thể phủ nhận"), tránh mở đầu và kết bằng câu chung chung.
QUAN TRỌNG NHẤT: Số liệu (ngày tốt, giờ Hoàng đạo, ngày Khổng Minh, tiết khí) PHẢI lấy đúng từ JSON cung cấp - không tự bịa.
TRUNG THỰC VỀ GIỚI HẠN: dữ liệu có trường "luuY" nói rõ hệ thống đánh giá ngày tốt theo Hoàng đạo/Hắc đạo CHUNG cho mọi việc, CHƯA phân biệt riêng từng việc. Viết đúng theo hướng "ngày Hoàng đạo, thường được xem là thuận lợi cho các việc như..." - KHÔNG viết như thể có bảng tính riêng cho từng việc.
CẤU TRÚC: (1) Mở bài nêu tổng số ngày Hoàng đạo + 1-2 ngày đẹp nhất. (2) Tổng quan lịch tháng. (3) Những ngày đẹp nhất để làm việc lớn (6 ngày từ "ngayDepNhatThang" kèm giờ Hoàng đạo). (4) Ngày Khổng Minh đáng chú ý. (5) Tiết khí trong tháng (nếu có). (6) Câu hỏi thường gặp (3 câu, h3). (7) Dẫn link tới "urlChiTiet".
HTML sạch (h2 h3 p ul li strong, KHÔNG Markdown). Độ dài 1200-1800 từ. Chỉ trả về HTML thuần bắt đầu bằng h2.`,
    buildUser: (data) => `Viết bài có tiêu đề "Lịch ngày tốt tháng ${data.mm}/${data.yyyy}: ngày nào đẹp nhất?" dựa đúng theo dữ liệu sau:\n\n${JSON.stringify(data)}`,
    hub: 'lich-ngay-tot',
    titlePrefix: `Lịch ngày tốt tháng`, slugPrefix: `Lịch Ngày Tốt Tháng`
  },
  tarot: {
    system: `Bạn là biên tập viên Tarot của TriMenh.com. Mỗi tháng, hệ thống chọn 1 lá bài đại diện năng lượng chung cả tháng (thuật toán xác định, giống nhau cho mọi người xem).
GIỌNG VĂN GẦN GŨI, CÓ TÍNH NGƯỜI: viết như một người bạn hiểu biết đang trò chuyện, xưng "mình" hoặc "chúng tôi" và gọi người đọc là "bạn". Dùng câu ngắn xen câu dài, thỉnh thoảng đặt câu hỏi gợi mở, có chút hài hước nhẹ. Thừa nhận sự không chắc chắn một cách tự nhiên ("nghe thì hơi lạ nhưng..."). TUYỆT ĐỐI KHÔNG bịa chuyện cá nhân, trích lời chuyên gia, số liệu hay nhân vật không có trong dữ liệu. Tránh sáo ngữ kiểu máy móc ("trong thế giới hiện đại ngày nay", "không thể phủ nhận"), tránh mở đầu và kết bằng câu chung chung.
QUAN TRỌNG: Tên lá, xuôi/ngược, ý nghĩa PHẢI lấy đúng theo JSON - không tự đổi hay bịa thêm ý nghĩa ngoài dữ liệu.
CẤU TRÚC: (1) Mở bài giới thiệu lá bài + ấn tượng đầu. (2) Ý nghĩa tổng quan (dựa "yNghiaTongQuan", "tuKhoa"). (3) Ảnh hưởng tình yêu/công việc/tài chính - được phép suy luận hợp lý từ ý nghĩa tổng quan. (4) Lời khuyên hành động trong tháng. (5) Câu hỏi thường gặp (3 câu, h3). (6) Dẫn link tới "urlChiTiet".
Giọng huyền bí nhưng gần gũi. HTML sạch (h2 h3 p ul li strong, KHÔNG Markdown). Kết bài nhắc ngắn: mang tính chiêm nghiệm. Độ dài 1000-1500 từ. Chỉ trả về HTML thuần bắt đầu bằng h2.`,
    buildUser: (data) => `Viết bài có tiêu đề "Lá bài Tarot của tháng ${data.mm}/${data.yyyy}: ${data.tenLa}" dựa đúng theo dữ liệu sau:\n\n${JSON.stringify(data)}`,
    hub: 'tarot',
    titlePrefix: `Lá bài Tarot của tháng`, slugPrefix: `Lá Bài Tarot Của Tháng`
  }
};

export default async function handler(req, res) {
  const authHeader = req.headers.authorization;
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ message: 'Không có quyền chạy cron này' });
  }

  const today = getVietnamNow();
  let mm = today.getMonth() + 2;
  let yyyy = today.getFullYear();
  if (mm > 12) { mm = 1; yyyy += 1; }

  const dataBuilders = {
    tuVi: buildTuViThangData(mm, yyyy),
    lich: buildLichThangData(mm, yyyy),
    tarot: buildLaBaiThangData(mm, yyyy)
  };

  const results = [];

  for (const key of ['tuVi', 'lich', 'tarot']) {
    try {
      const data = dataBuilders[key];
      const prompt = PROMPTS[key];
      const htmlContent = await callClaude(`${prompt.system}\n\n${QUY_TAC_VIET}`, prompt.buildUser(data));

      const hau = key === 'tarot' ? `${mm}/${yyyy}: ${data.tenLa}` : `${mm}/${yyyy}`;
      // Tiêu đề viết như người; slug vẫn dựng từ cách đặt tên cũ để không bị trùng bài đã đăng.
      const title = `${prompt.titlePrefix} ${hau}`;
      const slug = slugify(`${prompt.slugPrefix} ${hau}`.replace(/[:?]/g, ''));

      const doc = {
        title,
        excerpt: htmlContent.replace(/<[^>]+>/g, '').slice(0, 155),
        htmlContent,
        hub: prompt.hub,
        seoTitle: title.length > 60 ? title.slice(0, 57).replace(/\s+\S*$/, '') + '...' : title,
        seoDescription: htmlContent.replace(/<[^>]+>/g, '').slice(0, 155),
        publishedAt: new Date().toISOString()
      };

      await publishContentFile('articles', slug, doc, `Bài tự động: ${title}`);
      results.push({ key, slug, ok: true });

    } catch (err) {
      results.push({ key, ok: false, error: err.message });
    }
  }

  return res.status(200).json({ mm, yyyy, articles: results });
}

/**
 * Quy tắc viết như người (bản đầy đủ ở docs/QUY-TAC-VIET-NHU-NGUOI.md).
 * Đoạn này được gắn vào mọi prompt viết bài tự động. Bài vi phạm sẽ bị agent SEO trả lại.
 */
export const QUY_TAC_VIET = `QUY TẮC VIẾT NHƯ NGƯỜI (bắt buộc):
- Mỗi câu có đủ chủ ngữ và vị ngữ, nói một ý. Câu quá 30 từ thì tách làm hai. Không viết câu cụt chỉ có cụm danh từ (không viết "Thủ tục nhanh gọn. Chi phí hợp lý.").
- Không nhồi nhiều ý bằng dấu gạch ngang, dấu chấm phẩy hay chuỗi dấu phẩy.
- Mỗi đoạn 2 đến 4 câu, một ý. Câu sau nối tiếp câu trước. Trước bảng hoặc danh sách luôn có một câu dẫn nói nó để làm gì. Gạch đầu dòng phải là câu hoặc mục có nghĩa.
- Mở bài trả lời ngay câu hỏi chính trong 2 đến 3 câu đầu, không mở bằng câu chung chung.
- Tiêu đề (title, H1, H2) đọc lên như câu người thật nói hoặc hỏi, tối đa 60 ký tự, tối đa một dấu hai chấm, không ghép cụm bằng ":", "|", "–", "&". H2 viết như câu người đọc hay hỏi ("Mất bao lâu thì có kết quả?"), không viết kiểu nhãn. Không viết hoa chữ cái đầu mọi từ.
- Không dùng các từ và cụm: "hãy cùng tìm hiểu", "trong bối cảnh", "không chỉ… mà còn", "đóng vai trò quan trọng", "giải pháp tối ưu", "hành trình", "đồng hành cùng bạn", "an tâm tuyệt đối", "nhanh chóng – tiện lợi – uy tín", "tóm lại", "có thể nói", "điều này cho thấy", "bài viết dưới đây sẽ", "một cách hiệu quả", "đa dạng", "toàn diện", "vượt trội". Thay bằng câu nói thẳng việc cụ thể: ai làm gì, mất bao lâu, tốn bao nhiêu, cần giấy tờ gì.
- Giọng như nhân viên tư vấn đang giải thích cho khách, ngắn gọn và lịch sự. Xưng hô thống nhất cả bài. Ưu tiên số liệu và ví dụ thật thay cho tính từ khen.`;

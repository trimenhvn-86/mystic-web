/** Định nghĩa sản phẩm báo cáo: chương, dữ kiện từng chương, số từ mục tiêu. Giá và hoa hồng lấy từ cấu hình Admin (mặc định ở lib/plans.js). */
import { REPORT_SKUS } from '../plans';
import { getProductConfig, allProductConfig } from './store';

const ids = (...a) => a;
const NUM = [
  { id: 'tong-quan', title: 'Tổng quan các chỉ số', ids: ids('NUM_LP', 'NUM_DE', 'NUM_SO', 'NUM_PE', 'NUM_MA'), words: 320 },
  { id: 'chu-dao', title: 'Số chủ đạo: con đường của bạn', ids: ids('NUM_LP'), words: 420 },
  { id: 'su-menh', title: 'Số sứ mệnh: điều bạn hướng tới', ids: ids('NUM_DE'), words: 320 },
  { id: 'linh-hon', title: 'Số linh hồn: điều bạn thật sự muốn', ids: ids('NUM_SO'), words: 320 },
  { id: 'nhan-cach', title: 'Số nhân cách: hình ảnh bạn thể hiện', ids: ids('NUM_PE'), words: 320 },
  { id: 'truong-thanh', title: 'Số trưởng thành: giai đoạn về sau', ids: ids('NUM_MA'), words: 280 },
  { id: 'bieu-do', title: 'Biểu đồ ngày sinh và các số còn thiếu', ids: ids('NUM_MISS'), words: 280 },
  { id: 'dinh-cao', title: 'Bốn đỉnh cao cuộc đời', ids: ids('NUM_PIN1', 'NUM_PIN2', 'NUM_PIN3', 'NUM_PIN4'), words: 420 },
  { id: 'thu-thach', title: 'Bốn thử thách cần vượt qua', ids: ids('NUM_CH1', 'NUM_CH2', 'NUM_CH3', 'NUM_CH4'), words: 380 },
  { id: 'nam-ca-nhan', title: 'Năm cá nhân và 12 tháng tới', group: ['year', 'month'], words: 480 },
  { id: 'no-nghiep', title: 'Số nợ nghiệp', group: ['karmic'], words: 240, optional: true },
  { id: 'tong-ket', title: 'Tổng kết và câu hỏi tự phản tư', ids: ids('NUM_LP', 'NUM_DE', 'NUM_SO', 'NUM_PE', 'NUM_MA', 'NUM_PY'), words: 320, reflection: true }
];
const P = (...n) => n.map((x) => `TV_P_${x}`);
const TV = [
  { id: 'la-so', title: 'Hồ sơ và lá số', ids: ids('TV_CUC', 'TV_CAN', 'TV_THAN', 'TV_HOA'), words: 320 },
  { id: 'menh-than', title: 'Cung Mệnh và cung Thân', ids: ['TV_P_Mệnh', 'TV_THAN', 'TV_P_Thiên Di'], words: 450 },
  { id: 'tinh-cach', title: 'Tính cách và nội tâm', ids: P('Mệnh', 'Phúc Đức', 'Thiên Di'), words: 480 },
  { id: 'cong-viec-tai-loc', title: 'Công việc và tài lộc', ids: P('Quan Lộc', 'Tài Bạch', 'Điền Trạch'), words: 520 },
  { id: 'quan-he', title: 'Các mối quan hệ', ids: P('Phu Thê', 'Tử Nữ', 'Huynh Đệ', 'Nô Bộc', 'Phụ Mẫu'), words: 560 },
  { id: 'nep-song', title: 'Nếp sinh hoạt gợi ý', ids: P('Tật Ách'), words: 240 },
  { id: 'dai-van', title: 'Các đại vận', group: ['decade'], extra: ['TV_NOW'], words: 520 },
  { id: 'nam-hien-tai', title: 'Năm hiện tại', ids: ids('TV_LN', 'TV_NOW'), words: 380 },
  { id: 'tong-ket', title: 'Tổng kết và câu hỏi tự phản tư', ids: ['TV_CUC', 'TV_P_Mệnh', 'TV_P_Quan Lộc', 'TV_P_Tài Bạch', 'TV_P_Phu Thê', 'TV_P_Phúc Đức'], words: 360, reflection: true }
];
const BT = [
  { id: 'tu-tru', title: 'Tứ trụ và tàng can', ids: ids('BT_TRU', 'BT_TANG'), words: 340 },
  { id: 'nhat-chu', title: 'Nhật chủ và thập thần', ids: ids('BT_NC', 'BT_TT'), words: 460 },
  { id: 'ngu-hanh', title: 'Cân bằng ngũ hành', ids: ids('BT_HANH'), words: 400 },
  { id: 'dung-than', title: 'Về dụng thần và hỷ thần', ids: ids('BT_HANH', 'BT_NC'), words: 220, note: 'Hệ thống chưa có quy tắc đã duyệt để xác định dụng thần, hỷ thần: chương này chỉ giải thích điều đó và nêu ngũ hành thiếu hoặc nhiều để tham khảo, KHÔNG được tự xác định dụng thần.' },
  { id: 'dai-van', title: 'Các đại vận', group: ['bt-decade'], words: 460 },
  { id: 'luu-nien', title: 'Lưu niên các năm gần đây', group: ['bt-year'], words: 300 },
  { id: 'tong-ket', title: 'Tổng kết và câu hỏi tự phản tư', ids: ids('BT_NC', 'BT_HANH', 'BT_TT'), words: 340, reflection: true }
];
const COMBO_SYNTH = { id: 'tong-hop', title: 'Tổng hợp Tử Vi và Bát Tự: điểm tương đồng và khác biệt', ids: ['TV_P_Mệnh', 'TV_CUC', 'BT_NC', 'BT_HANH', 'BT_TT', 'TV_P_Quan Lộc'], words: 520, reflection: true,
  note: 'Hai hệ thống độc lập. Nêu điểm tương đồng, điểm khác biệt, và nói rõ không ép hai hệ thống phải giống nhau. Nếu ngày sinh dân sự và ngày theo Bát Tự khác nhau do giờ Tý, giải thích ngắn gọn.' };
const pre = (list, k) => list.map((c) => ({ ...c, id: `${k}-${c.id}`, title: `${k === 'tv' ? 'Tử Vi' : 'Bát Tự'}: ${c.title}`, ids: c.ids, group: c.group }));

export const DEFS = {
  NUM_PRO: { chapters: NUM, needHour: false },
  TV_PRO: { chapters: TV, needHour: true },
  BT_PRO: { chapters: BT, needHour: false },
  COMBO_PRO: { chapters: [...pre(TV, 'tv'), ...pre(BT, 'bt'), COMBO_SYNTH], needHour: true }
};
export const PRODUCT_CODES = Object.keys(DEFS);

/** Chọn dữ kiện cho chương; chương không có dữ kiện (ví dụ không có số nợ nghiệp) bị bỏ qua. */
export function chapterFacts(ch, facts) {
  const by = new Map(facts.map((f) => [f.id, f]));
  let out = [];
  if (ch.ids) out = ch.ids.map((i) => by.get(i)).filter(Boolean);
  if (ch.group) out = out.concat(facts.filter((f) => ch.group.includes(f.group)));
  if (ch.extra) out = out.concat(ch.extra.map((i) => by.get(i)).filter(Boolean));
  const seen = new Set();
  return out.filter((f) => (seen.has(f.id) ? false : seen.add(f.id)));
}
export function planChapters(code, facts) {
  return DEFS[code].chapters.map((c) => ({ ...c, facts: chapterFacts(c, facts) })).filter((c) => c.facts.length);
}

/** Cấu hình sản phẩm hiện hành = mặc định trong mã + phần Admin chỉnh (không viết cứng giá). */
export async function getProducts() {
  const stored = await allProductConfig();
  return Object.values(REPORT_SKUS).map((d) => ({ code: d.id, name: d.name, price: d.price, promoPrice: null, commission: Math.round((d.commission / d.price) * 100) / 100, published: false, pages: d.pages, perks: d.perks, ...(stored[d.id] || {}) }));
}
export async function getProduct(code) { return (await getProducts()).find((p) => p.code === code); }
export { getProductConfig };

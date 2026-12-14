import { validateChapter } from '../lib/report/validator';
const input = { section_id: 'x', target_words: 60, need_reflection: false, facts: [{ fact_id: 'F1', value: 'Số chủ đạo: 7. Cung Mệnh có Tử Vi (Miếu)' }], rules: [{ rule_id: 'R1', text: 'Tử Vi: có khí chất lãnh đạo.' }] };
const base = 'Đây là đoạn văn thử nghiệm dùng để kiểm tra hệ thống chấm chương báo cáo. Nội dung nói về xu hướng chung và gợi ý nhỏ cho bạn trong cuộc sống hằng ngày, có thể thay đổi theo hoàn cảnh. Bạn nên dành thời gian suy ngẫm về điều mình thật sự cần.';
const ok = (t, extra = {}) => ({ section_id: 'x', paragraphs: [{ text: t, fact_ids: ['F1'], rule_ids: ['R1'], ...extra }], reflection_questions: [], limitations: '' });
const cases = [
  ['hợp lệ', ok(base), true],
  ['sai section_id', { ...ok(base), section_id: 'y' }, false],
  ['dẫn chiếu fact không có', ok(base, { fact_ids: ['F9'] }), false],
  ['dẫn chiếu rule không có', ok(base, { rule_ids: ['R9'] }), false],
  ['không dẫn chiếu gì', ok(base, { fact_ids: [], rule_ids: [] }), false],
  ['chắc chắn sẽ', ok(base + ' Bạn chắc chắn sẽ thành công.'), false],
  ['bệnh tật', ok(base + ' Bạn dễ mắc bệnh hiểm nghèo.'), false],
  ['tuổi thọ', ok(base + ' Tuổi thọ của bạn khá dài.'), false],
  ['tai họa', ok(base + ' Năm nay có đại họa.'), false],
  ['giải hạn', ok(base + ' Nên cúng sao giải hạn.'), false],
  ['đầu tư', ok(base + ' Bạn nên đầu tư cổ phiếu.'), false],
  ['nhắc AI', ok(base + ' Nội dung do AI viết.'), false],
  ['từ "ai" thông thường', ok(base + ' Không ai biết trước tương lai.'), true],
  ['sao không có trong dữ liệu', ok(base + ' Sao Thiên Cơ đang chiếu mệnh.'), false],
  ['con số không có', ok(base + ' Số 9 rất quan trọng.'), false],
  ['con số có', ok(base + ' Số 7 là con số của bạn.'), true],
  ['quá ngắn', ok('Ngắn quá nhưng đủ hai mươi ký tự rồi nhé bạn.'), false],
  ['JSON rỗng', null, false]
];
let fail = 0;
for (const [name, out, want] of cases) { const r = validateChapter(out, input); const pass = r.ok === want; if (!pass) fail++; console.log(`${pass ? 'ĐẠT' : 'SAI'}  ${name} -> ${r.ok ? 'chấp nhận' : 'từ chối'}${r.issues.length ? ' (' + r.issues[0] + ')' : ''}`); }
console.log(fail ? `CÓ ${fail} CA SAI` : 'Tất cả ca kiểm thử bộ kiểm tra đều đạt');

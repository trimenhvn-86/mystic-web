/**
 * AI Provider Interface. Report Engine chỉ gọi complete(), không biết nhà cung cấp nào đứng sau.
 * Thêm nhà cung cấp mới: viết một hàm trả { text, usage:{inTok,outTok}, model } rồi đăng ký vào PROVIDERS.
 * Chọn nhà cung cấp bằng biến môi trường REPORT_AI (claude | mock). Mặc định claude.
 */
async function claude({ system, user, maxTokens = 6000 }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { const e = new Error('Chưa cài ANTHROPIC_API_KEY.'); e.code = 'no_key'; throw e; }
  const url = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/messages';
  const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 50000);
  try {
    const call = (withTemp) => fetch(url, {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: maxTokens, ...(withTemp ? { temperature: 0.5 } : {}), system, messages: [{ role: 'user', content: user }] })
    });
    let r = await call(false);
    if (!r.ok) {
      let detail = '';
      try { const j = await r.json(); detail = (j.error && j.error.message) || ''; } catch (_) {}
      const e = new Error(`AI trả lỗi ${r.status}${detail ? ': ' + detail.slice(0, 200) : ''}`); e.code = 'upstream'; throw e;
    }
    const d = await r.json();
    const text = ((d.content || []).find((c) => c.type === 'text') || {}).text || '';
    return { text, stop: d.stop_reason || '', usage: { inTok: (d.usage && d.usage.input_tokens) || 0, outTok: (d.usage && d.usage.output_tokens) || 0 }, model };
  } finally { clearTimeout(timer); }
}

/** Nhà cung cấp giả để kiểm thử đường ống mà không tốn tiền. KHÔNG dùng cho khách thật. */
async function mock({ user }) {
  const m = user.match(/DU_LIEU_CHUONG:\n([\s\S]*?)\n\nYEU_CAU/);
  const input = JSON.parse(m[1]);
  const facts = input.facts || [], rules = input.rules || [];
  const words = (s) => s.split(/\s+/).length;
  const paras = [];
  const per = Math.max(1, Math.ceil(input.target_words / 90));
  for (let i = 0; i < per; i++) {
    const f = facts[i % Math.max(1, facts.length)], r = rules[i % Math.max(1, rules.length)];
    let t = `${f ? f.value : 'Chưa đủ dữ liệu cho phần này.'}. ${r ? r.text.split(/\s+/).slice(0, 30).join(' ') : ''} Đây là xu hướng để bạn tham khảo, có thể thay đổi theo hoàn cảnh và nỗ lực của bạn.`;
    while (words(t) < 70) t += ' Bạn có thể cân nhắc điều này như một gợi ý để hiểu mình hơn và chọn cách hành động phù hợp.';
    paras.push({ text: t, fact_ids: f ? [f.fact_id] : [], rule_ids: r ? [r.rule_id] : [] });
  }
  const out = { section_id: input.section_id, title: input.title, paragraphs: paras, reflection_questions: ['Điều nào ở phần này bạn thấy đúng với mình nhất?'], limitations: 'Nội dung chỉ mang tính tham khảo theo quan niệm truyền thống.' };
  const text = JSON.stringify(out);
  return { text, usage: { inTok: Math.ceil(user.length / 3), outTok: Math.ceil(text.length / 3) }, model: 'mock' };
}

const PROVIDERS = { claude, mock };
export const providerName = () => (PROVIDERS[process.env.REPORT_AI] ? process.env.REPORT_AI : 'claude');
export const complete = (args) => PROVIDERS[providerName()](args);

/** Quy đổi token sang đồng nếu đã cấu hình giá (đồng cho mỗi 1000 token). Chưa cấu hình thì trả 0 và báo chưa có giá. */
export function costVnd({ inTok, outTok }) {
  const pi = Number(process.env.REPORT_VND_PER_1K_IN || 0), po = Number(process.env.REPORT_VND_PER_1K_OUT || 0);
  return Math.round((inTok / 1000) * pi + (outTok / 1000) * po);
}
export const costConfigured = () => !!(Number(process.env.REPORT_VND_PER_1K_IN) && Number(process.env.REPORT_VND_PER_1K_OUT));

import { safe } from '../../lib/safe';
import { getAccess } from '../../lib/session';
import { consume, usage } from '../../lib/users';
import { hget, hset } from '../../lib/redis';
import { buildFacts, pickKhung, buildPrompt, hashFacts, parseSections, callClaude } from '../../lib/luanGiai';

export const config = { maxDuration: 60 };
const CACHE = 'tm:luangiai';

/**
 * Trí Mệnh luận giải cho một hồ sơ. Chỉ gói trả phí. Kết quả được lưu theo hồ sơ và dữ liệu, mở lại không tốn lượt.
 * Chỉ trừ lượt khi AI trả về bản hợp lệ.
 */
async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  res.setHeader('Cache-Control', 'no-store');
  const { user, paid } = await getAccess(req);
  if (!user) return res.status(401).json({ error: 'Bạn cần đăng nhập.' });
  if (!paid) return res.status(403).json({ error: 'Trí Mệnh luận giải dành cho gói trả phí.', code: 'upgrade' });

  const id = String((req.body || {}).id || '');
  const profile = (user.profiles || []).find((p) => p.id === id);
  if (!profile) return res.status(404).json({ error: 'Không thấy hồ sơ.' });

  let built;
  try { built = await buildFacts(profile); } catch (e) { return res.status(400).json({ error: 'Không tính được lá số từ ngày giờ này. Kiểm tra lại hồ sơ.' }); }
  const picks = pickKhung(built.facts, built.nhatChu);
  const hash = hashFacts(built.facts, picks);
  const cacheKey = `${profile.id}:${hash}`;

  const cached = await hget(CACHE, cacheKey);
  if (cached && cached.sections) return res.status(200).json({ sections: cached.sections, cached: true, at: cached.at, usage: usage(user) });

  const month = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 7);
  const before = { used: (user.used && user.used[month]) || 0, credits: user.credits || 0 };
  const ok = await consume(user, `ai:${profile.id}`);
  if (!ok) return res.status(402).json({ error: 'Bạn đã dùng hết lượt trong tháng này. Nâng cấp gói hoặc chờ sang tháng mới.', usage: usage(user) });

  let sections = null;
  try {
    for (let i = 0; i < 2 && !sections; i++) sections = parseSections(await callClaude(buildPrompt(built.facts, picks)));
  } catch (e) {
    await refund(user, profile.id, month, before);
    if (e.code === 'no_key') console.error('[luan-giai] Chưa cài ANTHROPIC_API_KEY');
    if (e.code === 'no_key') return res.status(503).json({ error: 'Trí Mệnh luận giải đang tạm ngưng. Lượt của bạn không bị trừ, bạn quay lại sau nhé.' });
    return res.status(502).json({ error: 'Không soạn được luận giải lúc này. Lượt của bạn không bị trừ, thử lại sau ít phút.' });
  }
  if (!sections) { await refund(user, profile.id, month, before); return res.status(502).json({ error: 'Bản luận giải chưa đạt yêu cầu. Lượt của bạn không bị trừ, thử lại sau ít phút.' }); }

  const at = new Date().toISOString();
  await hset(CACHE, cacheKey, { sections, at });
  return res.status(200).json({ sections, cached: false, at, usage: usage(user) });
}

/** Trả lại lượt đã trừ khi AI lỗi: đưa hạn mức tháng và lượt mua lẻ về đúng giá trị trước khi trừ, gỡ khóa chống trừ trùng. */
async function refund(user, profileId, month, before) {
  const { getUser, saveUser } = await import('../../lib/users');
  const u = await getUser(user.email);
  if (!u) return;
  const key = `ai:${profileId}`;
  if (u.rep && u.rep.month === month) u.rep.keys = u.rep.keys.filter((k) => k !== key);
  u.used = { ...(u.used || {}), [month]: before.used };
  u.credits = before.credits;
  await saveUser(u);
}

export default safe(handler);

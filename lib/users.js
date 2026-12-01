import crypto from 'crypto';
import { hget, hset, hgetall, redisConfigured } from './redis';
import { sign, verify } from './emailToken';
import { PLANS, AGENT } from './plans';

export const USERS = 'tm:users';
export const CODES = 'tm:codes';
const COOKIE = 'tm_user';
const DAY = 86400000;

export const normEmail = (e) => String(e || '').trim().toLowerCase();
export const validEmail = (e) => /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(e);

export function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(String(pw), salt, 32).toString('hex') };
}
export function checkPw(user, pw) {
  const { hash } = hashPassword(pw, user.salt);
  const a = Buffer.from(hash), b = Buffer.from(user.hash || '');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const getUser = (email) => (redisConfigured() ? hget(USERS, normEmail(email)) : null);
export const saveUser = (u) => hset(USERS, u.email, u);
export const allUsers = async () => Object.values(await hgetall(USERS));

export async function newCode() {
  for (let i = 0; i < 8; i++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6);
    if (!(await hget(CODES, code))) return code;
  }
  throw new Error('Không tạo được mã');
}

export function publicUser(u) {
  const { hash, salt, ...rest } = u;
  return rest;
}

/* ---------- phiên đăng nhập ---------- */
export function sessionCookie(email) {
  const exp = Date.now() + 30 * DAY;
  const val = `${Buffer.from(email).toString('base64url')}.${exp}.${sign(`user:${email}:${exp}`)}`;
  return `${COOKIE}=${val}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 86400}`;
}
export const clearSession = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

export async function currentUser(req) {
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)tm_user=([^;]+)/);
  if (!m) return null;
  const [e64, exp, sig] = m[1].split('.');
  const email = Buffer.from(e64 || '', 'base64url').toString('utf8');
  if (!email || Number(exp) < Date.now() || !verify(`user:${email}:${exp}`, sig)) return null;
  const u = await getUser(email);
  return u && !u.blocked ? u : null;
}
/** Dùng đầu API cần đăng nhập: trả user hoặc null (đã trả 401). */
export async function requireUser(req, res) {
  const u = await currentUser(req);
  if (!u) res.status(401).json({ error: 'Bạn cần đăng nhập.' });
  return u;
}

/* ---------- gói và hạn mức ---------- */
const ym = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 7);

/** Gói đang có hiệu lực (hết hạn thì về miễn phí). */
export function activePlan(u) {
  if (u.plan && u.plan !== 'free' && u.planExpires && new Date(u.planExpires).getTime() > Date.now()) return PLANS[u.plan] || PLANS.free;
  return PLANS.free;
}
export function agentTier(u) {
  const a = u.agent;
  if (!a || a.status === 'blocked') return null;
  if (a.tier === 'pro' && a.proExpires && new Date(a.proExpires).getTime() > Date.now()) return AGENT.pro;
  return AGENT.ctv;
}
/** Hạn mức cao nhất giữa gói người dùng và gói đại lý, cộng phần admin tặng thêm. */
export function limits(u) {
  const p = activePlan(u), t = agentTier(u);
  const b = u.bonus || {};
  return {
    profiles: Math.max(p.profiles, t ? t.profiles : 0) + (b.profiles || 0),
    pdf: Math.max(p.pdf, t ? t.pdf : 0) + (b.pdf || 0)
  };
}
export function usage(u) {
  const month = ym();
  const used = (u.used && u.used[month]) || 0;
  const lim = limits(u);
  return { month, used, limit: lim.pdf, credits: u.credits || 0, remaining: Math.max(0, lim.pdf - used) + (u.credits || 0), profiles: (u.profiles || []).length, profilesLimit: lim.profiles };
}
/**
 * Trừ 1 lượt: dùng hạn mức tháng trước, hết thì trừ vào lượt mua lẻ (gói 20 lá số).
 * key (vd. id hồ sơ): cùng khóa trong cùng tháng chỉ bị trừ một lần, nên tải lại báo cáo không mất thêm lượt.
 */
export async function consume(u, key) {
  const month = ym();
  const lim = limits(u);
  u.used = { [month]: (u.used && u.used[month]) || 0 };
  if (key) {
    const keys = u.rep && u.rep.month === month ? u.rep.keys : [];
    if (keys.includes(key)) return true;
    u.rep = { month, keys: keys.concat(key).slice(-300) };
  }
  if (u.used[month] < lim.pdf) u.used[month] += 1;
  else if ((u.credits || 0) > 0) u.credits -= 1;
  else { if (key && u.rep) u.rep.keys.pop(); return false; }
  await saveUser(u);
  return true;
}

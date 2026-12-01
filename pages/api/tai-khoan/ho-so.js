import { safe } from '../../../lib/safe';
import crypto from 'crypto';
import { requireUser, saveUser, limits } from '../../../lib/users';

async function handler(req, res) {
  const u = await requireUser(req, res);
  if (!u) return;
  u.profiles = u.profiles || [];
  if (req.method === 'GET') return res.status(200).json({ profiles: u.profiles, limit: limits(u).profiles });
  if (req.method === 'POST') {
    const b = req.body || {};
    const name = String(b.name || '').trim().slice(0, 60);
    const d = Number(b.dd), m = Number(b.mm), y = Number(b.yyyy);
    if (!name || !(d >= 1 && d <= 31) || !(m >= 1 && m <= 12) || !(y >= 1900 && y <= new Date().getFullYear())) return res.status(400).json({ error: 'Nhập tên và ngày sinh dương lịch cho đúng.' });
    const lim = limits(u).profiles;
    if (u.profiles.length >= lim) return res.status(403).json({ error: `Bạn đã dùng hết ${lim} hồ sơ của gói hiện tại. Nâng cấp gói để lưu thêm.`, code: 'quota' });
    u.profiles.push({ id: crypto.randomBytes(4).toString('hex'), name, dd: d, mm: m, yyyy: y, gender: b.gender === 'nu' ? 'nu' : 'nam', gio: b.gio === '' || b.gio === null || b.gio === undefined ? null : Math.min(11, Math.max(0, Number(b.gio) || 0)), note: String(b.note || '').slice(0, 120) });
    await saveUser(u);
    return res.status(200).json({ profiles: u.profiles });
  }
  if (req.method === 'DELETE') {
    u.profiles = u.profiles.filter((p) => p.id !== (req.query || {}).id);
    await saveUser(u);
    return res.status(200).json({ profiles: u.profiles });
  }
  return res.status(405).end();
}

export default safe(handler);

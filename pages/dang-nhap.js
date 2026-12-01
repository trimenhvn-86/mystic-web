import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AuthShell, { Field, safeNext } from '../components/AuthShell';

export default function DangNhap() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setErr(''); setMsg(''); setBusy(true);
    if (mode === 'forgot') {
      await fetch('/api/auth/quen-mat-khau', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      setMsg('Nếu email này có tài khoản, chúng tôi vừa gửi liên kết đặt lại mật khẩu. Xem cả thư rác.'); setBusy(false); return;
    }
    try {
      const r = await fetch('/api/auth/dang-nhap', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const d = await r.json();
      if (r.ok) { window.location.href = safeNext(router.query.next); return; }
      setErr(d.error || 'Không đăng nhập được.');
    } catch (e) { setErr('Không kết nối được máy chủ. Bạn thử lại sau.'); }
    setBusy(false);
  }
  return (
    <AuthShell title={mode === 'login' ? 'Đăng nhập' : 'Quên mật khẩu'}>
      <form onSubmit={submit} className="mystic-card p-6">
        <Field id="email" type="email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        {mode === 'login' && <Field id="password" type="password" label="Mật khẩu" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />}
        {err && <p role="alert" className="text-sm text-lich mb-3">{err}</p>}
        {msg && <p role="status" className="text-sm text-jade mb-3">{msg}</p>}
        <button disabled={busy} className="btn-gold px-5 py-3 w-full">{busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : 'Gửi liên kết đặt lại'}</button>
        <div className="flex justify-between text-sm text-moon mt-4">
          <button type="button" className="underline" onClick={() => { setMode(mode === 'login' ? 'forgot' : 'login'); setErr(''); setMsg(''); }}>{mode === 'login' ? 'Quên mật khẩu?' : 'Quay lại đăng nhập'}</button>
          <Link href="/dang-ky-tai-khoan" className="text-lich underline">Tạo tài khoản</Link>
        </div>
      </form>
    </AuthShell>
  );
}

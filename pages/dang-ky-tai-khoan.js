import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AuthShell, { Field, safeNext } from '../components/AuthShell';

export default function DangKy() {
  const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', password: '', ref: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const agent = router.query['dai-ly'] === '1';
  useEffect(() => { if (router.query.ref) setF((x) => ({ ...x, ref: String(router.query.ref) })); }, [router.query.ref]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await fetch('/api/auth/dang-ky', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, dai_ly: agent }) });
      const d = await r.json();
      if (r.ok) { window.location.href = safeNext(router.query.next); return; }
      setErr(d.error || 'Không đăng ký được.');
    } catch (e) { setErr('Không kết nối được máy chủ. Bạn thử lại sau.'); }
    setBusy(false);
  }
  return (
    <AuthShell title={agent ? 'Đăng ký cộng tác viên' : 'Tạo tài khoản'}>
      <form onSubmit={submit} className="mystic-card p-6">
        <Field id="name" label="Họ và tên" value={f.name} onChange={set('name')} required autoComplete="name" />
        <Field id="email" type="email" label="Email" value={f.email} onChange={set('email')} required autoComplete="email" />
        <Field id="password" type="password" label="Mật khẩu (ít nhất 8 ký tự)" value={f.password} onChange={set('password')} required minLength={8} autoComplete="new-password" />
        <Field id="ref" label="Mã giới thiệu (nếu có)" value={f.ref} onChange={set('ref')} autoComplete="off" />
        {err && <p role="alert" className="text-sm text-lich mb-3">{err}</p>}
        <button disabled={busy} className="btn-gold px-5 py-3 w-full">{busy ? 'Đang tạo…' : 'Tạo tài khoản'}</button>
        <p className="text-sm text-moon mt-4">Đã có tài khoản? <Link href={`/dang-nhap${router.query.next ? `?next=${encodeURIComponent(router.query.next)}` : ''}`} className="text-lich underline">Đăng nhập</Link></p>
      </form>
    </AuthShell>
  );
}

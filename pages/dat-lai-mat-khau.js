import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AuthShell, { Field } from '../components/AuthShell';

export default function DatLai() {
  const { query } = useRouter();
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  async function submit(e) {
    e.preventDefault(); setErr('');
    const r = await fetch('/api/auth/dat-lai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ e: query.e, x: query.x, s: query.s, password }) });
    const d = await r.json();
    if (r.ok) setDone(true); else setErr(d.error);
  }
  return (
    <AuthShell title="Đặt lại mật khẩu">
      {done ? <p className="text-moon">Đã đổi mật khẩu. <Link href="/dang-nhap" className="text-lich underline">Đăng nhập</Link></p> : (
        <form onSubmit={submit} className="mystic-card p-6">
          <Field id="pw" type="password" label="Mật khẩu mới (ít nhất 8 ký tự)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
          {err && <p role="alert" className="text-sm text-lich mb-3">{err}</p>}
          <button className="btn-gold px-5 py-3 w-full">Đổi mật khẩu</button>
        </form>
      )}
    </AuthShell>
  );
}

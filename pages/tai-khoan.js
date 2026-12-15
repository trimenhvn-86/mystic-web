import { useEffect, useState, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import Footer from '../components/Footer';
import useMe, { inputCls } from '../components/useMe';
import { fmtVnd } from '../lib/plans';
import { CHI_GIO } from '../lib/chiGio';

const fmtDate = (s) => (s ? new Date(s).toLocaleDateString('vi-VN') : '');

function Meter({ label, used, limit }) {
  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-1"><span className="text-parchment">{label}</span><span className="text-moon">{used}/{limit}</span></div>
      <div className="h-2 rounded bg-ink-line" role="progressbar" aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit} aria-label={label}>
        <div className={`h-2 rounded ${pct >= 100 ? 'bg-lich' : 'bg-jade'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Remind({ me, reload }) {
  const [on, setOn] = useState(me.user.remind !== false);
  async function toggle(e) {
    setOn(e.target.checked);
    await fetch('/api/tai-khoan/nhac-nho', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on: e.target.checked }) });
    reload();
  }
  if (me.plan.id === 'free') return null;
  return (
    <label className="mystic-card p-5 mt-5 flex items-start gap-3 text-sm cursor-pointer">
      <input type="checkbox" checked={on} onChange={toggle} className="mt-1" />
      <span><b className="text-parchment">Email nhắc ngày tốt hằng tháng</b><br /><span className="text-moon">Mỗi tháng một thư, nêu ngày hợp và ngày xung tuổi theo từng hồ sơ bạn đã lưu. Bạn tắt bất cứ lúc nào.</span></span>
    </label>
  );
}

function Overview({ me, reload }) {
  const u = me.usage, p = me.plan;
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <section className="mystic-card p-6">
        <h2 className="font-display font-bold text-parchment mb-1">Gói hiện tại: {p.name}</h2>
        <p className="text-sm text-moon mb-4">{p.id === 'free' ? 'Gói miễn phí không giới hạn thời gian.' : `Hết hạn ngày ${fmtDate(me.user.planExpires)}.`}</p>
        <Link href="/goi" className="btn-line px-4 py-2 inline-block text-sm">{p.id === 'free' ? 'Nâng cấp gói' : 'Gia hạn hoặc đổi gói'}</Link>
      </section>
      <section className="mystic-card p-6">
        <h2 className="font-display font-bold text-parchment mb-4">Hạn mức tháng {u.month.slice(5)}/{u.month.slice(0, 4)}</h2>
        <Meter label="Lượt xuất báo cáo" used={u.used} limit={u.limit} />
        <Meter label="Hồ sơ đã lưu" used={u.profiles} limit={u.profilesLimit} />
        {u.credits > 0 && <p className="text-sm text-moon">Còn {u.credits} lượt mua lẻ, dùng sau khi hết hạn mức tháng và không mất khi sang tháng.</p>}
        <p className="text-xs text-moon mt-2">Hạn mức lượt làm mới vào ngày 1 hằng tháng.</p>
      </section>
      <div className="md:col-span-2"><Remind me={me} reload={reload} /></div>
    </div>
  );
}

function Profiles({ me, reload }) {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ name: '', dd: '', mm: '', yyyy: '', gender: 'nam', gio: '' });
  const [err, setErr] = useState('');
  const load = useCallback(async () => { const r = await fetch('/api/tai-khoan/ho-so'); if (r.ok) setList((await r.json()).profiles); }, []);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function add(e) {
    e.preventDefault(); setErr('');
    const r = await fetch('/api/tai-khoan/ho-so', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    const d = await r.json();
    if (r.ok) { setList(d.profiles); setF({ name: '', dd: '', mm: '', yyyy: '', gender: 'nam', gio: '' }); reload(); } else setErr(d.error);
  }
  async function del(id) { const r = await fetch(`/api/tai-khoan/ho-so?id=${id}`, { method: 'DELETE' }); if (r.ok) { setList((await r.json()).profiles); reload(); } }
  const full = list.length >= me.usage.profilesLimit;
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <section className="mystic-card p-6">
        <h2 className="font-display font-bold text-parchment mb-3">Hồ sơ ({list.length}/{me.usage.profilesLimit})</h2>
        {list.length === 0 && <p className="text-sm text-moon">Chưa có hồ sơ. Thêm người đầu tiên ở bên cạnh.</p>}
        <ul className="divide-y divide-ink-line">
          {list.map((p) => (
            <li key={p.id} className="py-2 flex items-center justify-between gap-2 text-sm">
              <span><b className="text-parchment">{p.name}</b> <span className="text-moon">{String(p.dd).padStart(2, '0')}/{String(p.mm).padStart(2, '0')}/{p.yyyy}, {p.gender === 'nu' ? 'nữ' : 'nam'}{p.gio !== null && p.gio !== undefined ? `, giờ ${CHI_GIO[p.gio].split(' ')[0]}` : ''}</span></span>
              <span className="flex gap-3 whitespace-nowrap">
                <Link href={`/bao-cao?id=${p.id}`} className="text-lich underline">Báo cáo</Link>
                <Link href="/chon-ngay-theo-tuoi" className="text-lich underline">Chọn ngày</Link>
                <Link href="/than-so-pro" className="text-lich underline">Thần số Pro</Link>
                <Link href={`/than-so-hoc?dd=${p.dd}&mm=${p.mm}&yyyy=${p.yyyy}&hoTen=${encodeURIComponent(p.name)}`} className="text-lich underline">Xem</Link>
                <button onClick={() => del(p.id)} className="text-moon underline" aria-label={`Xóa hồ sơ ${p.name}`}>Xóa</button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <form onSubmit={add} className="mystic-card p-6">
        <h2 className="font-display font-bold text-parchment mb-3">Thêm hồ sơ</h2>
        <label className="block text-sm mb-1 text-parchment" htmlFor="pn">Tên</label>
        <input id="pn" className={`${inputCls} mb-3`} value={f.name} onChange={set('name')} required />
        <fieldset className="mb-3"><legend className="text-sm mb-1 text-parchment">Ngày sinh dương lịch</legend>
          <div className="grid grid-cols-3 gap-2">
            <input aria-label="Ngày" inputMode="numeric" placeholder="Ngày" className={inputCls} value={f.dd} onChange={set('dd')} required />
            <input aria-label="Tháng" inputMode="numeric" placeholder="Tháng" className={inputCls} value={f.mm} onChange={set('mm')} required />
            <input aria-label="Năm" inputMode="numeric" placeholder="Năm" className={inputCls} value={f.yyyy} onChange={set('yyyy')} required />
          </div></fieldset>
        <label className="block text-sm mb-1 text-parchment" htmlFor="ph">Giờ sinh (nếu biết, để lập lá số tử vi và trụ giờ)</label>
        <select id="ph" className={`${inputCls} mb-3`} value={f.gio} onChange={set('gio')}><option value="">Không rõ</option>{CHI_GIO.map((g, i) => <option key={g} value={i}>{g}</option>)}</select>
        <label className="block text-sm mb-1 text-parchment" htmlFor="pg">Giới tính</label>
        <select id="pg" className={`${inputCls} mb-4`} value={f.gender} onChange={set('gender')}><option value="nam">Nam</option><option value="nu">Nữ</option></select>
        {err && <p role="alert" className="text-sm text-lich mb-3">{err} {full && <Link href="/goi" className="underline">Xem các gói</Link>}</p>}
        <button className="btn-gold px-5 py-2.5 w-full">Lưu hồ sơ</button>
      </form>
    </div>
  );
}

function Orders() {
  const [data, setData] = useState(null);
  useEffect(() => { fetch('/api/don-hang').then((r) => r.json()).then(setData); }, []);
  if (!data) return <p className="text-moon">Đang tải…</p>;
  const label = { pending: 'Chờ thanh toán', paid: 'Đã thanh toán', cancelled: 'Đã hủy' };
  return (
    <section className="mystic-card p-6 overflow-x-auto">
      <h2 className="font-display font-bold text-parchment mb-3">Đơn hàng</h2>
      {data.orders.length === 0 ? <p className="text-sm text-moon">Chưa có đơn nào. <Link href="/goi" className="text-lich underline">Xem các gói</Link></p> : (
        <table className="w-full text-sm"><thead><tr className="text-left border-b border-ink-line text-parchment"><th className="py-2 pr-3">Mã</th><th className="pr-3">Gói</th><th className="pr-3">Số tiền</th><th>Tình trạng</th></tr></thead>
          <tbody>{data.orders.map((o) => (
            <tr key={o.id} className="border-b border-ink-line text-moon"><td className="py-2 pr-3 font-mono">{o.id}</td><td className="pr-3">{o.name}</td><td className="pr-3">{fmtVnd(o.amount)}</td><td>{label[o.status]}{o.status === 'pending' && data.bank.account ? ` (ghi nội dung ${o.id})` : ''}{o.reportUrl ? <> · <a href={o.reportUrl} className="text-lich underline">Xem báo cáo</a></> : null}</td></tr>
          ))}</tbody></table>
      )}
    </section>
  );
}

function Brand({ me }) {
  const b = (me.user.agent && me.user.agent.brand) || {};
  const [f, setF] = useState({ name: b.name || '', phone: b.phone || '', email: b.email || '' });
  const [msg, setMsg] = useState('');
  const pro = me.agentTier === 'pro';
  async function save(e) {
    e.preventDefault();
    const r = await fetch('/api/dai-ly/thuong-hieu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    setMsg(r.ok ? 'Đã lưu.' : 'Không lưu được.');
  }
  return (
    <form onSubmit={save} className="mystic-card p-6">
      <h2 className="font-display font-bold text-parchment mb-1">Thông tin in trên báo cáo</h2>
      <p className="text-sm text-moon mb-3">{pro ? 'Tên và liên hệ này sẽ in ở đầu và cuối mọi báo cáo bạn xuất.' : 'Chỉ đại lý Pro mới in được tên và liên hệ của riêng mình. Bạn vẫn có thể lưu sẵn ở đây.'}</p>
      <div className="grid sm:grid-cols-3 gap-3 mb-3">
        <input aria-label="Tên hiển thị" placeholder="Tên hiển thị" className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input aria-label="Số điện thoại" placeholder="Số điện thoại" className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        <input aria-label="Email" placeholder="Email liên hệ" className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      </div>
      <button className="btn-line px-4 py-2 text-sm">Lưu</button> {msg && <span role="status" className="text-sm text-moon ml-2">{msg}</span>}
    </form>
  );
}

function Agent({ me }) {
  const [d, setD] = useState(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { fetch('/api/dai-ly/tong-quan').then((r) => r.json()).then(setD); }, []);
  if (!d) return <p className="text-moon">Đang tải…</p>;
  if (d.error) return <p className="text-moon">{d.error}</p>;
  const link = `https://trimenh.com/goi?ref=${d.code}`;
  return (
    <div className="space-y-5">
      <section className="mystic-card p-6">
        <h2 className="font-display font-bold text-parchment mb-1">Liên kết giới thiệu của bạn</h2>
        <p className="text-sm text-moon mb-3">Hạng: <b className="text-parchment">{d.tier === 'pro' ? 'Đại lý Pro' : 'Cộng tác viên'}</b>{d.proExpires ? `, hết hạn ${fmtDate(d.proExpires)}` : ''}. Số đơn đã thanh toán: {d.paidCount}. Mã của bạn: <b className="font-mono text-parchment">{d.code}</b></p>
        <div className="flex gap-2">
          <input readOnly aria-label="Liên kết giới thiệu" className={`${inputCls} font-mono text-sm`} value={link} onFocus={(e) => e.target.select()} />
          <button className="btn-line px-4 whitespace-nowrap" onClick={() => { navigator.clipboard && navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? 'Đã chép' : 'Chép'}</button>
        </div>
        {d.tier !== 'pro' && <p className="text-sm text-moon mt-3"><Link href="/dai-ly" className="text-lich underline">Nâng lên Đại lý Pro</Link> để có hạn mức lớn hơn và hoa hồng lên 40% sau 20 đơn.</p>}
      </section>
      <Brand me={me} />
      <section className="grid sm:grid-cols-4 gap-3">
        {[['Khách đăng ký', d.signups], ['Tổng hoa hồng', fmtVnd(d.totalCommission)], ['Chờ qua hạn hoàn tiền', fmtVnd(d.waiting)], ['Có thể nhận', fmtVnd(d.payable)]].map(([k, v]) => (
          <div key={k} className="mystic-card p-4"><p className="text-xs text-moon">{k}</p><p className="text-xl font-bold text-parchment mt-1">{v}</p></div>
        ))}
      </section>
      <p className="text-xs text-moon">Chi vào ngày 10 hằng tháng khi “Có thể nhận” từ {fmtVnd(d.minPayout)}. Đã chi: {fmtVnd(d.paidOut)}.</p>
      <section className="mystic-card p-6 overflow-x-auto">
        <h2 className="font-display font-bold text-parchment mb-3">Đơn gần đây</h2>
        {d.recent.length === 0 ? <p className="text-sm text-moon">Chưa có đơn nào từ khách của bạn.</p> : (
          <table className="w-full text-sm"><thead><tr className="text-left border-b border-ink-line text-parchment"><th className="py-2 pr-3">Ngày</th><th className="pr-3">Khách</th><th className="pr-3">Gói</th><th className="pr-3">Hoa hồng</th><th>Tình trạng</th></tr></thead>
            <tbody>{d.recent.map((o) => <tr key={o.id} className="border-b border-ink-line text-moon"><td className="py-2 pr-3">{fmtDate(o.paidAt)}</td><td className="pr-3">{o.customer}</td><td className="pr-3">{o.name}</td><td className="pr-3">{fmtVnd(o.commission)} ({Math.round(o.rate * 100)}%)</td><td>{o.commissionPaid ? 'Đã chi' : 'Chưa chi'}</td></tr>)}</tbody></table>
        )}
      </section>
    </div>
  );
}

export default function TaiKhoan() {
  const [me, reload] = useMe();
  const router = useRouter();
  const tab = router.query.tab || 'tong-quan';
  useEffect(() => { if (me && !me.user) router.replace('/dang-nhap?next=/tai-khoan'); }, [me, router]);

  async function logout() { await fetch('/api/auth/dang-nhap', { method: 'DELETE' }); window.location.href = '/'; }
  if (!me || !me.user) return <><Head><meta name="robots" content="noindex" /></Head><Header /><main className="max-w-5xl mx-auto px-5 py-16 text-moon">Đang tải…</main></>;

  const tabs = [['tong-quan', 'Tổng quan'], ['ho-so', 'Hồ sơ'], ['don-hang', 'Đơn hàng'], ...(me.user.agent ? [['dai-ly', 'Đại lý']] : [])];
  return (
    <>
      <Head><title>Tài khoản — TriMenh</title><meta name="robots" content="noindex,nofollow" /></Head>
      <Header />
      <main className="max-w-5xl mx-auto px-5 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div><h1 className="font-display font-bold text-parchment">Tài khoản</h1><p className="text-sm text-moon">{me.user.name} · {me.user.email}</p></div>
          <button onClick={logout} className="btn-line px-4 py-2 text-sm">Đăng xuất</button>
        </div>
        <div className="flex gap-2 flex-wrap mb-6" role="tablist">
          {tabs.map(([id, label]) => (
            <Link key={id} href={`/tai-khoan?tab=${id}`} shallow role="tab" aria-selected={tab === id} className={`${tab === id ? 'btn-gold' : 'btn-line'} px-4 py-2 text-sm`}>{label}</Link>
          ))}
        </div>
        {tab === 'tong-quan' && <Overview me={me} reload={reload} />}
        {tab === 'ho-so' && <Profiles me={me} reload={reload} />}
        {tab === 'don-hang' && <Orders />}
        {tab === 'dai-ly' && me.user.agent && <Agent me={me} />}
      </main>
      <Footer />
    </>
  );
}

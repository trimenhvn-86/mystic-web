import Head from 'next/head';
import { useEffect, useState, useCallback } from 'react';

const box = 'bg-white border border-[#D3CFC0] rounded-md';
const input = 'w-full border border-[#D3CFC0] rounded-md px-3 py-2 bg-white text-[#1B1B24]';
const btn = 'bg-[#C42B1C] text-white font-semibold rounded-md px-4 py-2 disabled:opacity-50';
const btn2 = 'border border-[#1B1B24] text-[#1B1B24] font-semibold rounded-md px-4 py-2 disabled:opacity-50';

const vnd = (n) => `${Number(n || 0).toLocaleString('vi-VN')}đ`;

function UsersTab() {
  const [d, setD] = useState(null);
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => { const r = await fetch('/api/admin/nguoi-dung'); if (r.ok) setD(await r.json()); }, []);
  useEffect(() => { load(); }, [load]);
  async function save(patch) {
    const r = await fetch('/api/admin/nguoi-dung', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: edit.email, ...patch }) });
    const j = await r.json(); setMsg(r.ok ? 'Đã lưu.' : j.error); if (r.ok) { setEdit(null); load(); }
  }
  if (!d) return <p>Đang tải…</p>;
  const list = d.users.filter((u) => !q || `${u.email} ${u.name}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className={`${box} p-5`}>
      <input placeholder="Tìm theo email hoặc tên" value={q} onChange={(e) => setQ(e.target.value)} className={`${input} mb-3`} aria-label="Tìm người dùng" />
      {msg && <p role="status" className="text-sm font-medium mb-2">{msg}</p>}
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="text-left border-b border-[#D3CFC0]"><th className="py-2 pr-3">Người dùng</th><th className="pr-3">Gói</th><th className="pr-3">Hạn</th><th className="pr-3">Lượt tháng</th><th className="pr-3">Hồ sơ</th><th className="pr-3">Đại lý</th><th /></tr></thead>
        <tbody>{list.map((u) => (
          <tr key={u.email} className="border-b border-[#EDEBE2]">
            <td className="py-2 pr-3 break-all">{u.name}<br /><span className="text-[#55555F]">{u.email}</span>{u.blocked ? ' (khóa)' : ''}</td>
            <td className="pr-3">{u.plan}</td><td className="pr-3">{u.planExpires ? u.planExpires.slice(0, 10) : '-'}</td>
            <td className="pr-3">{u.usage.used}/{u.usage.limit}{u.usage.credits ? ` +${u.usage.credits}` : ''}</td><td className="pr-3">{u.profiles}/{u.usage.profilesLimit}</td>
            <td className="pr-3">{u.agent ? `${u.agent.tier} ${u.agent.code}` : '-'}</td>
            <td><button className={btn2} onClick={() => { setMsg(''); setEdit({ ...u, newPlan: u.plan, exp: (u.planExpires || '').slice(0, 10), bp: (u.bonus || {}).profiles || 0, bf: (u.bonus || {}).pdf || 0, cr: u.credits || 0 }); }}>Sửa</button></td>
          </tr>))}</tbody></table></div>
      {edit && (
        <div className="mt-5 border-t border-[#D3CFC0] pt-4 space-y-3" role="group" aria-label={`Sửa ${edit.email}`}>
          <h2 className="font-bold">{edit.email}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="text-sm">Gói<select className={input} value={edit.newPlan} onChange={(e) => setEdit({ ...edit, newPlan: e.target.value })}>{d.plans.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label className="text-sm">Hết hạn (yyyy-mm-dd, để trống = 1 năm từ hôm nay)<input className={input} value={edit.exp} onChange={(e) => setEdit({ ...edit, exp: e.target.value })} /></label>
            <label className="text-sm">Tặng thêm hồ sơ<input type="number" className={input} value={edit.bp} onChange={(e) => setEdit({ ...edit, bp: e.target.value })} /></label>
            <label className="text-sm">Tặng thêm lượt mỗi tháng<input type="number" className={input} value={edit.bf} onChange={(e) => setEdit({ ...edit, bf: e.target.value })} /></label>
            <label className="text-sm">Lượt mua lẻ còn lại<input type="number" className={input} value={edit.cr} onChange={(e) => setEdit({ ...edit, cr: e.target.value })} /></label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={btn} onClick={() => save({ plan: edit.newPlan, planExpires: edit.exp, bonusProfiles: edit.bp, bonusPdf: edit.bf, credits: edit.cr })}>Lưu gói và hạn mức</button>
            <button className={btn2} onClick={() => save({ resetUsage: true })}>Đặt lại lượt tháng này</button>
            <button className={btn2} onClick={() => save({ blocked: !edit.blocked })}>{edit.blocked ? 'Mở khóa' : 'Khóa tài khoản'}</button>
            {edit.agent && <button className={btn2} onClick={() => save({ agentStatus: edit.agent.status === 'blocked' ? 'active' : 'blocked' })}>{edit.agent.status === 'blocked' ? 'Mở lại đại lý' : 'Khóa đại lý'}</button>}
            <button className={btn2} onClick={() => setEdit(null)}>Đóng</button>
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersTab() {
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => { const r = await fetch('/api/admin/don-hang'); if (r.ok) setList((await r.json()).orders); }, []);
  useEffect(() => { load(); }, [load]);
  async function act(id, action) {
    if (action === 'paid' && !window.confirm(`Xác nhận đơn ${id} đã nhận tiền? Gói sẽ được bật ngay.`)) return;
    const r = await fetch('/api/admin/don-hang', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }) });
    const j = await r.json(); setMsg(r.ok ? 'Đã cập nhật.' : j.error); load();
  }
  if (!list) return <p>Đang tải…</p>;
  const label = { pending: 'Chờ tiền', paid: 'Đã thanh toán', cancelled: 'Đã hủy' };
  return (
    <div className={`${box} p-5`}>
      {msg && <p role="status" className="text-sm font-medium mb-2">{msg}</p>}
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="text-left border-b border-[#D3CFC0]"><th className="py-2 pr-3">Mã</th><th className="pr-3">Người mua</th><th className="pr-3">Gói</th><th className="pr-3">Số tiền</th><th className="pr-3">Hoa hồng</th><th className="pr-3">Tình trạng</th><th /></tr></thead>
        <tbody>{list.map((o) => (
          <tr key={o.id} className="border-b border-[#EDEBE2]"><td className="py-2 pr-3 font-mono">{o.id}</td><td className="pr-3 break-all">{o.email}</td><td className="pr-3">{o.name}</td><td className="pr-3">{vnd(o.amount)}</td>
            <td className="pr-3">{o.commission ? `${vnd(o.commission)} cho ${o.agentEmail}` : '-'}</td><td className="pr-3">{label[o.status]}{o.paidBy ? ` (${o.paidBy})` : ''}</td>
            <td className="whitespace-nowrap">{o.status === 'pending' && <><button className={btn} onClick={() => act(o.id, 'paid')}>Đã nhận tiền</button> <button className={btn2} onClick={() => act(o.id, 'cancel')}>Hủy</button></>}</td></tr>))}</tbody></table></div>
      {list.length === 0 && <p className="text-sm">Chưa có đơn nào.</p>}
    </div>
  );
}

function CommissionTab() {
  const [d, setD] = useState(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => { const r = await fetch('/api/admin/hoa-hong'); if (r.ok) setD(await r.json()); }, []);
  useEffect(() => { load(); }, [load]);
  async function pay(a) {
    if (!window.confirm(`Đánh dấu đã chi ${vnd(a.payable)} cho ${a.email}? Bạn chuyển khoản trước rồi mới bấm.`)) return;
    const r = await fetch('/api/admin/hoa-hong', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: a.email }) });
    const j = await r.json(); setMsg(r.ok ? `Đã ghi nhận chi ${vnd(j.paid)}.` : j.error); load();
  }
  if (!d) return <p>Đang tải…</p>;
  return (
    <div className={`${box} p-5`}>
      <p className="text-sm mb-3">Chỉ chi các đơn đã qua 14 ngày hoàn tiền, tối thiểu {vnd(d.minPayout)}. Chi vào ngày 10 hằng tháng.</p>
      {msg && <p role="status" className="text-sm font-medium mb-2">{msg}</p>}
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="text-left border-b border-[#D3CFC0]"><th className="py-2 pr-3">Đại lý</th><th className="pr-3">Số đơn</th><th className="pr-3">Tổng</th><th className="pr-3">Chờ qua hạn hoàn tiền</th><th className="pr-3">Cần chi</th><th className="pr-3">Đã chi</th><th /></tr></thead>
        <tbody>{d.agents.map((a) => (
          <tr key={a.email} className="border-b border-[#EDEBE2]"><td className="py-2 pr-3 break-all">{a.email}</td><td className="pr-3">{a.orders}</td><td className="pr-3">{vnd(a.total)}</td><td className="pr-3">{vnd(a.waiting)}</td><td className="pr-3 font-bold">{vnd(a.payable)}</td><td className="pr-3">{vnd(a.paidOut)}</td>
            <td>{a.payable >= d.minPayout && <button className={btn} onClick={() => pay(a)}>Đã chi</button>}</td></tr>))}</tbody></table></div>
      {d.agents.length === 0 && <p className="text-sm">Chưa có hoa hồng nào.</p>}
    </div>
  );
}

function RemindTab() {
  const [d, setD] = useState(null);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async (email) => { const r = await fetch(`/api/admin/nhac-nho${email ? `?email=${encodeURIComponent(email)}` : ''}`); if (r.ok) setD(await r.json()); }, []);
  useEffect(() => { load(); }, [load]);
  async function post(body) {
    const r = await fetch('/api/admin/nhac-nho', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return [r.ok, await r.json()];
  }
  async function sendAll() {
    if (!window.confirm(`Gửi email nhắc ngày tốt tháng ${d.mm}/${d.yyyy} cho ${d.count} khách trả phí? Không thu hồi được.`)) return;
    setBusy(true); setMsg(''); let offset = 0; const totals = { sent: 0, failed: 0 };
    while (offset !== null) {
      const [ok, j] = await post({ mode: 'all', offset, totals });
      if (!ok) { setMsg(`Dừng: ${j.error}. Đã gửi ${totals.sent}. Kiểm tra SMTP2GO trước khi gửi lại.`); setBusy(false); return; }
      totals.sent += j.sent; totals.failed += j.failed; offset = j.next;
    }
    setMsg(`Xong. Gửi ${totals.sent}, lỗi ${totals.failed}.`); setBusy(false);
  }
  if (!d) return <p>Đang tải…</p>;
  return (
    <div className={`${box} p-5 space-y-4`}>
      <p className="text-sm">Khách đủ điều kiện (gói trả phí còn hạn, có hồ sơ, chưa tắt nhắc): <b>{d.count}</b>. Kỳ gửi: tháng {d.mm}/{d.yyyy}. Tự gửi ngày 26 hằng tháng khi AUTO_SEND_EMAIL bật.</p>
      <div className="flex gap-2"><input className={input} placeholder="Xem trước theo email người dùng" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Email người dùng" /><button className={btn2} onClick={() => load(q)}>Xem trước</button></div>
      {d.preview ? <div><p className="text-sm text-[#55555F]">Cho {d.preview.email}: <b>{d.preview.subject}</b></p><pre className="whitespace-pre-wrap text-sm bg-[#F7F6F1] border border-[#D3CFC0] rounded-md p-3 mt-2">{d.preview.body}</pre></div> : <p className="text-sm">Chưa có người dùng đủ điều kiện để xem trước.</p>}
      <div className="flex flex-wrap gap-2">
        {d.preview && <button disabled={busy} className={btn2} onClick={async () => { const [ok, j] = await post({ mode: 'test', email: d.preview.email }); setMsg(ok ? `Đã gửi thử tới ${d.preview.email}.` : j.error); }}>Gửi thử cho người này</button>}
        <button disabled={busy || !d.count} className={btn} onClick={sendAll}>Gửi cho tất cả</button>
      </div>
      {msg && <p role="status" className="text-sm font-medium">{msg}</p>}
    </div>
  );
}

export default function Admin() {
  const [st, setSt] = useState(null);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('send');
  const [subs, setSubs] = useState(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [testTo, setTestTo] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');

  const loadStatus = useCallback(async () => { setSt(await (await fetch('/api/admin/status')).json()); }, []);
  const loadSubs = useCallback(async () => { const r = await fetch('/api/admin/subscribers'); if (r.ok) setSubs(await r.json()); }, []);
  useEffect(() => { loadStatus(); }, [loadStatus]);
  useEffect(() => { if (st && st.loggedIn) loadSubs(); }, [st, loadSubs]);

  async function login(e) {
    e.preventDefault(); setErr('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    const d = await r.json();
    if (!r.ok) { setErr(d.error || 'Không đăng nhập được.'); return; }
    setPw(''); loadStatus();
  }
  async function logout() { await fetch('/api/admin/login', { method: 'DELETE' }); loadStatus(); }

  async function makeDraft(kieu) {
    setMsg('');
    const r = await fetch(`/api/admin/draft${kieu ? `?kieu=${kieu}` : ''}`);
    const d = await r.json();
    if (r.ok) { setSubject(d.subject); setBody(d.body); setMsg(`Đã tạo nháp ${kieu ? 'nửa sau' : 'cả'} tháng ${d.mm}/${d.yyyy}. Bạn đọc lại, sửa nếu muốn.`); }
  }
  async function sendTest() {
    setBusy(true); setMsg('');
    const r = await fetch('/api/admin/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'test', subject, body, testTo }) });
    const d = await r.json();
    setMsg(r.ok ? `Đã gửi thử tới ${testTo}. Kiểm tra cả thư rác.` : d.error); setBusy(false);
  }
  async function sendAll() {
    const n = subs && subs.counts ? subs.counts.active || 0 : 0;
    if (!n) { setMsg('Chưa có người đăng ký đã xác nhận.'); return; }
    if (!window.confirm(`Gửi email này cho ${n} người đã xác nhận? Không thu hồi được.`)) return;
    setBusy(true); setMsg(''); let offset = 0; const totals = { sent: 0, failed: 0 };
    try {
      while (offset !== null) {
        const r = await fetch('/api/admin/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'all', subject, body, offset, totals }) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Lỗi gửi');
        totals.sent += d.sent; totals.failed += d.failed.length; offset = d.next;
        setProgress(`Đã gửi ${totals.sent}/${d.total}${totals.failed ? `, lỗi ${totals.failed}` : ''}`);
      }
      setMsg(`Xong. Gửi thành công ${totals.sent}, lỗi ${totals.failed}.`); loadSubs();
    } catch (e) { setMsg(`Dừng giữa chừng: ${e.message}. Đã gửi ${totals.sent}. Đừng bấm gửi lại ngay, kiểm tra SMTP2GO trước để tránh gửi trùng.`); }
    setBusy(false);
  }

  if (!st) return <p className="p-6">Đang tải…</p>;
  return (
    <div className="min-h-screen bg-[#F7F6F1] text-[#1B1B24]">
      <Head><title>Quản trị — TriMenh</title><meta name="robots" content="noindex,nofollow" /></Head>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Quản trị TriMenh</h1>
          {st.loggedIn && <div className="flex gap-2"><a href="/admin/bao-cao" className={btn2}>Báo cáo chuyên sâu</a><button onClick={logout} className={btn2}>Đăng xuất</button></div>}
        </div>

        {!st.loggedIn && (
          <form onSubmit={login} className={`${box} p-5 max-w-sm`}>
            {!st.adminConfigured && <p className="text-sm text-[#A8231B] mb-3">Chưa đặt biến ADMIN_PASSWORD trên Vercel nên chưa đăng nhập được.</p>}
            <label className="block text-sm mb-1" htmlFor="pw">Mật khẩu quản trị</label>
            <input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} className={input} autoComplete="current-password" />
            {err && <p role="alert" className="text-sm text-[#A8231B] mt-2">{err}</p>}
            <button className={`${btn} mt-4 w-full`}>Đăng nhập</button>
          </form>
        )}

        {st.loggedIn && (
          <>
            <div className={`${box} p-4 mb-5 text-sm grid sm:grid-cols-3 gap-2`}>
              <p>Lưu danh sách (Redis): <b>{st.redis ? 'đã kết nối' : 'CHƯA kết nối'}</b></p>
              <p>Gửi mail (SMTP2GO): <b>{st.smtp ? 'đã có key' : 'CHƯA có key'}</b></p>
              <p>Người gửi: <b>{st.sender}</b></p>
              <p className="sm:col-span-3">Tự gửi ngày 25 (trước ngày 1) và ngày 13 (trước ngày 15): <b>{st.autoSend ? 'ĐANG BẬT' : 'đang tắt'}</b></p>
            </div>
            <div className="flex flex-wrap gap-2 mb-5">
              {[['send', 'Soạn và gửi'], ['users', 'Người dùng và gói'], ['orders', 'Đơn hàng'], ['comm', 'Hoa hồng'], ['remind', 'Nhắc ngày tốt'], ['subs', `Người đăng ký${subs && subs.counts ? ` (${subs.counts.active || 0})` : ''}`]].map(([id, label]) => (
                <button key={id} onClick={() => setTab(id)} className={tab === id ? btn : btn2}>{label}</button>
              ))}
            </div>

            {tab === 'send' && (
              <div className={`${box} p-5 space-y-4`}>
                <div className="flex flex-wrap gap-2 items-center">
                  <button onClick={() => makeDraft()} className={btn2}>Nháp: lịch tháng sau (gửi trước ngày 1)</button>
                  <button onClick={() => makeDraft('nua-thang')} className={btn2}>Nháp: nửa sau tháng (gửi trước ngày 15)</button>
                  <span className="text-sm text-[#55555F]">Lấy số liệu thật từ hệ thống lịch.</span>
                </div>
                <div>
                  <label className="block text-sm mb-1" htmlFor="sj">Tiêu đề</label>
                  <input id="sj" value={subject} onChange={(e) => setSubject(e.target.value)} className={input} />
                </div>
                <div>
                  <label className="block text-sm mb-1" htmlFor="bd">Nội dung</label>
                  <textarea id="bd" rows={16} value={body} onChange={(e) => setBody(e.target.value)} className={`${input} font-mono text-sm`} />
                  <p className="text-xs text-[#55555F] mt-1">Dòng trống tách đoạn. “## Tiêu đề” là tiêu đề nhỏ. “- ” đầu dòng là gạch đầu dòng. [chữ](https://link) là liên kết.</p>
                </div>
                <div className="flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[14rem]">
                    <label className="block text-sm mb-1" htmlFor="tt">Gửi thử tới email</label>
                    <input id="tt" type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} className={input} placeholder="email của bạn" />
                  </div>
                  <button disabled={busy || !subject || !body} onClick={sendTest} className={btn2}>Gửi thử</button>
                  <button disabled={busy || !subject || !body || !st.redis} onClick={sendAll} className={btn}>Gửi cho tất cả</button>
                </div>
                {progress && busy && <p className="text-sm">{progress}</p>}
                {msg && <p role="status" className="text-sm font-medium">{msg}</p>}
              </div>
            )}

            {tab === 'users' && <UsersTab />}
            {tab === 'orders' && <OrdersTab />}
            {tab === 'comm' && <CommissionTab />}
            {tab === 'remind' && <RemindTab />}

            {tab === 'subs' && (
              <div className={`${box} p-5`}>
                {!subs || !subs.configured ? <p>Chưa kết nối Upstash Redis nên chưa có danh sách.</p> : (
                  <>
                    <p className="text-sm mb-3">Đã xác nhận: <b>{subs.counts.active || 0}</b> · Chờ xác nhận: <b>{subs.counts.pending || 0}</b> · Đã hủy: <b>{subs.counts.unsubscribed || 0}</b></p>
                    <a href="/api/admin/subscribers?format=csv" className={`${btn2} inline-block mb-4`}>Tải file CSV</a>
                    <div className="overflow-x-auto"><table className="w-full text-sm">
                      <thead><tr className="text-left border-b border-[#D3CFC0]"><th className="py-2 pr-3">Email</th><th className="pr-3">Trạng thái</th><th>Ngày đăng ký</th></tr></thead>
                      <tbody>{subs.list.map((s) => (
                        <tr key={s.email} className="border-b border-[#EDEBE2]"><td className="py-2 pr-3 break-all">{s.email}</td><td className="pr-3">{{ active: 'Đã xác nhận', pending: 'Chờ xác nhận', unsubscribed: 'Đã hủy' }[s.status] || s.status}</td><td>{String(s.createdAt || '').slice(0, 10)}</td></tr>
                      ))}</tbody></table></div>
                    {subs.campaigns.length > 0 && (
                      <>
                        <h2 className="font-bold mt-6 mb-2">Các lần gửi gần đây</h2>
                        <ul className="text-sm space-y-1">{subs.campaigns.map((c, i) => <li key={i}>{String(c.at).slice(0, 16).replace('T', ' ')} UTC: {c.subject} (gửi {c.sent}, lỗi {c.failed}){c.auto ? ' [tự động]' : ''}</li>)}</ul>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

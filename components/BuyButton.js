import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { fmtVnd } from '../lib/plans';

const GIO = ['Tý (23h–1h)', 'Sửu (1h–3h)', 'Dần (3h–5h)', 'Mão (5h–7h)', 'Thìn (7h–9h)', 'Tỵ (9h–11h)', 'Ngọ (11h–13h)', 'Mùi (13h–15h)', 'Thân (15h–17h)', 'Dậu (17h–19h)', 'Tuất (19h–21h)', 'Hợi (21h–23h)'];
const NEED_HOUR = /^(TV|COMBO)_PRO$/;
const fld = 'w-full border border-ink-line rounded-md px-3 py-2 bg-white text-parchment';

/** Nút mua: chưa đăng nhập thì đưa đi đăng ký; đã đăng nhập thì tạo đơn và hiện thông tin chuyển khoản. */
export default function BuyButton({ item, me, label = 'Mua gói này', cls = 'btn-gold' }) {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [bank, setBank] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const isReport = /_PRO$/.test(item);
  const [ask, setAsk] = useState(false);
  const [f, setF] = useState({ name: '', gender: 'nam', dd: '', mm: '', yyyy: '', gio: '', ok: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  if (me === undefined) return <button className={`${cls} px-5 py-3 w-full opacity-60`} disabled>Đang tải…</button>;
  const testBuy = !!(me.user && me.reportTester && /_PRO$/.test(item));
  if (!me.salesOpen && !testBuy) return <button className="btn-line px-5 py-3 w-full opacity-70 cursor-not-allowed" disabled>Sắp mở bán</button>;
  if (!me.user) return <Link href={`/dang-ky-tai-khoan?next=${encodeURIComponent(router.asPath)}`} className={`${cls} px-5 py-3 w-full text-center inline-block`}>Đăng ký để mua</Link>;

  async function buy(e) {
    if (e && e.preventDefault) e.preventDefault();
    setBusy(true); setErr('');
    const body = isReport ? { item, profile: { name: f.name, gender: f.gender, dd: f.dd, mm: f.mm, yyyy: f.yyyy, hour: f.gio === '' ? '' : Number(f.gio) * 2 } } : { item };
    const r = await fetch('/api/don-hang', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json();
    if (!r.ok) setErr(d.error || 'Không tạo được đơn.'); else { setOrder(d.order); setBank(d.bank); }
    setBusy(false);
  }
  if (order) {
    return (
      <div className="mystic-card p-4 text-sm text-left" role="status">
        {order.test && <p className="text-xs font-semibold text-lich mb-1">ĐƠN THỬ: không cần chuyển khoản, nhờ admin xác nhận đã thanh toán.</p>}
        <p className="font-semibold text-parchment mb-2">Đơn {order.id}: {fmtVnd(order.amount)}</p>
        {bank && bank.account ? (
          <ul className="space-y-1 text-moon">
            <li>Ngân hàng: <b className="text-parchment">{bank.bank}</b></li>
            <li>Số tài khoản: <b className="text-parchment">{bank.account}</b></li>
            <li>Chủ tài khoản: <b className="text-parchment">{bank.owner}</b></li>
            <li>Nội dung chuyển khoản: <b className="text-lich">{order.id}</b> (bắt buộc ghi đúng)</li>
          </ul>
        ) : <p className="text-moon">Chúng tôi sẽ gửi thông tin chuyển khoản qua email của bạn.</p>}
        <p className="text-moon mt-2">{order.item && /_PRO$/.test(order.item) ? 'Sau khi thanh toán được xác nhận, chúng tôi lập báo cáo và gửi link qua email của bạn.' : 'Chuyển xong, gói được bật tự động trong vài phút.'} Xem tình trạng trong <Link href="/tai-khoan" className="text-lich underline">Tài khoản</Link>.</p>
      </div>
    );
  }
  if (isReport && ask) {
    return (
      <form onSubmit={buy} className="mystic-card p-4 text-sm text-left">
        <p className="font-semibold text-parchment mb-2">Thông tin để lập báo cáo</p>
        <label className="block mb-1 text-parchment" htmlFor="bc-name">Họ tên</label>
        <input id="bc-name" className={`${fld} mb-2`} value={f.name} onChange={set('name')} required maxLength={80} />
        <fieldset className="mb-2"><legend className="mb-1 text-parchment">Ngày sinh dương lịch</legend>
          <div className="grid grid-cols-3 gap-2">
            <input aria-label="Ngày" inputMode="numeric" placeholder="Ngày" className={fld} value={f.dd} onChange={set('dd')} required />
            <input aria-label="Tháng" inputMode="numeric" placeholder="Tháng" className={fld} value={f.mm} onChange={set('mm')} required />
            <input aria-label="Năm" inputMode="numeric" placeholder="Năm" className={fld} value={f.yyyy} onChange={set('yyyy')} required />
          </div>
        </fieldset>
        <label className="block mb-1 text-parchment" htmlFor="bc-gio">Giờ sinh{NEED_HOUR.test(item) ? ' (bắt buộc với báo cáo này)' : ' (nếu biết)'}</label>
        <select id="bc-gio" className={`${fld} mb-2`} value={f.gio} onChange={set('gio')} required={NEED_HOUR.test(item)}><option value="">{NEED_HOUR.test(item) ? 'Chọn giờ sinh' : 'Không rõ'}</option>{GIO.map((g, i) => <option key={g} value={i}>{g}</option>)}</select>
        <label className="block mb-1 text-parchment" htmlFor="bc-gt">Giới tính</label>
        <select id="bc-gt" className={`${fld} mb-3`} value={f.gender} onChange={set('gender')}><option value="nam">Nam</option><option value="nu">Nữ</option></select>
        <label className="flex gap-2 items-start text-moon mb-3"><input type="checkbox" checked={f.ok} onChange={set('ok')} required className="mt-1" /><span>Tôi đồng ý để Trí Mệnh dùng thông tin trên để lập báo cáo. Xem <Link href="/chinh-sach-bao-mat" className="text-lich underline">chính sách bảo mật</Link>.</span></label>
        <button type="submit" disabled={busy || !f.ok} className={`${cls} px-5 py-3 w-full`}>{busy ? 'Đang tạo đơn…' : 'Tạo đơn'}</button>
        {err && <p role="alert" className="text-sm text-lich mt-2">{err}</p>}
      </form>
    );
  }
  return (
    <div>
      <button onClick={isReport ? () => setAsk(true) : buy} disabled={busy} className={`${cls} px-5 py-3 w-full`}>{busy ? 'Đang tạo đơn…' : label}</button>
      {err && <p role="alert" className="text-sm text-lich mt-2">{err}</p>}
    </div>
  );
}

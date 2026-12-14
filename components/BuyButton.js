import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { fmtVnd } from '../lib/plans';

/** Nút mua: chưa đăng nhập thì đưa đi đăng ký; đã đăng nhập thì tạo đơn và hiện thông tin chuyển khoản. */
export default function BuyButton({ item, me, label = 'Mua gói này', cls = 'btn-gold' }) {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [bank, setBank] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (me === undefined) return <button className={`${cls} px-5 py-3 w-full opacity-60`} disabled>Đang tải…</button>;
  const testBuy = !!(me.user && me.reportTester && /_PRO$/.test(item));
  if (!me.salesOpen && !testBuy) return <button className="btn-line px-5 py-3 w-full opacity-70 cursor-not-allowed" disabled>Sắp mở bán</button>;
  if (!me.user) return <Link href={`/dang-ky-tai-khoan?next=${encodeURIComponent(router.asPath)}`} className={`${cls} px-5 py-3 w-full text-center inline-block`}>Đăng ký để mua</Link>;

  async function buy() {
    setBusy(true); setErr('');
    const r = await fetch('/api/don-hang', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ item }) });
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
        <p className="text-moon mt-2">Chuyển xong, gói được bật tự động trong vài phút. Xem tình trạng trong <Link href="/tai-khoan" className="text-lich underline">Tài khoản</Link>.</p>
      </div>
    );
  }
  return (
    <div>
      <button onClick={buy} disabled={busy} className={`${cls} px-5 py-3 w-full`}>{busy ? 'Đang tạo đơn…' : label}</button>
      {err && <p role="alert" className="text-sm text-lich mt-2">{err}</p>}
    </div>
  );
}

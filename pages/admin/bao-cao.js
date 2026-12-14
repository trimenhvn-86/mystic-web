import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import ReportView, { productName } from '../../components/ReportView';

const box = 'bg-white border border-[#D3CFC0] rounded-md';
const input = 'w-full border border-[#D3CFC0] rounded-md px-3 py-2 bg-white text-[#1B1B24]';
const btn = 'bg-[#168653] text-white font-semibold rounded-md px-4 py-2 disabled:opacity-50';
const btn2 = 'border border-[#1B1B24] text-[#1B1B24] font-semibold rounded-md px-4 py-2 disabled:opacity-50';
const vnd = (n) => `${Number(n || 0).toLocaleString('vi-VN')}đ`;
const ST = { queued: 'Chờ tạo', generating: 'Đang tạo', ready: 'Xong', review_required: 'Cần xem lại', failed: 'Lỗi' };
const post = async (url, body) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return { ok: r.ok, ...(await r.json()) }; };

export default function AdminBaoCao() {
  const [auth, setAuth] = useState(null);
  const [list, setList] = useState([]);
  const [products, setProducts] = useState([]);
  const [info, setInfo] = useState({});
  const [cur, setCur] = useState(null);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [f, setF] = useState({ product: 'NUM_PRO', name: '', gender: 'nam', dd: '', mm: '', yyyy: '', hour: '' });

  const load = useCallback(async () => {
    const s = await (await fetch('/api/admin/status')).json();
    setAuth(s.loggedIn);
    if (!s.loggedIn) return;
    const r = await fetch('/api/admin/bao-cao'); const j = await r.json();
    setList(j.reports || []); setProducts(j.products || []); setInfo({ provider: j.provider, cost: j.costConfigured });
  }, []);
  useEffect(() => { load(); }, [load]);

  async function openReport(id) { const r = await fetch(`/api/admin/bao-cao?id=${id}`); const j = await r.json(); if (r.ok) setCur(j.report); }
  async function runAll(report, only) {
    let r = report;
    for (const ch of r.chapters) {
      if (only ? ch.id !== only : ch.status === 'ready') continue;
      setBusy(`Đang tạo chương: ${ch.title}`);
      const j = await post('/api/admin/bao-cao', { action: 'chapter', id: r.id, chapter: ch.id });
      if (!j.report) { setMsg(j.error || 'Lỗi tạo chương'); break; }
      r = j.report; setCur(r);
    }
    setBusy(''); load();
  }
  async function create(e) {
    e.preventDefault(); setMsg(''); setBusy('Đang lập lá số…');
    const profile = { name: f.name, gender: f.gender, dd: f.dd, mm: f.mm, yyyy: f.yyyy, hour: f.hour };
    const j = await post('/api/admin/bao-cao', { action: 'create', product: f.product, profile });
    setBusy('');
    if (!j.report) return setMsg(j.error || 'Không tạo được');
    setCur(j.report); runAll(j.report);
  }
  async function review(ch, score, note) {
    const j = await post('/api/admin/bao-cao', { action: 'review', id: cur.id, chapter: ch, score, note, by: 'chuyên gia' });
    if (j.report) { setCur(j.report); setMsg('Đã lưu đánh giá.'); load(); } else setMsg(j.error);
  }
  async function saveProduct(p) {
    const j = await post('/api/admin/san-pham-bao-cao', { code: p.code, name: p.name, price: p.price, promoPrice: p.promoPrice === null ? '' : p.promoPrice, commission: p.commission, published: p.published });
    if (j.products) { setProducts(j.products); setMsg('Đã lưu sản phẩm.'); } else setMsg(j.error);
  }

  if (auth === null) return <p className="p-6">Đang tải…</p>;
  if (!auth) return <main className="p-6"><p>Bạn cần đăng nhập quản trị. <Link href="/admin" className="underline">Vào trang quản trị</Link></p></main>;

  const avg = cur ? (() => { const s = cur.chapters.filter((c) => c.review).map((c) => c.review.score); return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length) : null; })() : null;
  return (
    <>
      <Head><title>Báo cáo chuyên sâu — Quản trị</title><meta name="robots" content="noindex,nofollow" /></Head>
      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6 bg-[#F6F5EF] min-h-screen text-[#1B1B24]">
        <div className="flex flex-wrap items-center gap-3 no-print">
          <h1 className="text-2xl font-bold">Báo cáo chuyên sâu</h1>
          <Link href="/admin" className="underline text-sm">← Quản trị</Link>
          <span className="text-xs text-[#55555F]">AI: {info.provider}{info.provider === 'mock' ? ' (GIẢ LẬP, không dùng cho khách)' : ''} · giá vốn {info.cost ? 'đã cấu hình' : 'chưa cấu hình giá token'}</span>
        </div>
        {msg && <p role="status" className="text-sm font-medium no-print">{msg}</p>}
        {busy && <p role="status" className="text-sm no-print">⏳ {busy}</p>}

        {!cur && (
          <>
            <form onSubmit={create} className={`${box} p-5 grid sm:grid-cols-3 gap-3`}>
              <h2 className="sm:col-span-3 font-bold">Tạo báo cáo thử cho chuyên gia đánh giá</h2>
              <label className="text-sm">Sản phẩm<select className={input} value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })}>{['NUM_PRO', 'TV_PRO', 'BT_PRO', 'COMBO_PRO'].map((c) => <option key={c} value={c}>{productName(c)}</option>)}</select></label>
              <label className="text-sm">Họ tên<input required className={input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
              <label className="text-sm">Giới tính<select className={input} value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value })}><option value="nam">Nam</option><option value="nu">Nữ</option></select></label>
              <label className="text-sm">Ngày<input required inputMode="numeric" className={input} value={f.dd} onChange={(e) => setF({ ...f, dd: e.target.value })} /></label>
              <label className="text-sm">Tháng<input required inputMode="numeric" className={input} value={f.mm} onChange={(e) => setF({ ...f, mm: e.target.value })} /></label>
              <label className="text-sm">Năm dương lịch<input required inputMode="numeric" className={input} value={f.yyyy} onChange={(e) => setF({ ...f, yyyy: e.target.value })} /></label>
              <label className="text-sm">Giờ sinh (0 đến 23, để trống nếu không biết)<input inputMode="numeric" className={input} value={f.hour} onChange={(e) => setF({ ...f, hour: e.target.value })} /></label>
              <div className="sm:col-span-2 flex items-end"><button className={btn} disabled={!!busy}>Tạo báo cáo</button></div>
            </form>

            <section className={`${box} p-5`}>
              <h2 className="font-bold mb-3">Báo cáo đã tạo</h2>
              {!list.length ? <p className="text-sm text-[#55555F]">Chưa có báo cáo nào.</p> : (
                <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b border-[#D3CFC0]"><th className="py-2 pr-3">Mã</th><th className="pr-3">Sản phẩm</th><th className="pr-3">Khách</th><th className="pr-3">Chương</th><th className="pr-3">Trạng thái</th><th className="pr-3">Chấm</th><th className="pr-3">Token</th><th /></tr></thead><tbody>
                  {list.map((r) => (<tr key={r.id} className="border-b border-[#EDEBE2]"><td className="py-2 pr-3 font-mono">{r.id}</td><td className="pr-3">{productName(r.product)}</td><td className="pr-3">{r.name}</td><td className="pr-3">{r.ready}/{r.chapters}</td><td className="pr-3">{ST[r.status] || r.status}</td><td className="pr-3">{r.scored}/{r.chapters}</td><td className="pr-3">{r.cost.inTok + r.cost.outTok}</td><td><button className={btn2} onClick={() => openReport(r.id)}>Mở</button></td></tr>))}
                </tbody></table></div>
              )}
            </section>

            <section className={`${box} p-5`}>
              <h2 className="font-bold mb-1">Sản phẩm, giá và hoa hồng</h2>
              <p className="text-xs text-[#55555F] mb-3">Giá và hoa hồng lưu ở đây, không viết cứng trong mã. “Công bố” chỉ có tác dụng khi bật công tắc bán trong hệ thống; hiện chưa bật.</p>
              <div className="space-y-3">{products.map((p, i) => (
                <div key={p.code} className="grid sm:grid-cols-6 gap-2 items-end border-b border-[#EDEBE2] pb-3">
                  <label className="text-xs sm:col-span-2">Tên<input className={input} value={p.name} onChange={(e) => setProducts(products.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /></label>
                  <label className="text-xs">Giá niêm yết<input className={input} inputMode="numeric" value={p.price} onChange={(e) => setProducts(products.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} /></label>
                  <label className="text-xs">Giá khuyến mại<input className={input} inputMode="numeric" value={p.promoPrice === null ? '' : p.promoPrice} onChange={(e) => setProducts(products.map((x, j) => (j === i ? { ...x, promoPrice: e.target.value === '' ? null : e.target.value } : x)))} /></label>
                  <label className="text-xs">Hoa hồng (0,5 = 50%)<input className={input} value={p.commission} onChange={(e) => setProducts(products.map((x, j) => (j === i ? { ...x, commission: e.target.value } : x)))} /></label>
                  <div className="flex gap-2 items-center"><label className="text-xs flex items-center gap-1"><input type="checkbox" checked={!!p.published} onChange={(e) => setProducts(products.map((x, j) => (j === i ? { ...x, published: e.target.checked } : x)))} />Công bố</label><button className={btn2} onClick={() => saveProduct(p)}>Lưu</button></div>
                </div>))}</div>
            </section>
          </>
        )}

        {cur && (
          <>
            <div className={`${box} p-4 flex flex-wrap items-center gap-3 no-print`}>
              <button className={btn2} onClick={() => { setCur(null); load(); }}>← Danh sách</button>
              <span className="font-mono">{cur.id}</span><span>{productName(cur.product)}</span>
              <span>{ST[cur.status]}</span>
              <span className="text-sm">Token vào/ra: {cur.cost.inTok}/{cur.cost.outTok}{cur.cost.vnd ? ` · giá vốn ${vnd(cur.cost.vnd)}` : ''}</span>
              {avg !== null && <span className="text-sm font-semibold">Điểm TB: {avg}/100</span>}
              <button className={btn} disabled={!!busy} onClick={() => runAll(cur)}>Tạo các chương còn thiếu</button>
              <button className={btn2} onClick={() => window.print()}>In / lưu PDF</button>
              <button className={btn2} onClick={async () => { const j = await post('/api/admin/bao-cao', { action: 'release', id: cur.id }); if (j.link) { setCur(j.report); setMsg('Đã phát hành. Link gửi khách: ' + j.link); } else if (j.code === 'unscored' && window.confirm(j.error + '\n\nPhát hành bất chấp?')) { const k = await post('/api/admin/bao-cao', { action: 'release', id: cur.id, force: true }); if (k.link) { setCur(k.report); setMsg('Đã phát hành. Link gửi khách: ' + k.link); } } else setMsg(j.error); }}>{cur.released ? 'Phát hành lại (lấy link)' : 'Phát hành cho khách'}</button>
            </div>
            <section className={`${box} p-5 no-print`}>
              <h2 className="font-bold mb-3">Đánh giá từng chương (chuyên gia)</h2>
              <div className="space-y-3">{cur.chapters.map((c) => <ChapterRow key={c.id} c={c} onRegen={() => runAll(cur, c.id)} onReview={(s, n) => review(c.id, s, n)} busy={!!busy} />)}</div>
            </section>
            <div className={`${box} p-6`}><ReportView report={cur} draftMark /></div>
          </>
        )}
      </main>
    </>
  );
}

function ChapterRow({ c, onRegen, onReview, busy }) {
  const [score, setScore] = useState(c.review ? c.review.score : '');
  const [note, setNote] = useState(c.review ? c.review.note : '');
  return (
    <div className="border border-[#EDEBE2] rounded-md p-3 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <strong>{c.title}</strong><span>{ST[c.status]}</span><span className="text-[#55555F]">{c.wordsActual ? `${c.wordsActual} từ` : ''} · thử {c.attempts} lần</span>
        <button className={btn2} disabled={busy} onClick={onRegen}>Tạo lại chương này</button>
      </div>
      {c.issues && c.issues.length > 0 && <ul className="mt-2 text-[#B3261E] list-disc pl-5">{c.issues.map((x, i) => <li key={i}>{x}</li>)}</ul>}
      {c.status === 'ready' && (
        <div className="mt-2 grid sm:grid-cols-[100px_1fr_auto] gap-2 items-start">
          <input aria-label="Điểm 0 đến 100" className={input} inputMode="numeric" placeholder="Điểm /100" value={score} onChange={(e) => setScore(e.target.value)} />
          <input aria-label="Ghi chú cho chương" className={input} placeholder="Ghi chú: sai ở đâu, cần sửa gì" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className={btn} onClick={() => onReview(score, note)}>Lưu đánh giá</button>
        </div>
      )}
      {c.review && <p className="text-xs text-[#55555F] mt-1">Đã chấm {c.review.score}/100 lúc {String(c.review.at).slice(0, 16).replace('T', ' ')}</p>}
    </div>
  );
}

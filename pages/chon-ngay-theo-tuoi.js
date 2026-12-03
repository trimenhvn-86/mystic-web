import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Lock, Printer, CalendarCheck, AlertTriangle } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import useMe from '../components/useMe';
import occasions from '../content/occasions.json';

const pad = (n) => String(n).padStart(2, '0');
const todayIso = () => { const d = new Date(Date.now() + 7 * 3600000); return d.toISOString().slice(0, 10); };
const isoToBirth = (iso) => { const [yyyy, mm, dd] = iso.split('-').map(Number); return { dd, mm, yyyy }; };
const label = (d) => `${pad(d.dd)}/${pad(d.mm)}/${d.yyyy}`;
const nhan = (diem) => (diem >= 85 ? 'Rất phù hợp' : diem >= 70 ? 'Phù hợp' : 'Tạm được');

function PersonPicker({ idx, value, onChange, profiles, title }) {
  const manual = value.profileId === '';
  const sel = (e) => {
    const id = e.target.value;
    if (id === '') return onChange({ profileId: '', date: value.date });
    const p = profiles.find((x) => x.id === id);
    onChange({ profileId: id, date: `${p.yyyy}-${pad(p.mm)}-${pad(p.dd)}` });
  };
  return (
    <div>
      <label htmlFor={`cn-p${idx}`} className="block text-sm font-medium text-parchment mb-1.5">{title}</label>
      {profiles.length > 0 && (
        <select id={`cn-p${idx}`} className="field mb-2" value={value.profileId} onChange={sel}>
          <option value="">Nhập ngày sinh khác</option>
          {profiles.map((p) => <option key={p.id} value={p.id}>{p.name} ({pad(p.dd)}/{pad(p.mm)}/{p.yyyy})</option>)}
        </select>
      )}
      {(manual || profiles.length === 0) && (
        <input id={profiles.length ? undefined : `cn-p${idx}`} type="date" aria-label={`${title}, ngày sinh dương lịch`} className="field" value={value.date} onChange={(e) => onChange({ profileId: '', date: e.target.value })} max={todayIso()} min="1900-01-01" />
      )}
    </div>
  );
}

function Result({ r, paid }) {
  const [all, setAll] = useState(false);
  const occLabel = (occasions.find((o) => o.slug === r.occ) || {}).label || '';
  return (
    <section aria-live="polite" className="mt-8">
      <h2 className="font-display font-bold text-parchment mb-1">Ngày phù hợp cho {occLabel.toLowerCase()}</h2>
      <p className="text-moon mb-5">
        Tuổi {r.canChis.join(' và ')}, xét {r.days} ngày từ {label(r.from)}: có <b className="text-parchment">{r.soNgayTot}</b> ngày phù hợp{r.soNgayTranh ? `, ${r.soNgayTranh} ngày xung tuổi đã loại` : ''}.
      </p>

      {r.top.length === 0 && <p className="mystic-card p-5 text-moon">Trong khoảng này chưa có ngày phù hợp. Thử mở rộng khoảng thời gian.</p>}
      <ol className="space-y-4 list-none">
        {r.top.map((d, i) => (
          <li key={d.iso} className="mystic-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm text-moon">{d.thu}</p>
                <p className="font-display font-bold text-parchment text-2xl">{pad(d.dd)}/{pad(d.mm)}/{d.yyyy}</p>
                <p className="text-sm text-moon mt-0.5">Âm lịch {d.amLich}, ngày {d.canChiNgay}, Trực {d.truc}, sao {d.sao}</p>
              </div>
              <p className="text-right">
                <span className="inline-block text-sm font-semibold text-lich bg-ink-soft rounded-full px-3 py-1">#{i + 1} {nhan(d.diem)}</span>
                <span className="block text-sm text-moon mt-1">{d.diem}/100</span>
              </p>
            </div>
            <ul className="mt-3 text-[15px] text-parchment space-y-1">
              {d.ly.map((t) => <li key={t} className="flex gap-2"><CalendarCheck size={16} className="text-jade mt-1 flex-shrink-0" aria-hidden="true" />{t}</li>)}
              {d.luu.map((t) => <li key={t} className="flex gap-2 text-moon"><AlertTriangle size={16} className="text-vermilion mt-1 flex-shrink-0" aria-hidden="true" />{t}</li>)}
            </ul>
            <p className="mt-3 text-[15px]">
              {paid
                ? <><b className="text-parchment">Giờ tốt:</b> <span className="text-moon">{d.gioTot.length ? d.gioTot.map((g) => `${g.chi} (${g.khung})`).join(', ') : 'không có giờ Hoàng đạo phù hợp tuổi'}{r.chiTuois.length ? `. Đã bỏ giờ ${d.xungGio} vì xung tuổi.` : ''}</span></>
                : <span className="text-moon"><Lock size={15} className="inline mr-1.5 -mt-0.5" aria-hidden="true" />Giờ tốt đã lọc theo tuổi: dành cho gói trả phí</span>}
            </p>
          </li>
        ))}
      </ol>

      {!paid && (
        <div className="mystic-card p-6 mt-5 border-lich">
          <h3 className="font-display font-bold text-parchment mb-1">{r.soNgayTot > r.top.length ? `Còn ${r.soNgayTot - r.top.length} ngày phù hợp khác trong ${r.days} ngày này` : 'Xem xa hơn và ghép hai tuổi'}</h3>
          <ul className="text-[15px] text-moon list-disc pl-5 space-y-1 mb-4">
            <li>Chọn ngày trong tối đa 180 ngày tới, không chỉ 30 ngày.</li>
            <li>Ghép hai tuổi cho cưới hỏi: ngày xung với một trong hai người sẽ bị loại.</li>
            <li>Giờ tốt đã lọc giờ xung tuổi, danh sách ngày nên tránh, in hoặc lưu PDF.</li>
          </ul>
          <Link href="/goi" className="btn-gold px-6">Xem các gói</Link>
        </div>
      )}

      {paid && r.tatca && r.tatca.length > r.top.length && (
        <div className="mt-6 no-print">
          <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="btn-line px-5">{all ? 'Ẩn danh sách đầy đủ' : `Xem cả ${r.tatca.length} ngày phù hợp`}</button>
        </div>
      )}
      {paid && all && (
        <div className="mystic-card p-5 mt-4 overflow-x-auto">
          <table className="w-full text-[15px]">
            <caption className="sr-only">Tất cả ngày phù hợp</caption>
            <thead><tr className="text-left text-parchment border-b border-ink-line"><th className="py-2 pr-3">Ngày</th><th className="pr-3">Âm lịch</th><th className="pr-3">Ngày can chi</th><th>Điểm</th></tr></thead>
            <tbody className="text-moon">
              {[...r.tatca].sort((a, b) => a.iso.localeCompare(b.iso)).map((d) => (
                <tr key={d.iso} className="border-b border-ink-line"><td className="py-2 pr-3 text-parchment">{d.thu}, {pad(d.dd)}/{pad(d.mm)}/{d.yyyy}</td><td className="pr-3">{d.amLich}</td><td className="pr-3">{d.canChiNgay}</td><td>{d.diem}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {paid && r.tranh && r.tranh.length > 0 && (
        <div className="mystic-card p-5 mt-4">
          <h3 className="font-bold text-parchment mb-2">Ngày nên tránh (xung tuổi)</h3>
          <p className="text-[15px] text-moon">{r.tranh.map((d) => `${pad(d.dd)}/${pad(d.mm)}`).join(', ')}</p>
        </div>
      )}
      {paid && <div className="mt-5 no-print"><button type="button" onClick={() => window.print()} className="btn-line px-5 inline-flex items-center gap-2"><Printer size={18} aria-hidden="true" />In hoặc lưu PDF</button></div>}
      <p className="text-sm text-moon mt-6">Kết quả mang tính tham khảo theo quan niệm dân gian: Trực, 28 Sao, giờ xuất hành, tam hợp, lục hợp, tứ hành xung và lục hại. Điểm là chỉ số riêng của TriMenh, bạn nên cân nhắc thêm hoàn cảnh thực tế.</p>
    </section>
  );
}

export default function ChonNgayTheoTuoi() {
  const [me] = useMe();
  const [profiles, setProfiles] = useState([]);
  const [occ, setOcc] = useState('cuoi-hoi');
  const [from, setFrom] = useState('');
  const [days, setDays] = useState(30);
  const [p1, setP1] = useState({ profileId: '', date: '' });
  const [p2, setP2] = useState({ profileId: '', date: '' });
  const [two, setTwo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [res, setRes] = useState(null);
  const paid = !!(me && me.user && ((me.plan && me.plan.id !== 'free') || me.agentTier));

  useEffect(() => { setFrom(todayIso()); }, []);
  useEffect(() => {
    if (!me || !me.user) return;
    fetch('/api/tai-khoan/ho-so').then((r) => (r.ok ? r.json() : { profiles: [] })).then((d) => setProfiles(d.profiles || []));
  }, [me]);


  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    const births = [p1, ...(two && paid ? [p2] : [])].map((p) => (p.date ? isoToBirth(p.date) : null));
    if (births.some((b) => !b)) { setErr('Chọn ngày sinh dương lịch của người cần xem.'); setBusy(false); return; }
    try {
      const r = await fetch('/api/chon-ngay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ occ, from: isoToBirth(from || todayIso()), days: paid ? days : 30, births }) });
      const d = await r.json();
      if (!r.ok) setErr(d.error || 'Không chọn được ngày.'); else setRes(d);
    } catch (x) { setErr('Không kết nối được. Bạn thử lại sau.'); }
    setBusy(false);
  }

  return (
    <>
      <Head>
        <title>Chọn ngày tốt theo tuổi: cưới hỏi, động thổ, khai trương | TriMenh</title>
        <meta name="description" content="Nhập ngày sinh để chọn ngày hợp tuổi cho cưới hỏi, động thổ, khai trương, nhập trạch, xuất hành. Loại ngày xung tuổi, có giờ tốt. Miễn phí 3 ngày đầu." />
        <style>{`@media print { header, footer, form, .no-print { display: none !important; } body { background: #fff !important; } @page { margin: 14mm; } }`}</style>
      </Head>
      <Header />
      <main className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-12">
        <Breadcrumb trail={[{ label: 'Lịch & Ngày Tốt', href: '/lich-ngay-tot' }]} current="Chọn ngày theo tuổi" />
        <div className="max-w-3xl">
          <h1 className="font-display font-bold text-parchment mt-4 mb-2">Chọn ngày tốt theo tuổi</h1>
          <p className="text-moon mb-6">Chọn việc cần làm và nhập ngày sinh. TriMenh duyệt từng ngày, loại ngày xung tuổi, rồi xếp những ngày hợp nhất lên đầu, kèm lý do.</p>

          <form onSubmit={submit} className="mystic-card p-5 md:p-6 no-print" noValidate>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cn-occ" className="block text-sm font-medium text-parchment mb-1.5">Việc cần làm</label>
                <select id="cn-occ" className="field" value={occ} onChange={(e) => { setOcc(e.target.value); if (e.target.value !== 'cuoi-hoi') setTwo(false); }}>
                  {occasions.map((o) => <option key={o.slug} value={o.slug}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="cn-from" className="block text-sm font-medium text-parchment mb-1.5">Bắt đầu từ ngày</label>
                <input id="cn-from" type="date" className="field" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <PersonPicker idx={1} title={two ? 'Người thứ nhất (ví dụ chú rể)' : 'Người cần xem tuổi'} value={p1} onChange={setP1} profiles={profiles} />
              {paid && two && <PersonPicker idx={2} title="Người thứ hai (ví dụ cô dâu)" value={p2} onChange={setP2} profiles={profiles} />}
              {paid && (
                <div>
                  <label htmlFor="cn-days" className="block text-sm font-medium text-parchment mb-1.5">Xét trong</label>
                  <select id="cn-days" className="field" value={days} onChange={(e) => setDays(Number(e.target.value))}>
                    {[30, 60, 90, 180].map((d) => <option key={d} value={d}>{d} ngày</option>)}
                  </select>
                </div>
              )}
            </div>
            {occ === 'cuoi-hoi' && (
              paid
                ? <label className="flex items-center gap-2 mt-4 text-[15px] text-parchment min-h-[44px]"><input type="checkbox" checked={two} onChange={(e) => setTwo(e.target.checked)} />Ghép tuổi hai người (ngày xung với một trong hai sẽ bị loại)</label>
                : <p className="mt-4 text-sm text-moon"><Lock size={15} className="inline mr-1.5 -mt-0.5" aria-hidden="true" />Ghép tuổi hai người, xét tới 180 ngày: dành cho <Link href="/goi" className="text-lich underline">gói trả phí</Link>.</p>
            )}
            {err && <p role="alert" className="text-sm font-medium text-vermilion mt-4">{err}</p>}
            <button type="submit" disabled={busy} className="btn-gold px-8 mt-5 w-full sm:w-auto">{busy ? 'Đang chọn ngày…' : 'Chọn ngày'}</button>
          </form>
        </div>

        {res && <div className="max-w-3xl"><Result r={res} paid={res.paid} /></div>}
        {!res && me && !paid && (
          <p className="max-w-3xl text-sm text-moon mt-5">Gói miễn phí xem 3 ngày hợp nhất trong 30 ngày tới. {me.user ? '' : <><Link href="/dang-ky-tai-khoan?next=/chon-ngay-theo-tuoi" className="text-lich underline">Tạo tài khoản</Link> để lưu hồ sơ cả nhà.</>}</p>
        )}
      </main>
      <Footer />
    </>
  );
}

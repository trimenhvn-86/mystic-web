import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import useMe from '../components/useMe';

const tuoi = (a, b) => (b === null || b === undefined ? `từ ${a} tuổi` : `${a} đến ${b} tuổi`);
const KIND = { hop: 'Rất tương hợp', motChieu: 'Tương hợp một phần', khac: 'Khác nhịp, cần hiểu nhau' };

export default function ThanSoPro() {
  const router = useRouter();
  const [me, reload] = useMe();
  const [profiles, setProfiles] = useState(null);
  const [id, setId] = useState('');
  const [id2, setId2] = useState('');
  const [state, setState] = useState('idle');
  const [err, setErr] = useState('');
  const [res, setRes] = useState(null);

  useEffect(() => { if (me && !me.user) router.replace(`/dang-nhap?next=${encodeURIComponent(router.asPath)}`); }, [me, router]);
  useEffect(() => {
    if (!me || !me.user) return;
    fetch('/api/tai-khoan/ho-so').then((r) => r.json()).then((d) => { setProfiles(d.profiles || []); if ((d.profiles || [])[0]) setId(d.profiles[0].id); });
  }, [me]);
  const paid = !!(me && me.user && ((me.plan && me.plan.id !== 'free') || me.agentTier));
  const brand = me && me.agentTier === 'pro' && me.user.agent && me.user.agent.brand && me.user.agent.brand.name ? me.user.agent.brand : null;

  async function make() {
    setState('busy'); setErr('');
    try {
      const r = await fetch('/api/than-so-pro', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, id2: id2 || undefined }) });
      const d = await r.json();
      if (!r.ok) { setErr(d.error || 'Không tạo được bản chi tiết.'); setState('error'); reload(); return; }
      setRes(d); setState('ready'); reload();
    } catch (e) { setErr('Không kết nối được. Bạn thử lại sau.'); setState('error'); }
  }

  const d = res && res.data;
  const u = me && me.usage;
  return (
    <>
      <Head>
        <title>Thần số học chi tiết — TriMenh</title><meta name="robots" content="noindex,nofollow" />
        <style>{`@media print { header.sticky, .no-print { display: none !important; } body { background: #fff !important; } .report { box-shadow: none !important; border: 0 !important; padding: 0 !important; } @page { margin: 14mm; } .pb { break-before: page; } section, tr { break-inside: avoid; } }`}</style>
      </Head>
      <Header />
      <main className="max-w-3xl mx-auto px-5 py-8">
        <div className="no-print mb-6">
          <Link href="/tai-khoan?tab=ho-so" className="text-sm text-lich underline">Về hồ sơ</Link>
          {me && me.user && !paid && (
            <div className="mystic-card p-6 mt-3">
              <h1 className="font-display font-bold text-parchment mb-2">Thần số học chi tiết</h1>
              <p className="text-moon text-sm mb-4">Bản đầy đủ gồm số sứ mệnh, linh hồn, nhân cách, trưởng thành, dự báo 12 tháng, 4 đỉnh cao và thử thách theo độ tuổi, nợ nghiệp, số còn thiếu và ghép đôi hai người. Dành cho gói trả phí.</p>
              <Link href="/goi" className="btn-gold px-6 py-3 inline-block">Xem các gói</Link>
            </div>
          )}
          {paid && state !== 'ready' && (
            <div className="mystic-card p-6 mt-3">
              <h1 className="font-display font-bold text-parchment mb-2">Thần số học chi tiết</h1>
              {profiles && profiles.length === 0 && <p className="text-moon text-sm mb-3">Bạn chưa có hồ sơ. <Link href="/tai-khoan?tab=ho-so" className="text-lich underline">Thêm hồ sơ</Link> trước.</p>}
              {profiles && profiles.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-3 mb-3">
                  <label className="text-sm text-moon">Hồ sơ chính
                    <select className="field mt-1 w-full" value={id} onChange={(e) => setId(e.target.value)}>{profiles.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.dd}/{p.mm}/{p.yyyy})</option>)}</select>
                  </label>
                  <label className="text-sm text-moon">Ghép đôi với (không bắt buộc)
                    <select className="field mt-1 w-full" value={id2} onChange={(e) => setId2(e.target.value)}>
                      <option value="">Không ghép</option>
                      {profiles.filter((p) => p.id !== id).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.dd}/{p.mm}/{p.yyyy})</option>)}
                    </select>
                  </label>
                </div>
              )}
              {u && <p className="text-moon text-sm mb-4">Lượt còn lại tháng này: <b className="text-parchment">{u.remaining}</b>. Mở lại cùng hồ sơ trong tháng không bị trừ thêm.</p>}
              {err && <p role="alert" className="text-lich text-sm mb-3">{err} <Link href="/goi" className="underline">Xem các gói</Link></p>}
              <button onClick={make} disabled={state === 'busy' || !id} className="btn-gold px-6 py-3">{state === 'busy' ? 'Đang tính…' : 'Xem bản chi tiết (dùng 1 lượt)'}</button>
            </div>
          )}
          {state === 'ready' && <div className="mt-3"><button onClick={() => window.print()} className="btn-gold px-6 py-3">In hoặc lưu thành PDF</button></div>}
        </div>

        {state === 'ready' && d && (
          <article className="report mystic-card p-6 sm:p-8 text-parchment">
            <header className="border-b border-ink-line pb-4 mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm text-moon">{brand ? brand.name : 'TriMenh.com'}</p>
                <h1 className="font-display font-bold">Thần số học chi tiết: {d.name}</h1>
                <p className="text-sm text-moon">Ngày sinh {d.dob}</p>
              </div>
              {brand && (brand.phone || brand.email) && <p className="text-sm text-moon text-right">{brand.phone}<br />{brand.email}</p>}
            </header>

            <section className="mb-7">
              <h2 className="font-display font-bold mb-3">Các chỉ số chính</h2>
              <div className="space-y-4">
                {d.core.map((c) => (
                  <div key={c.k}>
                    <h3 className="font-semibold">{c.k}: <span className="text-lich">{c.so}</span>{c.k === 'Số chủ đạo' && d.lpText ? `, ${d.lpText.ten}` : ''}</h3>
                    {c.text && <p className="text-sm">{c.text}</p>}
                    {c.k === 'Số chủ đạo' && d.lpText && (
                      <ul className="text-sm mt-1 space-y-1">
                        <li><b>Con đường sự nghiệp: </b>{[].concat(d.lpText.conDuong).join(', ')}</li>
                        <li><b>Tình duyên: </b>{[].concat(d.lpText.tinhDuyen).join(', ')}</li>
                        <li><b>Điểm mạnh: </b>{[].concat(d.lpText.diemManh).join(', ')}</li>
                        <li><b>Điểm cần chú ý: </b>{[].concat(d.lpText.diemYeu).join(', ')}</li>
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-7 pb">
              <h2 className="font-display font-bold mb-1">Năm {d.nowYear}: năm cá nhân {d.personalYear.so}</h2>
              <p className="text-sm mb-4">{d.personalYear.text}</p>
              <h3 className="font-semibold mb-2">Dự báo 12 tháng tới</h3>
              <table className="w-full text-sm border border-ink-line">
                <thead><tr className="bg-ink text-left"><th className="p-2 border border-ink-line">Tháng</th><th className="p-2 border border-ink-line">Số tháng</th><th className="p-2 border border-ink-line">Gợi ý</th></tr></thead>
                <tbody>{d.forecast.map((f) => <tr key={f.label}><td className="p-2 border border-ink-line whitespace-nowrap">{f.label}</td><td className="p-2 border border-ink-line text-center font-bold">{f.thang}</td><td className="p-2 border border-ink-line">{f.text}</td></tr>)}</tbody>
              </table>
            </section>

            <section className="mb-7">
              <h2 className="font-display font-bold mb-3">Bốn đỉnh cao</h2>
              <div className="space-y-3 text-sm">
                {d.pinnacles.map((p, i) => <div key={i}><h3 className="font-semibold">Đỉnh cao {i + 1}: số {p.so} <span className="text-moon font-normal">({tuoi(p.tu, p.den)})</span></h3><p>{p.text}</p></div>)}
              </div>
            </section>

            <section className="mb-7">
              <h2 className="font-display font-bold mb-3">Bốn thử thách</h2>
              <div className="space-y-3 text-sm">
                {d.challenges.map((p, i) => <div key={i}><h3 className="font-semibold">Thử thách {i + 1}: số {p.so} <span className="text-moon font-normal">({tuoi(p.tu, p.den)})</span></h3><p>{p.text}</p></div>)}
              </div>
            </section>

            <section className="mb-7">
              <h2 className="font-display font-bold mb-3">Nợ nghiệp</h2>
              {d.karmic.length ? (
                <div className="space-y-3 text-sm">{d.karmic.map((k, i) => <div key={i}><h3 className="font-semibold">Số {k.so} ở {k.o}</h3><p>{k.text}</p></div>)}</div>
              ) : <p className="text-sm">Không thấy số nợ nghiệp 13, 14, 16, 19 trong các chỉ số của hồ sơ này.</p>}
            </section>

            <section className="mb-7">
              <h2 className="font-display font-bold mb-3">Số còn thiếu trong ngày sinh</h2>
              {d.missing.length ? <ul className="text-sm space-y-2">{d.missing.map((m) => <li key={m.so}>{m.text}</li>)}</ul> : <p className="text-sm">Ngày sinh có đủ các số từ 1 đến 9.</p>}
            </section>

            {res.compat && (
              <section className="mb-7 pb">
                <h2 className="font-display font-bold mb-1">Ghép đôi: {res.compat.a.name} và {res.compat.b.name}</h2>
                <p className="text-sm mb-3">Số chủ đạo {res.compat.a.so} ({res.compat.a.vaiTro}) và {res.compat.b.so} ({res.compat.b.vaiTro}). Mức độ: <b>{KIND[res.compat.kind]}</b>.</p>
                <div className="space-y-3 text-sm">
                  <div><h3 className="font-semibold">Tình yêu</h3><p>{res.compat.tinhYeu}</p></div>
                  <div><h3 className="font-semibold">Gia đình</h3><p>{res.compat.giaDinh}</p></div>
                  <div><h3 className="font-semibold">Công việc</h3><p>{res.compat.congViec}</p></div>
                </div>
              </section>
            )}
            <p className="text-xs text-moon border-t border-ink-line pt-3">Nội dung mang tính tham khảo về xu hướng, không thay thế tư vấn chuyên môn. Tính theo họ tên và ngày sinh dương lịch, hệ Pythagoras.</p>
          </article>
        )}
      </main>
    </>
  );
}

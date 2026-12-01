import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import useMe from '../components/useMe';
import { computeBatTu, computeTuVi, GRID, HANH_LIST, CHI_GIO } from '../lib/baoCao';

const HANH_MAU = { Kim: '#8A8A93', Mộc: '#2E7D5B', Thủy: '#2D5E9E', Hỏa: '#C42B1C', Thổ: '#A47A2C' };

export default function BaoCao() {
  const router = useRouter();
  const [me, reload] = useMe();
  const [profile, setProfile] = useState(null);
  const [state, setState] = useState('idle'); // idle | busy | ready | error
  const [err, setErr] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => { if (me && !me.user) router.replace(`/dang-nhap?next=${encodeURIComponent(router.asPath)}`); }, [me, router]);
  useEffect(() => {
    if (!me || !me.user || !router.query.id) return;
    fetch('/api/tai-khoan/ho-so').then((r) => r.json()).then((d) => setProfile((d.profiles || []).find((p) => p.id === router.query.id) || false));
  }, [me, router.query.id]);

  async function make() {
    setState('busy'); setErr('');
    const r = await fetch('/api/tai-khoan/dung-luot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: `bc:${profile.id}` }) });
    const d = await r.json();
    if (!r.ok) { setErr(d.error || 'Không tạo được báo cáo.'); setState('error'); reload(); return; }
    try {
      const batTu = computeBatTu(profile);
      const tuVi = await computeTuVi(profile);
      setData({ batTu, tuVi }); setState('ready'); reload();
    } catch (e) { setErr('Không tính được lá số từ ngày giờ này. Kiểm tra lại ngày sinh trong hồ sơ.'); setState('error'); }
  }

  const brand = me && me.agentTier === 'pro' && me.user.agent && me.user.agent.brand && me.user.agent.brand.name ? me.user.agent.brand : null;
  const u = me && me.usage;

  return (
    <>
      <Head>
        <title>Báo cáo lá số — TriMenh</title><meta name="robots" content="noindex,nofollow" />
        <style>{`@media print { header, .no-print { display: none !important; } body { background: #fff !important; } .report { box-shadow: none !important; border: 0 !important; padding: 0 !important; } @page { margin: 14mm; } }`}</style>
      </Head>
      <Header />
      <main className="max-w-3xl mx-auto px-5 py-8">
        <div className="no-print mb-6">
          <Link href="/tai-khoan?tab=ho-so" className="text-sm text-lich underline">Về hồ sơ</Link>
          {profile === false && <p className="mt-4 text-moon">Không thấy hồ sơ này.</p>}
          {profile && state !== 'ready' && (
            <div className="mystic-card p-6 mt-3">
              <h1 className="font-display font-extrabold text-2xl text-parchment mb-2">Báo cáo lá số của {profile.name}</h1>
              <p className="text-moon text-sm mb-1">Gồm Bát tự (4 trụ, cân bằng ngũ hành) và lá số Tử vi 12 cung. {profile.gio === null || profile.gio === undefined ? 'Hồ sơ chưa có giờ sinh nên báo cáo chỉ có 3 trụ Bát tự và không có lá số Tử vi.' : ''}</p>
              {u && <p className="text-moon text-sm mb-4">Lượt còn lại tháng này: <b className="text-parchment">{u.remaining}</b>. Tạo lại báo cáo của cùng hồ sơ trong tháng không bị trừ thêm.</p>}
              {err && <p role="alert" className="text-lich text-sm mb-3">{err} <Link href="/goi" className="underline">Xem các gói</Link></p>}
              <button onClick={make} disabled={state === 'busy'} className="btn-gold px-6 py-3">{state === 'busy' ? 'Đang lập lá số…' : 'Tạo báo cáo (dùng 1 lượt)'}</button>
            </div>
          )}
          {state === 'ready' && <div className="mt-3"><button onClick={() => window.print()} className="btn-gold px-6 py-3">In hoặc lưu thành PDF</button></div>}
        </div>

        {state === 'ready' && data && profile && (
          <article className="report mystic-card p-6 sm:p-8 text-parchment">
            <header className="border-b border-ink-line pb-4 mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm text-moon">{brand ? brand.name : 'TriMenh.com'}</p>
                <h1 className="font-display font-extrabold text-2xl">Báo cáo lá số: {profile.name}</h1>
              </div>
              {brand && (brand.phone || brand.email) && <p className="text-sm text-moon text-right">{brand.phone}<br />{brand.email}</p>}
            </header>

            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm mb-6">
              <div><dt className="inline text-moon">Dương lịch: </dt><dd className="inline">{profile.dd}/{profile.mm}/{profile.yyyy}</dd></div>
              <div><dt className="inline text-moon">Âm lịch: </dt><dd className="inline">{data.batTu.amLich}</dd></div>
              <div><dt className="inline text-moon">Giờ sinh: </dt><dd className="inline">{profile.gio === null || profile.gio === undefined ? 'Không rõ' : CHI_GIO[profile.gio]}</dd></div>
              <div><dt className="inline text-moon">Giới tính: </dt><dd className="inline">{profile.gender === 'nu' ? 'Nữ' : 'Nam'}</dd></div>
              {data.tuVi && <div><dt className="inline text-moon">Con giáp: </dt><dd className="inline">{data.tuVi.conGiap}</dd></div>}
              {data.tuVi && <div><dt className="inline text-moon">Cục: </dt><dd className="inline">{data.tuVi.cuc}</dd></div>}
            </dl>

            <section className="mb-7" style={{ breakInside: 'avoid' }}>
              <h2 className="font-display font-bold text-xl mb-3">Bát tự</h2>
              <table className="w-full text-center border border-ink-line text-sm">
                <thead><tr className="bg-ink">{data.batTu.pillars.map((x) => <th key={x.ten} className="p-2 border border-ink-line font-semibold">{x.ten}</th>)}</tr></thead>
                <tbody>
                  <tr>{data.batTu.pillars.map((x) => <td key={x.ten} className="p-2 border border-ink-line"><b>{x.can}</b><br /><span className="text-moon">{x.hanhCan}</span></td>)}</tr>
                  <tr>{data.batTu.pillars.map((x) => <td key={x.ten} className="p-2 border border-ink-line"><b>{x.chi}</b><br /><span className="text-moon">{x.hanhChi}</span></td>)}</tr>
                </tbody>
              </table>
              <p className="text-sm mt-3">Nhật chủ (ngày sinh): <b>{data.batTu.nhatChu.can} {data.batTu.nhatChu.hanh}</b>.</p>
              <div className="mt-3 space-y-1.5" role="list" aria-label="Phân bố ngũ hành">
                {HANH_LIST.map((h) => (
                  <div key={h} role="listitem" className="flex items-center gap-3 text-sm">
                    <span className="w-12">{h}</span>
                    <span className="flex-1 h-3 bg-ink rounded"><span className="block h-3 rounded" style={{ width: `${(data.batTu.count[h] / data.batTu.total) * 100}%`, background: HANH_MAU[h] }} /></span>
                    <span className="w-6 text-right">{data.batTu.count[h]}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-moon mt-3">
                {data.batTu.missing.length ? `Trong các Can và Chi ở trên, chưa thấy hành ${data.batTu.missing.join(', ')}. ` : 'Cả năm hành đều có mặt. '}
                {data.batTu.strong.length ? `Hành ${data.batTu.strong.join(', ')} xuất hiện nhiều nhất. ` : ''}
                Cách đếm chỉ tính Can và Chi hiển thị, chưa tính tàng can; người xem Bát tự chuyên sâu còn xét nhiều yếu tố khác.
              </p>
            </section>

            {data.tuVi ? (
              <section style={{ breakInside: 'avoid' }}>
                <h2 className="font-display font-bold text-xl mb-1">Lá số Tử vi</h2>
                <p className="text-sm text-moon mb-3">Mệnh chủ: {data.tuVi.menhChu}. Thân chủ: {data.tuVi.thanChu}. Can chi: {data.tuVi.canChi}.</p>
                <div className="grid grid-cols-4 border-t border-l border-ink-line text-xs">
                  {GRID.flat().map((chi, i) => {
                    if (chi === null) return i === 5 ? (
                      <div key={i} className="col-span-2 row-span-2 border-r border-b border-ink-line p-3 flex flex-col justify-center items-center text-center">
                        <b className="text-sm">{profile.name}</b><span className="text-moon">{profile.dd}/{profile.mm}/{profile.yyyy}</span><span className="text-moon">{data.tuVi.cuc}</span>
                      </div>) : null;
                    const pl = data.tuVi.palaces.find((x) => x.chi === chi);
                    return (
                      <div key={chi} className="border-r border-b border-ink-line p-2 min-h-[6.5rem]">
                        <div className="flex justify-between text-moon"><span>{pl.canChi}</span>{pl.isBody && <b className="text-lich">Thân</b>}</div>
                        <p className="font-semibold text-parchment text-[13px] mt-0.5">{pl.ten}</p>
                        {pl.sao.length === 0 ? <p className="text-moon mt-1">Vô chính diệu</p> : pl.sao.map((s) => <p key={s.ten} className="mt-1">{s.ten}{s.sang ? <span className="text-moon"> ({s.sang})</span> : ''}</p>)}
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-moon mt-3">Lá số lập theo phương pháp Tử vi Đẩu số, hiển thị các chính tinh và độ sáng. Chưa gồm phụ tinh và vận hạn.</p>
              </section>
            ) : <p className="text-sm text-moon">Thêm giờ sinh vào hồ sơ để có lá số Tử vi.</p>}

            <footer className="border-t border-ink-line mt-8 pt-4 text-xs text-moon">
              Nội dung mang tính tham khảo, chiêm nghiệm; không phải lời khẳng định khoa học và không thay thế tư vấn y tế, tài chính, pháp lý. Lập bởi TriMenh.com{brand ? `, gửi bởi ${brand.name}` : ''}.
            </footer>
          </article>
        )}
      </main>
    </>
  );
}

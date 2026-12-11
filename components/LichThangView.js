import Head from 'next/head';
import Link from 'next/link';
import Header from './Header';
import Footer from './Footer';
import Breadcrumb from './Breadcrumb';
import SidebarTools from './SidebarTools';
import MiniCalendar from './MiniCalendar';
import AdSlot from './AdSlot';
import FaqSection from './FaqSection';
import { isOutsideMonthWindow } from '../lib/indexWindow';

const pad = (n) => String(n).padStart(2, '0');
const dayHref = (d, mm, yyyy) => `/doi-lich-am-duong/ngay-${pad(d)}-thang-${pad(mm)}-nam-${yyyy}`;
const monthHref = (mm, yyyy) => `/doi-lich-am-duong/lich-am-thang-${mm}-nam-${yyyy}`;

export default function LichThangView({ data }) {
  const { mm, yyyy, soNgay, days, mung1, ram, tietKhi, soHoangDao, namAm, le } = data;
  const prev = mm === 1 ? { mm: 12, yyyy: yyyy - 1 } : { mm: mm - 1, yyyy };
  const next = mm === 12 ? { mm: 1, yyyy: yyyy + 1 } : { mm: mm + 1, yyyy };
  const title = `Lịch âm tháng ${mm} năm ${yyyy}: đủ ${soNgay} ngày dương, âm, Can Chi`;
  const m1 = mung1.map((x) => `${x.d}/${mm}/${yyyy} là mùng 1 tháng ${x.thang}${x.leap ? ' nhuận' : ''} âm lịch`).join('; ');
  const r = ram.map((x) => `${x.d}/${mm} (rằm tháng ${x.thang}${x.leap ? ' nhuận' : ''})`).join(', ');
  const desc = `Lịch âm tháng ${mm}/${yyyy}: ${m1 || 'tra ngày âm, Can Chi, ngày Hoàng đạo và Hắc đạo cho từng ngày'}. Có ${soHoangDao} ngày Hoàng đạo, ${soNgay - soHoangDao} ngày Hắc đạo.`;
  const faqs = [
    { q: `Tháng ${mm} năm ${yyyy} dương lịch ứng với tháng mấy âm lịch?`, a: `Tháng ${mm}/${yyyy} dương lịch nằm trong năm âm lịch ${namAm[0]}${namAm[1] !== namAm[0] ? ` và ${namAm[1]}` : ''}. ${m1 ? `Cụ thể, ${m1}.` : ''}` },
    { q: `Tháng ${mm}/${yyyy} có bao nhiêu ngày Hoàng đạo?`, a: `Theo cách tính của TriMenh (dựa trên Trực của từng ngày), tháng ${mm}/${yyyy} có ${soHoangDao} ngày Hoàng đạo và ${soNgay - soHoangDao} ngày Hắc đạo. Đây là đánh giá chung, chưa xét tuổi và công việc cụ thể.` },
    { q: `Rằm trong tháng ${mm}/${yyyy} là ngày nào?`, a: r ? `Ngày rằm (15 âm lịch) rơi vào ${r}.` : 'Tháng dương lịch này không có ngày rằm nào theo bảng trên.' }
  ];
  const outside = isOutsideMonthWindow(mm, yyyy);

  return (
    <>
      <Head>
        {outside && <meta name="robots" content="noindex, follow" />}
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
      </Head>
      <Header />
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 sm:py-12 grid lg:grid-cols-[minmax(0,1fr)_280px] gap-8">
        <main className="min-w-0 space-y-6">
          <Breadcrumb trail={[{ label: 'Lịch & Ngày Tốt', href: '/lich-ngay-tot' }, { label: 'Đổi lịch âm dương', href: '/doi-lich-am-duong' }]} current={`Lịch âm tháng ${mm}/${yyyy}`} />
          <h1 className="font-display font-bold leading-tight text-parchment">Lịch âm tháng {mm} năm {yyyy}</h1>
          <p className="text-moon leading-relaxed max-w-2xl">
            Tháng {mm}/{yyyy} dương lịch có {soNgay} ngày, thuộc năm âm lịch {namAm.join(' và ')}. {m1 ? `${m1.charAt(0).toUpperCase()}${m1.slice(1)}. ` : ''}Trong tháng có {soHoangDao} ngày Hoàng đạo và {soNgay - soHoangDao} ngày Hắc đạo.
          </p>

          <nav aria-label="Chuyển tháng" className="flex flex-wrap gap-3 text-sm">
            <Link href={monthHref(prev.mm, prev.yyyy)} className="text-lich underline">← Lịch âm tháng {prev.mm}/{prev.yyyy}</Link>
            <Link href={monthHref(next.mm, next.yyyy)} className="text-lich underline">Lịch âm tháng {next.mm}/{next.yyyy} →</Link>
            <Link href={`/doi-lich-am-duong/ngay-01-thang-${pad(mm)}-nam-${yyyy}`} className="text-lich underline">Đổi lịch ngày 1/{mm}/{yyyy}</Link>
          </nav>

          <MiniCalendar dd={1} mm={mm} yyyy={yyyy} basePath="/doi-lich-am-duong" showQuality />

          <section className="mystic-card p-5" aria-labelledby="h-bang-ngay">
            <h2 id="h-bang-ngay" className="font-display font-bold text-parchment mb-3">Bảng ngày âm, Can Chi tháng {mm}/{yyyy}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[520px]">
                <thead><tr className="text-left text-moon"><th className="py-2 pr-3 font-medium">Dương lịch</th><th className="py-2 pr-3 font-medium">Thứ</th><th className="py-2 pr-3 font-medium">Âm lịch</th><th className="py-2 pr-3 font-medium">Ngày</th><th className="py-2 font-medium">Loại ngày</th></tr></thead>
                <tbody>
                  {days.map((x) => (
                    <tr key={x.d} className="border-t border-ink-line align-top">
                      <td className="py-2 pr-3"><Link href={dayHref(x.d, mm, yyyy)} className="text-lich underline">{pad(x.d)}/{pad(mm)}</Link></td>
                      <td className="py-2 pr-3">{x.thu}</td>
                      <td className="py-2 pr-3">{x.am}</td>
                      <td className="py-2 pr-3">{x.canChi}</td>
                      <td className="py-2"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${x.good ? 'bg-[#E3F4E9] text-[#0E4D39]' : 'bg-[#FFF1D6] text-[#8A5A00]'}`}>{x.good ? 'Hoàng đạo' : 'Hắc đạo'}</span>{x.le.length ? <span className="block text-xs text-moon mt-0.5">{x.le.join('; ')}</span> : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mystic-card p-5" aria-labelledby="h-moc">
            <h2 id="h-moc" className="font-display font-bold text-parchment mb-3">Mốc đáng chú ý trong tháng</h2>
            <ul className="space-y-1.5 text-[15px] text-parchment/90">
              {mung1.map((x) => <li key={`m${x.d}`}>Mùng 1 tháng {x.thang}{x.leap ? ' nhuận' : ''} âm lịch: {x.d}/{mm}/{yyyy}.</li>)}
              {ram.map((x) => <li key={`r${x.d}`}>Rằm tháng {x.thang}{x.leap ? ' nhuận' : ''} âm lịch: {x.d}/{mm}/{yyyy}.</li>)}
              {tietKhi.map((t) => <li key={`t${t.d}`}>Vào tiết {t.ten}: {t.d}/{mm}/{yyyy}.</li>)}
              {le.filter((x) => !x.ten.every((n) => n.startsWith('Mùng 1 âm') || n.startsWith('Ngày Rằm'))).map((x) => <li key={`l${x.d}`}>{x.d}/{mm}: {x.ten.filter((n) => !n.startsWith('Mùng 1 âm') && !n.startsWith('Ngày Rằm')).join('; ')}.</li>)}
            </ul>
            <p className="text-xs text-moon mt-3">Ngày vào tiết khí tính theo kinh độ mặt trời tại một thời điểm cố định trong ngày (giờ Việt Nam), nên có thể lệch một ngày so với lịch dùng thời điểm chính xác đến giờ và phút. Loại ngày Hoàng đạo, Hắc đạo xác định theo Trực, mang tính tham khảo.</p>
          </section>

          <AdSlot label="Ad slot — lịch âm tháng" slim />
          <p className="text-sm text-moon">Cần đổi một ngày cụ thể? Dùng <Link href="/doi-lich-am-duong" className="text-lich underline">công cụ đổi lịch âm dương</Link>, hoặc xem <Link href="/xem-ngay-tot" className="text-lich underline">ngày tốt</Link> và <Link href="/gio-hoang-dao" className="text-lich underline">giờ Hoàng đạo</Link>.</p>
          <FaqSection faqs={faqs} />
          <p className="text-xs text-moon text-center">Nội dung mang tính tham khảo, chiêm nghiệm dân gian, không thay thế quyết định cá nhân.</p>
        </main>
        <SidebarTools seed={`lich-thang-${mm}-${yyyy}`} />
      </div>
      <Footer />
    </>
  );
}

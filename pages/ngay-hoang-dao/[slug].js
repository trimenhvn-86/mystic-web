import Head from 'next/head';
import { validDate } from '../../lib/slugGuard';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import Header from '../../components/Header';
import Breadcrumb from '../../components/Breadcrumb';
import Footer from '../../components/Footer';
import SidebarTools from '../../components/SidebarTools';
import AdSlot from '../../components/AdSlot';
import CalendarImageCard from '../../components/CalendarImageCard';
import MiniCalendar from '../../components/MiniCalendar';
import HubDayLinks from '../../components/HubDayLinks';
import { convertSolar2Lunar, getCanChiNam, getCanChiNgay, jdFromDate, jdToDate } from '../../lib/lunar';
import { getTruc, getSao28, getSuggestedActivities, getLoaiNgay } from '../../lib/dayQuality';
import { getGioHoangDao } from '../../lib/gioHoangDao';
import { getNapAmByCanChi } from '../../lib/nguHanh';
import { getDayRating } from '../../lib/dayRating';
import { getVietnamNow } from '../../lib/vnDate';
import FaqSection from '../../components/FaqSection';
import HubContentPreview from '../../components/HubContentPreview';
import { getHubContentPreview } from '../../lib/content';
import { FAQ_NGAY_HOANG_DAO } from '../../content/faq-data';

const SLUG_RE = /^ngay-(\d{1,2})-thang-(\d{1,2})-nam-(\d{4})$/;

function pad(n) { return String(n).padStart(2, '0'); }

export async function getStaticPaths() {
  const paths = [];
  const today = getVietnamNow();
  for (let i = -5; i <= 25; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    paths.push({ params: { slug: `ngay-${pad(d.getDate())}-thang-${pad(d.getMonth() + 1)}-nam-${d.getFullYear()}` } });
  }
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const m = params.slug.match(SLUG_RE);
  if (!m) return { notFound: true };
  const [, dd, mm, yyyy] = m.map(Number);
  if (!validDate(dd, mm, yyyy, 2020, 2040)) return { notFound: true };

  const lunar = convertSolar2Lunar(dd, mm, yyyy);
  const canChiNam = getCanChiNam(lunar.year);
  const canChiNgay = getCanChiNgay(dd, mm, yyyy);
  const truc = getTruc(dd, mm, yyyy, lunar.month);
  const sao = getSao28(dd, mm, yyyy);
  const loaiNgay = getLoaiNgay(sao);
  const activities = getSuggestedActivities(truc);
  const gioHoangDao = getGioHoangDao(dd, mm, yyyy);
  const napAmNgay = getNapAmByCanChi(canChiNgay);
  const rating = getDayRating(truc);
  const preview = await getHubContentPreview('lich-ngay-tot');
  const jd = jdFromDate(dd, mm, yyyy);
  const [prevDd, prevMm, prevYyyy] = jdToDate(jd - 1);
  const [nextDd, nextMm, nextYyyy] = jdToDate(jd + 1);

  return {
    props: {
      dd, mm, yyyy, lunar, canChiNam, canChiNgay, truc, sao, loaiNgay, activities, gioHoangDao, napAmNgay, rating,
      prevDate: { dd: prevDd, mm: prevMm, yyyy: prevYyyy },
      nextDate: { dd: nextDd, mm: nextMm, yyyy: nextYyyy },
      ...preview
    },
    revalidate: 2592000
  };
}

export default function NgayHoangDaoResult({ dd, mm, yyyy, lunar, canChiNam, canChiNgay, truc, sao, loaiNgay, activities, gioHoangDao, napAmNgay, rating, prevDate, nextDate, dictionaryPreview, guidePreview }) {
  const isGoodDay = activities.isGoodDay;
  const title = isGoodDay
    ? `Ngày ${dd}/${mm}/${yyyy} LÀ Ngày Hoàng Đạo`
    : `Ngày ${dd}/${mm}/${yyyy} KHÔNG phải Ngày Hoàng Đạo`;
  const desc = `Ngày ${dd}/${mm}/${yyyy} (Âm lịch ${lunar.day}/${lunar.month}/${lunar.year}) ${isGoodDay ? 'là' : 'không phải'} ngày Hoàng đạo. Trực ${truc}, Sao ${sao}, loại ngày ${loaiNgay}, mức độ phù hợp ${rating.score}/100.`;
  const summary = `Ngày ${dd}/${mm}/${yyyy} (Âm lịch ${lunar.day}/${lunar.month}${lunar.leap ? ' nhuận' : ''}/${lunar.year}) ${isGoodDay ? `là ngày Hoàng đạo với Trực ${truc}, phù hợp cho ${activities.nenLam.slice(0, 2).join(', ').toLowerCase()}` : `không phải ngày Hoàng đạo, nên cân nhắc tránh ${activities.kiengKy.slice(0, 2).join(', ').toLowerCase()}`}.`;

  return (
    <>
      <Head>
        <meta name="robots" content="noindex, follow" />
        <title>{`${title} — TriMenh`}</title>
        <meta name="description" content={desc} />
      </Head>
      <Header />
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 sm:py-12 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10 lg:gap-14">
        <main className="min-w-0 max-w-3xl w-full mx-auto lg:mx-0">
        <Breadcrumb trail={[{ label: 'Lịch & Ngày Tốt', href: '/lich-ngay-tot' }, { label: 'Ngày Hoàng đạo', href: '/ngay-hoang-dao' }]} current={`Ngày ${dd}/${mm}/${yyyy}`} />
        <h1 className={`font-display font-bold text-3xl sm:text-4xl leading-tight mb-4 ${isGoodDay ? 'text-jade' : 'text-vermilion'}`}>{title}</h1>
        <p className="text-moon max-w-2xl mb-8 leading-relaxed">{summary}</p>

        <div className="grid md:grid-cols-[340px_1fr] gap-6 items-start">
          <CalendarImageCard dd={dd} mm={mm} yyyy={yyyy} />

          <div className="space-y-6 min-w-0">
            {/* Danh gia nhanh */}
            <div className="mystic-card p-6">
              <div className="flex items-center gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span key={i} className={i <= rating.stars ? 'text-gold' : 'text-ink-line'}>★</span>
                ))}
              </div>
              <p className="font-display text-xl text-gold-soft mb-1">{rating.label}</p>
              <p className="text-sm text-moon">Mức độ phù hợp: <strong className="text-parchment">{rating.score}/100</strong> (chỉ số nội bộ TriMenh, tổng hợp từ Trực, Sao, Ngũ hành)</p>
            </div>

            {/* Vi sao la hoang dao */}
            <div className="mystic-card p-6">
              <h2 className="font-display text-parchment mb-3">Vì sao {isGoodDay ? 'là' : 'không phải'} ngày Hoàng Đạo?</h2>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <p className="text-moon">Loại ngày: <strong className="text-parchment">{loaiNgay}</strong></p>
                <p className="text-moon">Sao: <strong className="text-parchment">{sao}</strong></p>
                <p className="text-moon">Trực: <strong className="text-parchment">{truc}</strong></p>
                {napAmNgay && <p className="text-moon">Ngũ hành: <strong className="text-parchment">{napAmNgay.napAm}</strong></p>}
              </div>
            </div>

            <MiniCalendar dd={dd} mm={mm} yyyy={yyyy} basePath="/ngay-hoang-dao" showQuality />

            {/* Gio hoang dao */}
            <div className="mystic-card p-6">
              <h2 className="font-display text-parchment mb-3">Giờ Hoàng Đạo trong ngày</h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {gioHoangDao.map((g) => (
                  <div key={g.chi} className="flex items-center justify-between bg-ink-soft rounded-md px-4 py-2.5 border border-ink-line">
                    <span className="text-gold-soft font-display">Giờ {g.chi}</span>
                    <span className="text-moon text-sm">{g.khung}</span>
                  </div>
                ))}
              </div>
            </div>

            <AdSlot label="Ad slot — ngày hoàng đạo" />

            {/* Nen lam / kieng ky */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="mystic-card p-5 border-jade/30">
                <p className="text-jade font-semibold mb-2">Nên làm</p>
                <ul className="text-sm space-y-1 text-parchment/85">
                  {activities.nenLam.map((v) => <li key={v}>✓ {v}</li>)}
                </ul>
              </div>
              <div className="mystic-card p-5 border-vermilion/30">
                <p className="text-vermilion font-semibold mb-2">Nên tránh</p>
                <ul className="text-sm space-y-1 text-parchment">
                  {activities.kiengKy.map((v) => <li key={v}>✗ {v}</li>)}
                </ul>
              </div>
            </div>

            <HubDayLinks dd={dd} mm={mm} yyyy={yyyy} exclude="ngay-hoang-dao" />

            <div className="flex flex-wrap gap-3 text-sm">
              <Link href={`/ngay-hoang-dao/ngay-${pad(prevDate.dd)}-thang-${pad(prevDate.mm)}-nam-${prevDate.yyyy}`} className="text-moon hover:text-gold-soft">← Ngày trước</Link>
              <Link href={`/ngay-hoang-dao/ngay-${pad(nextDate.dd)}-thang-${pad(nextDate.mm)}-nam-${nextDate.yyyy}`} className="text-moon hover:text-gold-soft">Ngày sau →</Link>
            </div>

            <FaqSection faqs={FAQ_NGAY_HOANG_DAO} />
            <HubContentPreview dictionaryPreview={dictionaryPreview} guidePreview={guidePreview} />
          </div>
        </div>

        <p className="text-xs text-moon mt-8 text-center">
          Nội dung mang tính tham khảo, chiêm nghiệm dân gian — không thay thế quyết định cá nhân.
        </p>
      </main>
        <SidebarTools seed="ngay-hoang-dao-slug" />
      </div>
      <Footer />
    </>
  );
}

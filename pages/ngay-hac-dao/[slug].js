import Head from 'next/head';
import { validDate } from '../../lib/slugGuard';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import Header from '../../components/Header';
import Breadcrumb from '../../components/Breadcrumb';
import Footer from '../../components/Footer';
import SidebarTools from '../../components/SidebarTools';
import AdSlot from '../../components/AdSlot';
import CalendarImageCard from '../../components/CalendarImageCard';
import MiniCalendar from '../../components/MiniCalendar';
import HubDayLinks from '../../components/HubDayLinks';
import { convertSolar2Lunar, getCanChiNam, getCanChiNgay, jdFromDate, jdToDate } from '../../lib/lunar';
import { getTruc, getSao28, getSuggestedActivities } from '../../lib/dayQuality';
import { getDayRating } from '../../lib/dayRating';
import { getVietnamNow } from '../../lib/vnDate';
import FaqSection from '../../components/FaqSection';
import HubContentPreview from '../../components/HubContentPreview';
import { getHubContentPreview } from '../../lib/content';
import { FAQ_NGAY_HAC_DAO } from '../../content/faq-data';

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

// Tim ngay Hoang dao gan nhat (trong vong 14 ngay tiep theo) de goi y thay the
function findNextGoodDay(dd, mm, yyyy) {
  const startJd = jdFromDate(dd, mm, yyyy);
  for (let i = 1; i <= 14; i++) {
    const [d2, m2, y2] = jdToDate(startJd + i);
    const lunar2 = convertSolar2Lunar(d2, m2, y2);
    const truc2 = getTruc(d2, m2, y2, lunar2.month);
    const act2 = getSuggestedActivities(truc2);
    if (act2.isGoodDay) return { dd: d2, mm: m2, yyyy: y2 };
  }
  return null;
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
  const activities = getSuggestedActivities(truc);
  const rating = getDayRating(truc);
  const nextGoodDay = activities.isGoodDay ? null : findNextGoodDay(dd, mm, yyyy);
  const preview = await getHubContentPreview('lich-ngay-tot');
  const jd = jdFromDate(dd, mm, yyyy);
  const [prevDd, prevMm, prevYyyy] = jdToDate(jd - 1);
  const [nextDd, nextMm, nextYyyy] = jdToDate(jd + 1);

  return {
    props: {
      dd, mm, yyyy, lunar, canChiNam, canChiNgay, truc, sao, activities, rating, nextGoodDay,
      prevDate: { dd: prevDd, mm: prevMm, yyyy: prevYyyy },
      nextDate: { dd: nextDd, mm: nextMm, yyyy: nextYyyy },
      ...preview
    },
    revalidate: 2592000
  };
}

export default function NgayHacDaoResult({ dd, mm, yyyy, lunar, canChiNam, canChiNgay, truc, sao, activities, rating, nextGoodDay, prevDate, nextDate, dictionaryPreview, guidePreview }) {
  const isBadDay = !activities.isGoodDay;
  const title = isBadDay
    ? `Ngày ${dd}/${mm}/${yyyy} LÀ Ngày Hắc Đạo`
    : `Ngày ${dd}/${mm}/${yyyy} KHÔNG phải Ngày Hắc Đạo`;
  const desc = `Ngày ${dd}/${mm}/${yyyy} (Âm lịch ${lunar.day}/${lunar.month}/${lunar.year}) ${isBadDay ? 'là' : 'không phải'} ngày Hắc đạo. Trực ${truc}, Sao ${sao}.`;
  const summary = `Ngày ${dd}/${mm}/${yyyy} (Âm lịch ${lunar.day}/${lunar.month}${lunar.leap ? ' nhuận' : ''}/${lunar.year}), năm ${canChiNam}, ${isBadDay ? `là ngày Hắc đạo với Trực ${truc}, nên cân nhắc tránh ${activities.kiengKy.slice(0, 2).join(', ').toLowerCase()}` : `thực ra là ngày Hoàng đạo với Trực ${truc}, phù hợp cho ${activities.nenLam.slice(0, 2).join(', ').toLowerCase()}`}.`;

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
        <Breadcrumb trail={[{ label: 'Lịch & Ngày Tốt', href: '/lich-ngay-tot' }, { label: 'Ngày Hắc đạo', href: '/ngay-hac-dao' }]} current={`Ngày ${dd}/${mm}/${yyyy}`} />
        <h1 className={`font-display font-bold text-3xl sm:text-4xl leading-tight mb-4 ${isBadDay ? 'text-vermilion' : 'text-jade'}`}>{title}</h1>
        <p className="text-moon max-w-2xl mb-8 leading-relaxed">{summary}</p>

        <div className="grid md:grid-cols-[340px_1fr] gap-6 items-start">
          <CalendarImageCard dd={dd} mm={mm} yyyy={yyyy} />

          <div className="space-y-6 min-w-0">
            <div className="mystic-card p-6">
              <div className="flex items-center gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span key={i} className={i <= rating.stars ? 'text-gold' : 'text-ink-line'}>★</span>
                ))}
              </div>
              <p className={`font-display text-xl mb-1 ${isBadDay ? 'text-vermilion' : 'text-jade'}`}>{rating.label}</p>
              <p className="text-sm text-moon">Năm {canChiNam} — Ngày {canChiNgay} — Trực <strong className="text-parchment">{truc}</strong> — Sao <strong className="text-parchment">{sao}</strong></p>
            </div>

            <MiniCalendar dd={dd} mm={mm} yyyy={yyyy} basePath="/ngay-hac-dao" showQuality />

            {isBadDay ? (
              <div className="mystic-card p-6 border-vermilion/30">
                <p className="text-vermilion font-semibold mb-2">Nên tránh trong hôm nay</p>
                <ul className="text-sm space-y-1 text-parchment/85">
                  {activities.kiengKy.map((v) => <li key={v}>✗ {v}</li>)}
                </ul>
                {nextGoodDay && (
                  <p className="text-sm text-moon mt-4 pt-4 mystic-divider">
                    Ngày Hoàng Đạo gần nhất:{' '}
                    <Link href={`/ngay-hoang-dao/ngay-${pad(nextGoodDay.dd)}-thang-${pad(nextGoodDay.mm)}-nam-${nextGoodDay.yyyy}`} className="text-gold-soft hover:underline">
                      {pad(nextGoodDay.dd)}/{pad(nextGoodDay.mm)}/{nextGoodDay.yyyy}
                    </Link>
                  </p>
                )}
              </div>
            ) : (
              <div className="mystic-card p-6 border-jade/30">
                <p className="text-jade font-semibold mb-2">Đây thực ra là ngày Hoàng Đạo — có thể làm</p>
                <ul className="text-sm space-y-1 text-parchment/85">
                  {activities.nenLam.map((v) => <li key={v}>✓ {v}</li>)}
                </ul>
                <Link href={`/ngay-hoang-dao/ngay-${pad(dd)}-thang-${pad(mm)}-nam-${yyyy}`} className="inline-block text-sm text-gold-soft hover:underline mt-4">
                  Xem chi tiết ngày Hoàng đạo này →
                </Link>
              </div>
            )}

            <AdSlot label="Ad slot — ngày hắc đạo" />

            <HubDayLinks dd={dd} mm={mm} yyyy={yyyy} exclude="ngay-hac-dao" />

            <div className="flex flex-wrap gap-3 text-sm">
              <Link href={`/ngay-hac-dao/ngay-${pad(prevDate.dd)}-thang-${pad(prevDate.mm)}-nam-${prevDate.yyyy}`} className="text-moon hover:text-gold-soft">← Ngày trước</Link>
              <Link href={`/ngay-hac-dao/ngay-${pad(nextDate.dd)}-thang-${pad(nextDate.mm)}-nam-${nextDate.yyyy}`} className="text-moon hover:text-gold-soft">Ngày sau →</Link>
            </div>

            <FaqSection faqs={FAQ_NGAY_HAC_DAO} />
            <HubContentPreview dictionaryPreview={dictionaryPreview} guidePreview={guidePreview} />
          </div>
        </div>

        <p className="text-xs text-moon mt-8 text-center">
          Nội dung mang tính tham khảo, chiêm nghiệm dân gian — không thay thế quyết định cá nhân.
        </p>
      </main>
        <SidebarTools seed="ngay-hac-dao-slug" />
      </div>
      <Footer />
    </>
  );
}

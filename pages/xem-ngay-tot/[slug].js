import Head from 'next/head';
import { validDate } from '../../lib/slugGuard';
import { isOutsideIndexWindow } from '../../lib/indexWindow';
import Link from 'next/link';
import { Sparkles, ThumbsUp, ThumbsDown, HelpCircle } from 'lucide-react';
import Header from '../../components/Header';
import Breadcrumb from '../../components/Breadcrumb';
import Footer from '../../components/Footer';
import ResultTabs from '../../components/ResultTabs';
import LucNhamPicker from '../../components/LucNhamPicker';
import DayCalendarSheet from '../../components/DayCalendarSheet';
import MauSoHomNay from '../../components/MauSoHomNay';
import HubContentPreview from '../../components/HubContentPreview';
import SidebarTools from '../../components/SidebarTools';
import MiniCalendar from '../../components/MiniCalendar';
import HubDayLinks from '../../components/HubDayLinks';
import FaqSection from '../../components/FaqSection';
import { convertSolar2Lunar, getCanChiNam, getCanChiNgay, jdFromDate, jdToDate } from '../../lib/lunar';
import { getTruc, getSao28, getSuggestedActivities, getDecisionAssistant } from '../../lib/dayQuality';
import { getGioHoangDao } from '../../lib/gioHoangDao';
import { getNgayKhongMinh } from '../../lib/khongMinh';
import { getNapAmByCanChi } from '../../lib/nguHanh';
import { getHubContentPreview } from '../../lib/content';
import { getVietnamNow } from '../../lib/vnDate';
import { FAQ_NGAY_TOT } from '../../content/faq-data';

const SLUG_RE = /^ngay-(\d{1,2})-thang-(\d{1,2})-nam-(\d{4})$/;

function pad(n) { return String(n).padStart(2, '0'); }

function parseSlug(slug) {
  const m = slug.match(SLUG_RE);
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  return { dd: Number(dd), mm: Number(mm), yyyy: Number(yyyy) };
}

export async function getStaticPaths() {
  const paths = [];
  const today = getVietnamNow();
  for (let i = -5; i <= 25; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    paths.push({ params: { slug: `ngay-${dd}-thang-${mm}-nam-${yyyy}` } });
  }
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const parsed = parseSlug(params.slug);
  if (!parsed) return { notFound: true };
  const { dd, mm, yyyy } = parsed;
  if (!validDate(dd, mm, yyyy, 2020, 2040)) return { notFound: true };

  const lunar = convertSolar2Lunar(dd, mm, yyyy);
  const canChiNam = getCanChiNam(lunar.year);
  const canChiNgay = getCanChiNgay(dd, mm, yyyy);
  const truc = getTruc(dd, mm, yyyy, lunar.month);
  const sao = getSao28(dd, mm, yyyy);
  const activities = getSuggestedActivities(truc);
  const gioHoangDao = getGioHoangDao(dd, mm, yyyy);
  const khongMinh = getNgayKhongMinh(lunar.day, lunar.month);
  const napAmNgay = getNapAmByCanChi(canChiNgay);
  const decisionAssistant = getDecisionAssistant(activities.isGoodDay, khongMinh?.tot, gioHoangDao[0]?.chi);
  const preview = await getHubContentPreview('lich-ngay-tot');

  const jd = jdFromDate(dd, mm, yyyy);
  const [prevDd, prevMm, prevYyyy] = jdToDate(jd - 1);
  const [nextDd, nextMm, nextYyyy] = jdToDate(jd + 1);

  return {
    props: {
      dd, mm, yyyy, lunar, canChiNam, canChiNgay, truc, sao, activities, gioHoangDao, khongMinh, napAmNgay, decisionAssistant,
      prevDate: { dd: prevDd, mm: prevMm, yyyy: prevYyyy },
      nextDate: { dd: nextDd, mm: nextMm, yyyy: nextYyyy },
      ...preview
    },
    revalidate: 604800
  };
}

export default function NgayTotXauResult({ dd, mm, yyyy, lunar, canChiNam, canChiNgay, truc, sao, activities, gioHoangDao, khongMinh, napAmNgay, decisionAssistant, prevDate, nextDate, dictionaryPreview, guidePreview }) {
  const verdict = activities.isGoodDay ? 'ngày Hoàng đạo (tốt)' : 'ngày Hắc đạo (xấu)';
  const title = `Ngày ${dd}/${mm}/${yyyy}: ${activities.isGoodDay ? 'Hoàng đạo, ngày tốt' : 'Hắc đạo, ngày xấu'} — giờ đẹp, nên làm gì?`;
  const gioTop = gioHoangDao.slice(0, 3).map((g) => `${g.chi} (${g.khung})`).join(', ');
  const nenTop = activities.nenLam.slice(0, 2).join(', ').toLowerCase();
  const kiengTop = activities.kiengKy.slice(0, 2).join(', ').toLowerCase();
  const desc = `Ngày ${dd}/${mm}/${yyyy} (âm lịch ${lunar.day}/${lunar.month}${lunar.leap ? ' nhuận' : ''}) là ${verdict}, Trực ${truc}. Giờ đẹp: ${gioTop}. ${activities.isGoodDay ? `Nên: ${nenTop}.` : `Nên tránh: ${kiengTop}.`} Xem đủ giờ Hoàng đạo, Khổng Minh, Lục Nhâm.`;
  const summary = `Ngày ${dd}/${mm}/${yyyy} (Âm lịch ${lunar.day}/${lunar.month}${lunar.leap ? ' nhuận' : ''}/${lunar.year}) là ${activities.isGoodDay ? `ngày Hoàng đạo, Trực ${truc}, thuận lợi cho ${activities.nenLam.slice(0, 2).join(', ').toLowerCase()}` : `ngày Hắc đạo, Trực ${truc}, nên cân nhắc tránh ${activities.kiengKy.slice(0, 2).join(', ').toLowerCase()}`}.`;

  const tabs = [
    {
      key: 'xuat-hanh',
      label: 'Xuất hành',
      content: (
        <div className="space-y-3">
          <h2 className="sr-only">Ngày xuất hành theo Khổng Minh</h2>
          <p className="text-moon text-sm">Theo Khổng Minh, ngày này là ngày <strong className="text-gold-soft">{khongMinh?.ten}</strong>:</p>
          <p className={khongMinh?.tot ? 'text-jade' : 'text-vermilion'}>
            {khongMinh?.tot ? 'Nên xuất hành, cầu tài trong ngày này.' : 'Không nên xuất hành xa hoặc cầu tài lớn trong ngày này.'}
          </p>
          <p className="text-sm text-parchment">{khongMinh?.luanGiai}</p>
          <p className="text-xs text-moon pt-2">Xem chi tiết đầy đủ ở tab &quot;Khổng Minh&quot; và tính giờ cụ thể ở tab &quot;Lục Nhâm&quot;.</p>
        </div>
      )
    },
    {
      key: 'khong-minh',
      label: 'Khổng Minh',
      content: (
        <div className="space-y-3">
          <h2 className="sr-only">Ngày xuất hành theo Khổng Minh</h2>
          <div className={`rounded-md border p-4 ${khongMinh?.tot ? 'border-jade/40 bg-jade/5' : 'border-vermilion/40 bg-vermilion/5'}`}>
            <p className="flex items-center gap-2 mb-2">
              <span className="font-display text-xl text-gold-soft">Ngày {khongMinh?.ten}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${khongMinh?.tot ? 'text-jade border border-jade/40' : 'text-vermilion border border-vermilion/40'}`}>
                {khongMinh?.tot ? 'Tốt' : 'Xấu'}
              </span>
            </p>
            <p className="text-sm text-parchment/90">{khongMinh?.luanGiai}</p>
          </div>
          <p className="text-xs text-moon">
            * Theo tài liệu &quot;Ngày tốt xuất hành của Cụ Khổng Minh&quot; (ngày âm lịch, áp dụng mọi năm) — mang tính tham khảo, chiêm nghiệm dân gian.
          </p>
        </div>
      )
    },
    {
      key: 'luc-nham',
      label: 'Lục Nhâm',
      content: (
        <div>
          <h2 className="sr-only">Giờ xuất hành theo Lục Nhâm</h2>
          <LucNhamPicker lunarDay={lunar.day} lunarMonth={lunar.month} />
        </div>
      )
    },
    {
      key: 'nen-lam',
      label: 'Nên làm',
      content: (
        <div>
          <h2 className="sr-only">Việc nên làm trong ngày</h2>
          <ul className="list-disc pl-5 space-y-1">
            {activities.nenLam.map((v) => <li key={v}>{v}</li>)}
          </ul>
        </div>
      )
    },
    {
      key: 'kieng-ky',
      label: 'Kiêng kỵ',
      content: (
        <div>
          <h2 className="sr-only">Việc nên tránh trong ngày</h2>
          <ul className="list-disc pl-5 space-y-1">
            {activities.kiengKy.map((v) => <li key={v}>{v}</li>)}
          </ul>
        </div>
      )
    }
  ];

  return (
    <>
      <Head>
        {isOutsideIndexWindow(dd, mm, yyyy) && <meta name="robots" content="noindex, follow" />}
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={`https://trimenh.com/api/lich-anh?dd=${dd}&mm=${mm}&yyyy=${yyyy}`} />
      </Head>
      <Header />
      <main className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 sm:py-12">
        <Breadcrumb trail={[{ label: 'Lịch & Ngày Tốt', href: '/lich-ngay-tot' }, { label: 'Xem ngày tốt', href: '/xem-ngay-tot' }]} current={`Ngày ${dd}/${mm}/${yyyy}`} />
        <h1 className="font-display font-bold leading-tight text-parchment mb-2">Ngày {dd}/{mm}/{yyyy}: {activities.isGoodDay ? 'Hoàng đạo' : 'Hắc đạo'}</h1>
        <p className="text-moon max-w-2xl mb-6 leading-relaxed">
          Âm lịch {lunar.day}/{lunar.month}{lunar.leap ? ' nhuận' : ''}/{lunar.year}, ngày {canChiNgay}. Xem thêm:{' '}
          <Link href={`/gio-hoang-dao/ngay-${pad(dd)}-thang-${pad(mm)}-nam-${yyyy}`} className="text-lich underline">giờ Hoàng đạo</Link>,{' '}
          <Link href={`/doi-lich-am-duong/ngay-${pad(dd)}-thang-${pad(mm)}-nam-${yyyy}`} className="text-lich underline">đổi lịch âm dương</Link>.
        </p>

        <div className="grid lg:grid-cols-[1fr_280px] gap-8">
          <div className="space-y-6 min-w-0">
            <div className="grid md:grid-cols-[340px_minmax(0,1fr)] gap-6 items-start">
              <div className="max-w-[340px] w-full mx-auto md:mx-0">
                <DayCalendarSheet dd={dd} mm={mm} yyyy={yyyy} lunar={lunar} canChiNam={canChiNam} canChiNgay={canChiNgay} isGoodDay={activities.isGoodDay} gioHoangDao={gioHoangDao} prevDate={prevDate} nextDate={nextDate} />
              </div>

              <div className="space-y-4 min-w-0">
                <section className="mystic-card p-5" aria-labelledby="h-gio">
                  <h2 id="h-gio" className="font-display font-bold text-parchment mb-3">Giờ Hoàng đạo</h2>
                  <ul className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {gioHoangDao.map((g) => (
                      <li key={g.chi} className="rounded-xl bg-[#F0FAF3] border border-[#CFE8D8] px-3 py-2.5">
                        <p className="font-semibold text-[#0E4D39]">Giờ {g.chi}</p>
                        <p className="text-sm text-moon">{g.khung}</p>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="mystic-card p-5" aria-labelledby="h-tomtat">
                  <h2 id="h-tomtat" className="font-display font-bold text-parchment mb-3">Tóm tắt ngày</h2>
                  <dl className="space-y-3 text-[15px]">
                    <div>
                      <dt className="text-sm text-moon">Theo Trực và Sao (Hoàng đạo, Hắc đạo)</dt>
                      <dd className="text-parchment"><strong>{activities.isGoodDay ? 'Ngày Hoàng đạo' : 'Ngày Hắc đạo'}</strong>, Trực {truc}, Sao {sao}. {activities.isGoodDay ? `Thuận lợi cho ${activities.nenLam.slice(0, 2).join(', ').toLowerCase()}.` : `Nên cân nhắc tránh ${activities.kiengKy.slice(0, 2).join(', ').toLowerCase()}.`}</dd>
                    </div>
                    <div>
                      <dt className="text-sm text-moon">Theo Khổng Minh (xuất hành, cầu tài)</dt>
                      <dd className="text-parchment"><strong>Ngày {khongMinh?.ten}</strong>: {khongMinh?.tot ? 'thuận lợi để xuất hành, cầu tài.' : 'không thuận lợi để đi xa hoặc cầu tài lớn.'}</dd>
                    </div>
                  </dl>
                  <p className="text-xs text-moon mt-3">Hai cách xem này độc lập, nên có thể cho kết luận khác nhau trong cùng một ngày.</p>
                  <p className="text-xs text-moon mt-1">Nạp âm: {napAmNgay?.napAm}.</p>
                </section>
              </div>
            </div>

            <ResultTabs tabs={tabs} />

            <div className="mystic-card p-6">
              <h2 className="font-display text-gold-soft mb-3">Luận giải chi tiết</h2>
              <div className="space-y-3 text-sm leading-relaxed text-parchment/90">
                <p>
                  Ngày {dd}/{mm}/{yyyy} Dương lịch tương ứng {lunar.day}/{lunar.month}{lunar.leap ? ' (nhuận)' : ''}/{lunar.year} Âm lịch,
                  năm {canChiNam}, ngày {canChiNgay}. Ngày mang Trực <strong className="text-gold-soft">{truc}</strong> và
                  Sao <strong className="text-gold-soft">{sao}</strong> trong Nhị Thập Bát Tú, theo cách xem Hoàng đạo, Hắc đạo thì đây là{' '}
                  {activities.isGoodDay ? <span className="text-jade">ngày Hoàng đạo</span> : <span className="text-[#8A5A00]">ngày Hắc đạo</span>}.
                </p>
                <p>
                  Theo một cách xem khác, ngày xuất hành của Khổng Minh, đây là ngày <strong className="text-gold-soft">{khongMinh?.ten}</strong>{' '}
                  — {khongMinh?.tot ? 'thuận lợi cho việc xuất hành và cầu tài' : 'không thuận lợi cho việc xuất hành xa hoặc cầu tài lớn'}.
                  {' '}{khongMinh?.luanGiai}
                </p>
                <p>
                  Nếu cần chọn giờ xuất hành cụ thể trong ngày, nên tham khảo thêm mục Lục Nhâm (tính theo giờ dự định đi) và mục
                  Giờ đẹp (giờ Hoàng đạo cố định trong ngày) để chọn thời điểm phù hợp nhất.
                </p>
                <p className="text-xs text-moon pt-1">
                  Toàn bộ nội dung trên mang tính tham khảo, chiêm nghiệm dân gian theo Lịch Vạn Niên — không thay thế quyết định cá nhân.
                </p>
              </div>
            </div>

            <MiniCalendar dd={dd} mm={mm} yyyy={yyyy} basePath="/xem-ngay-tot" showQuality />

            {napAmNgay && <MauSoHomNay hanh={napAmNgay.hanh} mauHop={napAmNgay.mauHop} />}

            <div className="mystic-card p-6">
              <p className="text-gold-soft font-semibold mb-1">Trợ lý quyết định cho ngày này</p>
              <p className="text-xs text-moon mb-4">Nếu bạn định làm vào ngày này:</p>
              <div className="space-y-2.5">
                {decisionAssistant.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 bg-ink-soft rounded-md px-4 py-3 border border-ink-line">
                    <span className="text-parchment text-sm">{item.label}</span>
                    <span className={`flex items-center gap-1.5 text-sm font-medium ${item.good ? 'text-jade' : 'text-vermilion'}`}>
                      {item.good ? <ThumbsUp size={14} /> : item.decision.startsWith('Có thể') ? <HelpCircle size={14} /> : <ThumbsDown size={14} />}
                      {item.decision}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <HubDayLinks dd={dd} mm={mm} yyyy={yyyy} exclude="xem-ngay-tot" />

            <FaqSection faqs={FAQ_NGAY_TOT} />

            <HubContentPreview dictionaryPreview={dictionaryPreview} guidePreview={guidePreview} />
          </div>

          <SidebarTools />
        </div>

        <p className="text-xs text-moon mt-8 text-center">
          Nội dung mang tính tham khảo, chiêm nghiệm dân gian — không thay thế quyết định cá nhân.
        </p>
      </main>
      <Footer />
    </>
  );
}

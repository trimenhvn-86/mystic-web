import Head from 'next/head';
import { validDate } from '../../lib/slugGuard';
import { isOutsideIndexWindow } from '../../lib/indexWindow';
import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import Header from '../../components/Header';
import Breadcrumb from '../../components/Breadcrumb';
import Footer from '../../components/Footer';
import AdSlot from '../../components/AdSlot';
import DayCalendarSheet from '../../components/DayCalendarSheet';
import HubDayLinks from '../../components/HubDayLinks';
import DayRatingBox from '../../components/DayRatingBox';
import MiniCalendar from '../../components/MiniCalendar';
import SidebarTools from '../../components/SidebarTools';
import FaqSection from '../../components/FaqSection';
import HubContentPreview from '../../components/HubContentPreview';
import { convertSolar2Lunar, convertLunar2Solar, getCanChiNam, getCanChiNgay, jdFromDate, jdToDate } from '../../lib/lunar';
import { getTruc, getSao28, getSuggestedActivities } from '../../lib/dayQuality';
import { getNapAmByCanChi } from '../../lib/nguHanh';
import { getDayRating } from '../../lib/dayRating';
import { getVietnamNow } from '../../lib/vnDate';
import { getGioHoangDao } from '../../lib/gioHoangDao';
import { getNgayLe, getTietKhiInfo, getTetCountdown } from '../../lib/ngayRieng';
import { getNgayKhongMinh } from '../../lib/khongMinh';
import { THANG_RE, getThangData } from '../../lib/lichThang';
import LichThangView from '../../components/LichThangView';
import { getHubContentPreview } from '../../lib/content';

const SOLAR_RE = /^ngay-(\d{1,2})-thang-(\d{1,2})-nam-(\d{4})$/;
const LUNAR_RE = /^am-ngay-(\d{1,2})-thang-(\d{1,2})-nam-(\d{4})$/;

function pad(n) {
  return String(n).padStart(2, '0');
}

export async function getStaticPaths() {
  const paths = [];
  const today = getVietnamNow();
  for (let i = -5; i <= 25; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    paths.push({ params: { slug: `ngay-${dd}-thang-${mm}-nam-${d.getFullYear()}` } });
  }
  const y0 = today.getFullYear();
  for (let m = today.getMonth() + 1, y = y0, i = 0; i < 12; i++) {
    paths.push({ params: { slug: `lich-am-thang-${m}-nam-${y}` } });
    m += 1; if (m > 12) { m = 1; y += 1; }
  }
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const { slug } = params;
  const thangMatch = slug.match(THANG_RE);
  if (thangMatch) {
    const mm = Number(thangMatch[1]), yyyy = Number(thangMatch[2]);
    if (mm < 1 || mm > 12 || yyyy < 1900 || yyyy > 2100) return { notFound: true };
    return { props: { type: 'thang', thang: getThangData(mm, yyyy) }, revalidate: 604800 };
  }
  let solarMatch = slug.match(SOLAR_RE);
  let lunarMatch = slug.match(LUNAR_RE);

  let dd, mm, yyyy, lunar;

  if (solarMatch) {
    [, dd, mm, yyyy] = solarMatch.map(Number);
    if (!validDate(dd, mm, yyyy, 1900, 2100)) return { notFound: true };
    lunar = convertSolar2Lunar(dd, mm, yyyy);
  } else if (lunarMatch) {
    let [, ld, lm, ly] = lunarMatch.map(Number);
    // Chặn sớm: convertLunar2Solar quét ~1.100 ngày (tốn CPU), không để năm/ngày/tháng ảo lọt vào
    if (ld < 1 || ld > 30 || lm < 1 || lm > 12 || ly < 1900 || ly > 2100) return { notFound: true };
    const solar = convertLunar2Solar(ld, lm, ly, 0);
    if (!solar) return { notFound: true };
    dd = solar.day; mm = solar.month; yyyy = solar.year;
    if (!validDate(dd, mm, yyyy, 1900, 2100)) return { notFound: true };
    lunar = { day: ld, month: lm, year: ly, leap: 0 };
  } else {
    return { notFound: true };
  }

  const canChiNam = getCanChiNam(lunar.year);
  const canChiNgay = getCanChiNgay(dd, mm, yyyy);
  const truc = getTruc(dd, mm, yyyy, lunar.month);
  const sao = getSao28(dd, mm, yyyy);
  const activities = getSuggestedActivities(truc);
  const napAmNgay = getNapAmByCanChi(canChiNgay);
  const rating = getDayRating(truc);

  // Ngày trước / ngày sau (tính qua Julian Day cho chính xác qua các mốc cuối tháng)
  const jd = jdFromDate(dd, mm, yyyy);
  const prevJd = jd - 1;
  const nextJd = jd + 1;
  const [prevDd, prevMm, prevYyyy] = jdToDate(prevJd);
  const [nextDd, nextMm, nextYyyy] = jdToDate(nextJd);
  const preview = await getHubContentPreview('lich-ngay-tot');
  const gioHoangDao = getGioHoangDao(dd, mm, yyyy);
  const khongMinh = getNgayKhongMinh(lunar.day, lunar.month);
  const ngayLe = getNgayLe(dd, mm, yyyy, lunar);
  const tietKhi = getTietKhiInfo(dd, mm, yyyy);
  const tet = getTetCountdown(dd, mm, yyyy);

  return {
    props: {
      type: 'ngay', gioHoangDao, khongMinh: khongMinh ? { ten: khongMinh.ten, tot: khongMinh.tot } : null, ngayLe, tietKhi, tet,
      dd, mm, yyyy, lunar, canChiNam, canChiNgay, truc, sao, activities, napAmNgay, rating,
      prevDate: { dd: prevDd, mm: prevMm, yyyy: prevYyyy },
      nextDate: { dd: nextDd, mm: nextMm, yyyy: nextYyyy },
      ...preview
    },
    revalidate: 604800
  };
}

export default function DoiLichPage(props) {
  if (props.type === 'thang') return <LichThangView data={props.thang} />;
  return <DoiLichResult {...props} />;
}

function DoiLichResult({
  gioHoangDao, khongMinh, ngayLe, tietKhi, tet, dd, mm, yyyy, lunar, canChiNam, canChiNgay, truc, sao, activities, napAmNgay, rating, prevDate, nextDate, dictionaryPreview, guidePreview
}) {
  const title = `${dd}/${mm}/${yyyy} Dương lịch là ngày mấy Âm lịch? — Đổi Lịch Âm Dương`;
  const desc = `Ngày ${dd}/${mm}/${yyyy} Dương lịch tương ứng với ${lunar.day}/${lunar.month}${lunar.leap ? ' (nhuận)' : ''}/${lunar.year} Âm lịch, năm ${canChiNam}, ngày ${canChiNgay}, Trực ${truc}, Sao ${sao}.`;
  const summary = `${dd}/${mm}/${yyyy} Dương lịch tương ứng ngày ${lunar.day}/${lunar.month}${lunar.leap ? ' (nhuận)' : ''}/${lunar.year} Âm lịch, năm ${canChiNam}. Đây là ${activities.isGoodDay ? `${rating.label.toLowerCase()}, phù hợp cho ${activities.nenLam.slice(0, 2).join(', ').toLowerCase()}` : `ngày cần cân nhắc, nên tránh các việc trọng đại như ${activities.kiengKy.slice(0, 2).join(', ').toLowerCase()}`}.`;

  const slugDay = `ngay-${pad(dd)}-thang-${pad(mm)}-nam-${yyyy}`;
  const lichThangHref = `/doi-lich-am-duong/lich-am-thang-${mm}-nam-${yyyy}`;
  const tetText = tet ? (tet.days === 0 ? `Đúng ngày mùng 1 Tết ${tet.canChi}.` : `Còn ${tet.days} ngày đến mùng 1 Tết ${tet.canChi} (${tet.tet.dd}/${tet.tet.mm}/${tet.tet.yyyy}).`) : '';
  const faqs = [
    { q: `Ngày ${dd}/${mm}/${yyyy} dương lịch là ngày mấy âm lịch?`, a: `Ngày ${dd}/${mm}/${yyyy} dương lịch là ngày ${lunar.day} tháng ${lunar.month}${lunar.leap ? ' nhuận' : ''} năm ${canChiNam} âm lịch, ngày ${canChiNgay}.` },
    { q: `Ngày ${dd}/${mm}/${yyyy} là ngày Hoàng đạo hay Hắc đạo?`, a: `Theo Trực ${truc} và Sao ${sao}, đây là ${activities.isGoodDay ? 'ngày Hoàng đạo' : 'ngày Hắc đạo'}. Đây là cách xem chung, chưa xét tuổi và công việc cụ thể.` },
    { q: `Ngày ${dd}/${mm}/${yyyy} có những giờ Hoàng đạo nào?`, a: gioHoangDao.length ? `Các giờ Hoàng đạo gồm ${gioHoangDao.map((g) => `giờ ${g.chi} (${g.khung})`).join(', ')}.` : 'Chưa có dữ liệu giờ Hoàng đạo cho ngày này.' }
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
        <Breadcrumb trail={[{ label: 'Lịch & Ngày Tốt', href: '/lich-ngay-tot' }, { label: 'Đổi lịch âm dương', href: '/doi-lich-am-duong' }]} current={`Ngày ${dd}/${mm}/${yyyy}`} />
        <h1 className="font-display font-bold leading-tight text-parchment mb-3">{title}</h1>
        <p className="text-parchment/85 text-lg max-w-2xl mb-6 leading-relaxed">
          {dd}/{mm}/{yyyy} dương lịch là ngày <strong>{lunar.day}/{lunar.month}{lunar.leap ? ' nhuận' : ''}/{lunar.year}</strong> âm lịch, năm {canChiNam}, ngày {canChiNgay}.
        </p>

        <div className="grid lg:grid-cols-[1fr_280px] gap-8">
          <div className="space-y-6 min-w-0">
            <div className="grid md:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
              <div className="space-y-4 order-2 md:order-1 min-w-0">
                <section className="mystic-card p-5" aria-labelledby="h-rieng">
                  <h2 id="h-rieng" className="font-display font-bold text-parchment mb-3">Thông tin riêng của ngày {dd}/{mm}/{yyyy}</h2>
                  <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-[15px]">
                    <div><dt className="text-sm text-moon">Can Chi</dt><dd className="text-parchment">Năm <strong>{canChiNam}</strong>, ngày <strong>{canChiNgay}</strong>{napAmNgay ? `, nạp âm ${napAmNgay.napAm} (${napAmNgay.hanh})` : ''}</dd></div>
                    <div><dt className="text-sm text-moon">Trực và Sao</dt><dd className="text-parchment">Trực <strong>{truc}</strong>, Sao <strong>{sao}</strong></dd></div>
                    <div>
                      <dt className="text-sm text-moon">Hoàng đạo hay Hắc đạo</dt>
                      <dd><span className={`inline-block px-3 py-0.5 rounded-full text-sm font-semibold ${activities.isGoodDay ? 'bg-[#E3F4E9] text-[#0E4D39]' : 'bg-[#FFF1D6] text-[#8A5A00]'}`}>{activities.isGoodDay ? 'Ngày Hoàng đạo' : 'Ngày Hắc đạo'}</span></dd>
                    </div>
                    <div><dt className="text-sm text-moon">Tiết khí</dt><dd className="text-parchment">{tietKhi.batDau ? `Ngày vào tiết ${tietKhi.ten}` : `Đang trong tiết ${tietKhi.ten}`}</dd></div>
                    <div className="sm:col-span-2"><dt className="text-sm text-moon">Ngày lễ, ngày đặc biệt</dt><dd className="text-parchment">{ngayLe.length ? ngayLe.join('; ') : 'Không có ngày lễ lớn trùng ngày này.'}</dd></div>
                    {tetText && <div className="sm:col-span-2"><dt className="text-sm text-moon">Đếm ngược đến Tết</dt><dd className="text-parchment">{tetText}</dd></div>}
                  </dl>
                </section>

                <section className="mystic-card p-5" aria-labelledby="h-gio-dl">
                  <h2 id="h-gio-dl" className="font-display font-bold text-parchment mb-3">Giờ Hoàng đạo ngày {dd}/{mm}</h2>
                  <ul className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {gioHoangDao.map((g) => (
                      <li key={g.chi} className="rounded-xl bg-[#F0FAF3] border border-[#CFE8D8] px-3 py-2.5">
                        <p className="font-semibold text-[#0E4D39]">Giờ {g.chi}</p>
                        <p className="text-sm text-moon">{g.khung}</p>
                      </li>
                    ))}
                  </ul>
                  {khongMinh && <p className="text-sm text-moon mt-3">Xuất hành theo Khổng Minh: ngày <strong className="text-parchment">{khongMinh.ten}</strong>, {khongMinh.tot ? 'thuận lợi để xuất hành, cầu tài' : 'nên cân nhắc khi đi xa hoặc cầu tài lớn'}. Cách xem này độc lập với Hoàng đạo, Hắc đạo.</p>}
                </section>
              </div>

              <div className="order-1 md:order-2 max-w-[340px] w-full mx-auto md:mx-0">
                <DayCalendarSheet dd={dd} mm={mm} yyyy={yyyy} lunar={lunar} canChiNam={canChiNam} canChiNgay={canChiNgay} isGoodDay={activities.isGoodDay} gioHoangDao={gioHoangDao} prevDate={prevDate} nextDate={nextDate} basePath="/doi-lich-am-duong" />
              </div>
            </div>

            <nav aria-label="Xem tiếp cùng ngày" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link href={`/xem-ngay-tot/${slugDay}`} className="text-lich underline">Xem ngày tốt {dd}/{mm}/{yyyy}</Link>
              <Link href={`/gio-hoang-dao/${slugDay}`} className="text-lich underline">Giờ Hoàng đạo {dd}/{mm}/{yyyy}</Link>
              <Link href={lichThangHref} className="text-lich underline">Lịch âm tháng {mm}/{yyyy}</Link>
              <Link href={`/${yyyy}-menh-gi`} className="text-lich underline">Mệnh người sinh năm {yyyy}</Link>
            </nav>

            <DayRatingBox stars={rating.stars} label={rating.label} nenLam={activities.nenLam} kiengKy={activities.kiengKy} />

            <MiniCalendar dd={dd} mm={mm} yyyy={yyyy} basePath="/doi-lich-am-duong" showQuality />

            <AdSlot label="Ad slot — kết quả đổi lịch" slim />

            <HubDayLinks dd={dd} mm={mm} yyyy={yyyy} exclude="doi-lich-am-duong" />

            <p className="text-[15px] text-moon leading-relaxed mystic-divider pt-6">
              Lịch âm tính theo chu kỳ của Mặt Trăng, khác lịch dương tính theo Mặt Trời, nên cùng một ngày có hai cách ghi. TriMenh đổi ngày bằng thuật toán thiên văn theo múi giờ Việt Nam. Đọc giải thích đầy đủ và đổi ngày khác tại{' '}
              <Link href="/doi-lich-am-duong" className="text-lich underline">công cụ đổi lịch âm dương</Link>.
            </p>

            <HubContentPreview dictionaryPreview={dictionaryPreview} guidePreview={guidePreview} />

            <FaqSection faqs={faqs} />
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

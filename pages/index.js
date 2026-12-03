import Head from 'next/head';
import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';
import HeroLookup from '../components/HeroLookup';
import HubIcon from '../components/art/HubIcon';
import LinkGroup from '../components/LinkGroup';
import { coverFor } from '../lib/cover';
import FaqSection from '../components/FaqSection';
import { ArrowRight } from 'lucide-react';
import { HUBS } from '../content/hubs';
import { FAQ_HOMEPAGE } from '../content/faq-data';
import { getDictionaryTerms, getGuidePosts } from '../lib/content';
import { convertSolar2Lunar, getCanChiNam, getCanChiNgay } from '../lib/lunar';
import { getTruc, getSao28, getSuggestedActivities } from '../lib/dayQuality';
import { getDayRating } from '../lib/dayRating';
import { getGioHoangDao } from '../lib/gioHoangDao';
import { CHI_SLUG } from '../lib/chiSlug';
import { getVietnamNow } from '../lib/vnDate';
import { CHI } from '../lib/lunar';
import { getDailyCard } from '../lib/tarot';
import { getNapAmByCanChi } from '../lib/nguHanh';

function pad(n) { return String(n).padStart(2, '0'); }

export async function getStaticProps() {
  const today = getVietnamNow();
  const dd = today.getDate(), mm = today.getMonth() + 1, yyyy = today.getFullYear();
  const lunar = convertSolar2Lunar(dd, mm, yyyy);
  const canChiNam = getCanChiNam(lunar.year);
  const canChiNgay = getCanChiNgay(dd, mm, yyyy);
  const truc = getTruc(dd, mm, yyyy, lunar.month);
  const activities = getSuggestedActivities(truc);
  const rating = getDayRating(truc);
  const gioHoangDao = getGioHoangDao(dd, mm, yyyy).slice(0, 3);
  const { card: dailyCard, upright: dailyCardUpright } = getDailyCard(dd, mm, yyyy);
  const napAmNgay = getNapAmByCanChi(canChiNgay);

  const [dictionaryTerms, guidePosts] = await Promise.all([getDictionaryTerms(), getGuidePosts()]);

  return {
    props: {
      today: { dd, mm, yyyy, lunar, canChiNam, canChiNgay, isGoodDay: activities.isGoodDay, rating, gioHoangDao },
      dailyCard, dailyCardUpright, napAmNgay,
      dictionaryTerms: dictionaryTerms.slice(0, 8).map((t) => ({ slug: t.slug, title: t.title })),
      todayIso: `${yyyy}-${pad(mm)}-${pad(dd)}`,
      guidePosts: guidePosts.slice(0, 3).map((p) => ({ slug: p.slug, title: p.title, hub: p.hub || '', cover: coverFor(p.slug, p.featuredImageUrl) || null }))
    },
    revalidate: 86400
  };
}

const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const HUB_NAME = Object.fromEntries(HUBS.map((h) => [h.cmsHub || h.slug, h.name]));
const SECTION = 'max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-14';

/* Thẻ lịch hôm nay: ngày dương lớn, âm lịch, can chi, trạng thái ngày, giờ tốt */
function TodayCard({ today, slug, mauHop, hanh }) {
  const thu = THU[new Date(today.yyyy, today.mm - 1, today.dd).getDay()];
  const good = today.isGoodDay;
  return (
    <div className="mystic-card p-5 md:p-7">
      <div className="grid sm:grid-cols-[auto_minmax(0,1fr)] gap-x-8 gap-y-4 items-center">
        <div>
          <p className="text-sm text-moon">{thu}, tháng {today.mm} năm {today.yyyy}</p>
          <p className="lich-num text-[5.5rem] md:text-[7rem] mt-1" aria-label={`Ngày ${today.dd}`}>{today.dd}</p>
        </div>
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold px-3 py-1.5 rounded-full border" style={good ? { background: '#EDF5EF', color: '#17614A', borderColor: '#9CC7B2' } : { background: '#F7F0EF', color: '#8F1D17', borderColor: '#D9AAA6' }}>
            <span aria-hidden="true" className="w-2.5 h-2.5 rounded-full" style={good ? { background: '#1F7A5C' } : { border: '2px solid #B3261E' }} />
            {good ? 'Ngày Hoàng đạo' : 'Ngày Hắc đạo'}
          </p>
          <p className="text-parchment mt-2">{today.rating.label}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[15px]">
            <div><dt className="text-moon">Âm lịch</dt><dd className="font-semibold text-parchment">{today.lunar.day}/{today.lunar.month}/{today.lunar.year}</dd></div>
            <div><dt className="text-moon">Can chi ngày</dt><dd className="font-semibold text-parchment">{today.canChiNgay}</dd></div>
            <div className="col-span-2"><dt className="text-moon">Giờ tốt</dt><dd className="font-semibold text-parchment">{today.gioHoangDao.map((g) => `${g.chi} (${g.khung})`).join(', ')}</dd></div>
            {mauHop && <div className="col-span-2"><dt className="text-moon">Màu hợp ngày này</dt><dd className="font-semibold text-parchment">{mauHop}{hanh ? `, hành ${hanh}` : ''}</dd></div>}
          </dl>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link href={`/xem-ngay-tot/${slug}`} className="btn-gold px-6 w-full sm:w-auto">Xem chi tiết hôm nay</Link>
        <Link href="/con-so-may-man" className="text-[15px] font-semibold text-lich hover:underline min-h-[44px] inline-flex items-center">Con số may mắn của bạn</Link>
      </div>
    </div>
  );
}

export default function Home({ today, todayIso, dailyCard, dailyCardUpright, napAmNgay, guidePosts }) {
  const todaySlug = `ngay-${pad(today.dd)}-thang-${pad(today.mm)}-nam-${today.yyyy}`;
  const hubArtKey = (slug) => (slug === 'than-so-hoc-hub' ? 'than-so-hoc' : slug);
  const years = Array.from({ length: 12 }, (_, i) => { const y = today.yyyy - 18 - i * 3; return { href: `/${y}-menh-gi`, label: String(y) }; });
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33].map((n) => ({ href: `/than-so-hoc/so-chu-dao-${n}`, label: String(n) }));
  const zodiac = CHI.map((chi) => ({ href: `/tu-vi-hom-nay/${CHI_SLUG[chi]}`, label: chi }));

  return (
    <>
      <Head>
        <title>TriMenh — Tra cứu lịch, ngày tốt, bản mệnh, thần số học</title>
        <meta name="description" content="Tra cứu lịch âm dương, xem ngày tốt, bản mệnh ngũ hành, thần số học, tuổi tương hợp và tử vi hôm nay. Miễn phí, có giải thích cách tính." />
      </Head>
      <Header />
      <main>
        {/* 2. Hero và tra cứu */}
        <section className="hero-nen border-b border-ink-line">
          <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-16 md:min-h-[560px] grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-8 items-center">
            <div className="min-w-0">
              <h1 className="font-display font-bold mb-3 text-[#0E4D39]" style={{ textWrap: 'balance' }}>Hiểu mình hơn, chọn ngày an tâm</h1>
              <p className="text-lg text-[#3F5A4E] mb-6 max-w-xl">Tra cứu lịch, bản mệnh và các góc nhìn tham khảo cho cuộc sống.</p>
              <HeroLookup todayIso={todayIso} defaultYear={today.yyyy - 30} />
            </div>
          </div>
          <div className="hero-nen-mobile lg:hidden" role="img" aria-label="Vòng lịch với mặt trời, mặt trăng và năm hành" />
        </section>

        {/* 3. Hôm nay của bạn */}
        <section className={SECTION} aria-labelledby="h-homnay">
          <h2 id="h-homnay" className="font-display font-bold text-parchment mb-5">Hôm nay của bạn</h2>
          <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4 md:gap-6">
            <TodayCard today={today} slug={todaySlug} mauHop={Array.isArray(napAmNgay?.mauHop) ? napAmNgay.mauHop.slice(0, 2).join(', ') : ''} hanh={napAmNgay?.hanh} />
            <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4 md:gap-6">
              <Link href="/tu-vi-hom-nay" className="mystic-card p-5 hover:border-lich transition-colors block">
                <p className="text-sm text-moon">Tử vi hôm nay</p>
                <p className="font-display font-bold text-xl text-parchment mt-1">Vận trình 12 con giáp</p>
                <p className="text-[15px] text-moon mt-1">Chọn con giáp để đọc gợi ý trong ngày.</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold text-lich">Xem tử vi <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
              <Link href="/tarot-hom-nay" className="mystic-card p-5 hover:border-lich transition-colors block">
                <p className="text-sm text-moon">Lá bài tarot hôm nay</p>
                <p className="font-display font-bold text-xl text-parchment mt-1">{dailyCard.nameVi}</p>
                <p className="text-[15px] text-moon mt-1">Lá {dailyCardUpright ? 'xuôi' : 'ngược'}, một góc nhìn để chiêm nghiệm.</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold text-lich">Đọc ý nghĩa <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Khám phá công cụ: sáu chuyên mục */}
        <section className={`${SECTION} pt-0 md:pt-0`} aria-labelledby="h-congcu">
          <h2 id="h-congcu" className="font-display font-bold text-parchment mb-5">Khám phá công cụ</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
            {HUBS.map((h) => (
              <Link key={h.slug} href={`/${h.slug}`} className="mystic-card p-4 md:p-5 flex flex-col gap-3 group hover:border-lich transition-colors">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden border border-ink-line flex-shrink-0"><HubIcon hub={hubArtKey(h.slug)} /></div>
                <div>
                  <h3 className="font-display font-bold text-parchment group-hover:text-lich transition-colors">{h.name}</h3>
                  <p className="text-[15px] text-moon mt-1 clamp-2">{h.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Cẩm nang nổi bật: 3 bài desktop, 2 bài mobile */}
        <section className={`${SECTION} pt-0 md:pt-0`} aria-labelledby="h-camnang">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h2 id="h-camnang" className="font-display font-bold text-parchment">Cẩm nang nổi bật</h2>
            <Link href="/cam-nang" className="text-[15px] font-semibold text-lich hover:underline min-h-[44px] inline-flex items-center">Xem tất cả</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
            {guidePosts.map((p, i) => (
              <Link key={p.slug} href={`/cam-nang/${p.slug}`} className={`mystic-card overflow-hidden min-w-0 group hover:border-lich transition-colors ${i === 2 ? 'hidden md:block' : ''}`}>
                <div className="aspect-[16/9] bg-ink-soft overflow-hidden">
                  {p.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover} alt="" width="1200" height="675" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    <div className="h-full flex justify-center"><div className="h-full aspect-square"><HubIcon hub={p.hub || 'lich-ngay-tot'} /></div></div>
                  )}
                </div>
                <div className="p-3 md:p-4">
                  <span className="inline-block text-xs font-semibold text-lich bg-ink-soft rounded-full px-2.5 py-1">{HUB_NAME[p.hub] || 'Cẩm nang'}</span>
                  <h3 className="mt-2 text-base font-semibold text-parchment leading-snug clamp-2 group-hover:text-lich transition-colors">{p.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. Tra cứu phổ biến */}
        <section className={`${SECTION} pt-0 md:pt-0`} aria-labelledby="h-phobien">
          <h2 id="h-phobien" className="font-display font-bold text-parchment mb-5">Tra cứu phổ biến</h2>
          <div className="grid md:grid-cols-3 gap-4 md:gap-6">
            <LinkGroup title="Năm sinh" items={years} />
            <LinkGroup title="Số chủ đạo" items={numbers} shape="round" />
            <LinkGroup title="Con giáp" items={zodiac} />
          </div>
          <p className="mt-4 text-[15px]"><Link href="/tu-dien" className="font-semibold text-lich hover:underline">Từ điển huyền học</Link> <span className="text-moon">giải thích các thuật ngữ thường gặp.</span></p>
        </section>

        {/* 7. Phương pháp và FAQ */}
        <section className="bg-white border-y border-ink-line">
          <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-14 grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-8 lg:gap-14">
            <div>
              <h2 className="font-display font-bold text-parchment mb-3">Vì sao dùng TriMenh</h2>
              <p className="text-moon">Mọi công cụ miễn phí, không cần đăng ký và có giải thích cách tính để bạn tự kiểm tra. Nội dung do ban biên soạn viết, có nguồn và chỉ mang tính tham khảo.</p>
              <Link href="/phuong-phap-tinh" className="btn-line px-5 mt-5">Xem phương pháp tính</Link>
            </div>
            <FaqSection faqs={FAQ_HOMEPAGE} title="Câu hỏi thường gặp" />
          </div>
        </section>
      </main>
      <Footer withEmail />
    </>
  );
}

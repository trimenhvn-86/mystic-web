import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Sun } from 'lucide-react';
import Header from '../../components/Header';
import Breadcrumb from '../../components/Breadcrumb';
import Footer from '../../components/Footer';
import SidebarTools from '../../components/SidebarTools';
import AdSlot from '../../components/AdSlot';
import MysticLoader from '../../components/MysticLoader';
import TuViMonthDashboard from '../../components/TuViMonthDashboard';
import { buildMonthDashboard } from '../../lib/tuViDashboard';
import { getTuViThang } from '../../lib/tuViHomNay';
import { SLUG_TO_CHI, CHI_SLUG } from '../../lib/chiSlug';
import ConGiapLinks from '../../components/ConGiapLinks';
import FaqSection from '../../components/FaqSection';
import HubContentPreview from '../../components/HubContentPreview';
import { getHubContentPreview } from '../../lib/content';
import { getVietnamNow } from '../../lib/vnDate';
import { FAQ_TU_VI_THANG } from '../../content/faq-data';

const MONTH_RE = /^thang-(\d{1,2})-nam-(\d{4})$/;

export async function getStaticPaths() {
  const paths = Object.keys(SLUG_TO_CHI).map((slug) => ({ params: { slug } }));
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const { slug } = params;

  const monthMatch = slug.match(MONTH_RE);
  if (monthMatch) {
    const mm = Number(monthMatch[1]);
    const yyyy = Number(monthMatch[2]);
    if (mm < 1 || mm > 12 || yyyy < 2020 || yyyy > 2040) return { notFound: true };
    const dashboard = buildMonthDashboard(mm, yyyy);
    const preview = await getHubContentPreview('tu-vi');
    return { props: { type: 'thang', ...dashboard, ...preview }, revalidate: 2592000 };
  }

  const chi = SLUG_TO_CHI[slug];
  if (chi) {
    const preview = await getHubContentPreview('tu-vi');
    const vn = getVietnamNow();
    const data = getTuViThang(vn.getMonth() + 1, vn.getFullYear(), chi);
    return { props: { type: 'con-giap', chi, initial: { data }, ...preview }, revalidate: 86400 };
  }

  return { notFound: true };
}

export default function TuViThangSlug(props) {
  const [state, setState] = useState(props.initial || null);

  useEffect(() => {
    if (props.type !== 'con-giap') return;
    const today = new Date();
    const data = getTuViThang(today.getMonth() + 1, today.getFullYear(), props.chi);
    setState({ data });
  }, [props.type, props.chi]);

  if (props.type === 'thang') {
    return (
      <>
        <Head>
          <title>{`Tử Vi Tháng ${props.mm} Năm ${props.yyyy} — TriMenh`}</title>
          <meta name="description" content={`Tử vi tháng ${props.mm}/${props.yyyy}: tổng quan, timeline theo tuần, ngày đẹp nhất, vận trình 12 con giáp.`} />
        </Head>
        <Header />
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 sm:py-12 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10 lg:gap-14">
        <main className="min-w-0 max-w-3xl w-full mx-auto lg:mx-0">
          <TuViMonthDashboard {...props} />
        </main>
        <SidebarTools seed="tu-vi-thang-slug" />
      </div>
        <Footer />
      </>
    );
  }

  const { dictionaryPreview, guidePreview } = props;

  if (!state) {
    return (
      <>
        <Header />
        <MysticLoader label="Đang lập vận trình tháng này..." />
        <Footer />
      </>
    );
  }

  const { data } = state;
  const title = `Tử Vi Tuổi ${data.conGiap} Tháng ${data.thang}/${data.nam} — TriMenh`;
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={`Tử vi tuổi ${data.conGiap} tháng ${data.thang}/${data.nam}: tổng quan, công danh, tài lộc, tình duyên, màu may mắn.`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={`Tử vi tuổi ${data.conGiap} tháng ${data.thang}/${data.nam}: tổng quan, công danh, tài lộc, tình duyên, màu may mắn.`} />
      </Head>
      <Header />
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 sm:py-12 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10 lg:gap-14">
        <main className="min-w-0 max-w-3xl w-full mx-auto lg:mx-0">
        <Breadcrumb trail={[{ label: 'Tử Vi', href: '/tu-vi' }, { label: 'Tử vi tháng', href: '/tu-vi-thang' }]} current={`Tuổi ${data.conGiap}`} />
        <h1 className="font-display font-bold leading-tight text-parchment mb-1">Tuổi {data.conGiap}</h1>
        <p className="text-moon text-sm mb-8">Tháng {data.thang}/{data.nam} — Mệnh {data.hanh}</p>
        <div className="mystic-card p-6 space-y-4">
          <div>
            <p className="text-gold-soft font-semibold mb-1">Tổng quan tháng</p>
            <p>{data.tongQuan}</p>
          </div>
          <div className="mystic-divider pt-4">
            <p className="text-gold-soft font-semibold mb-1">Công danh</p>
            <p>{data.congDanh}</p>
          </div>
          <div className="mystic-divider pt-4">
            <p className="text-gold-soft font-semibold mb-1">Tài lộc</p>
            <p>{data.taiLoc}</p>
          </div>
          <div className="mystic-divider pt-4">
            <p className="text-gold-soft font-semibold mb-1">Tình duyên</p>
            <p>{data.tinhDuyen}</p>
          </div>
          <div className="mystic-divider pt-4 text-sm text-moon">
            Màu may mắn tháng này: <strong className="text-parchment">{data.mauMayMan}</strong>
          </div>
        </div>
        <AdSlot label="Ad slot — tử vi tháng" className="mt-6" />
        <ConGiapLinks basePath="/tu-vi-thang" exclude={CHI_SLUG[data.conGiap]} />
        <Link href="/tu-vi-thang" className="block text-center text-sm text-moon hover:text-gold-soft mt-6">← Xem đầy đủ Tử vi tháng này</Link>

        <div className="mt-8">
          <FaqSection faqs={FAQ_TU_VI_THANG} />
        </div>

        <div className="mt-8">
          <HubContentPreview dictionaryPreview={dictionaryPreview} guidePreview={guidePreview} />
        </div>
      </main>
        <SidebarTools seed="tu-vi-thang-slug-b1" />
      </div>
      <Footer />
    </>
  );
}

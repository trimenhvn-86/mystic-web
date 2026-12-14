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
import TuViWeekDashboard from '../../components/TuViWeekDashboard';
import { buildWeekDashboard } from '../../lib/tuViDashboard';
import { getTuViTuan } from '../../lib/tuViHomNay';
import { SLUG_TO_CHI, CHI_SLUG } from '../../lib/chiSlug';
import ConGiapLinks from '../../components/ConGiapLinks';
import FaqSection from '../../components/FaqSection';
import HubContentPreview from '../../components/HubContentPreview';
import { getHubContentPreview } from '../../lib/content';
import { getVietnamNow } from '../../lib/vnDate';
import { FAQ_TU_VI_TUAN } from '../../content/faq-data';

const WEEK_RE = /^tuan-(\d{1,2})-nam-(\d{4})$/;

function pad(n) { return String(n).padStart(2, '0'); }

export async function getStaticPaths() {
  const paths = Object.keys(SLUG_TO_CHI).map((slug) => ({ params: { slug } }));
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  const { slug } = params;

  const weekMatch = slug.match(WEEK_RE);
  if (weekMatch) {
    const week = Number(weekMatch[1]);
    const year = Number(weekMatch[2]);
    if (week < 1 || week > 53 || year < 2020 || year > 2040) return { notFound: true };
    const dashboard = buildWeekDashboard(week, year);
    const preview = await getHubContentPreview('tu-vi');
    return { props: { type: 'tuan', ...dashboard, ...preview }, revalidate: 2592000 };
  }

  const chi = SLUG_TO_CHI[slug];
  if (chi) {
    const preview = await getHubContentPreview('tu-vi');
    // Dựng sẵn ở server theo giờ Việt Nam để HTML gốc có đủ nội dung cho Google.
    const vn = getVietnamNow();
    const data = getTuViTuan(vn.getDate(), vn.getMonth() + 1, vn.getFullYear(), chi);
    const rangeStr = `${pad(data.tuNgay.dd)}/${pad(data.tuNgay.mm)} - ${pad(data.denNgay.dd)}/${pad(data.denNgay.mm)}/${data.denNgay.yyyy}`;
    return { props: { type: 'con-giap', chi, initial: { data, rangeStr }, ...preview }, revalidate: 43200 };
  }

  return { notFound: true };
}

export default function TuViTuanSlug(props) {
  const [state, setState] = useState(props.initial || null);

  useEffect(() => {
    if (props.type !== 'con-giap') return;
    const today = new Date();
    const data = getTuViTuan(today.getDate(), today.getMonth() + 1, today.getFullYear(), props.chi);
    const rangeStr = `${pad(data.tuNgay.dd)}/${pad(data.tuNgay.mm)} - ${pad(data.denNgay.dd)}/${pad(data.denNgay.mm)}/${data.denNgay.yyyy}`;
    setState({ data, rangeStr });
  }, [props.type, props.chi]);

  if (props.type === 'tuan') {
    return (
      <>
        <Head>
          <title>{`Tử Vi Tuần ${props.week} Năm ${props.year} (Từ ${pad(props.monday.dd)}/${pad(props.monday.mm)} - ${pad(props.sunday.dd)}/${pad(props.sunday.mm)}/${props.sunday.yyyy}) — TriMenh`}</title>
          <meta name="description" content={`Tử vi tuần ${props.week}/${props.year}: tổng quan, chỉ số vận trình, ngày đẹp nhất, vận trình 12 con giáp.`} />
        </Head>
        <Header />
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 sm:py-12 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10 lg:gap-14">
        <main className="min-w-0 max-w-3xl w-full mx-auto lg:mx-0">
          <TuViWeekDashboard {...props} />
        </main>
        <SidebarTools seed="tu-vi-tuan-slug" />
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
        <MysticLoader label="Đang lập vận trình tuần này..." />
        <Footer />
      </>
    );
  }

  const { data, rangeStr } = state;
  const title = `Tử Vi Tuổi ${data.conGiap} Tuần Này (${rangeStr}) — TriMenh`;
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={`Tử vi tuổi ${data.conGiap} tuần ${rangeStr}: tổng quan, công danh, tài lộc, tình duyên, màu may mắn.`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={`Tử vi tuổi ${data.conGiap} tuần ${rangeStr}: tổng quan, công danh, tài lộc, tình duyên, màu may mắn.`} />
      </Head>
      <Header />
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-8 sm:py-12 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10 lg:gap-14">
        <main className="min-w-0 max-w-3xl w-full mx-auto lg:mx-0">
        <Breadcrumb trail={[{ label: 'Tử Vi', href: '/tu-vi' }, { label: 'Tử vi tuần', href: '/tu-vi-tuan' }]} current={`Tuổi ${data.conGiap}`} />
        <h1 className="font-display font-bold leading-tight text-parchment mb-1">Tuổi {data.conGiap}</h1>
        <p className="text-moon text-sm mb-8">Tuần {rangeStr} — Mệnh {data.hanh}</p>
        <div className="mystic-card p-6 space-y-4">
          <div>
            <p className="text-gold-soft font-semibold mb-1">Tổng quan tuần</p>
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
            Màu may mắn tuần này: <strong className="text-parchment">{data.mauMayMan}</strong>
          </div>
        </div>
        <AdSlot label="Ad slot — tử vi tuần" className="mt-6" />
        <ConGiapLinks basePath="/tu-vi-tuan" exclude={CHI_SLUG[data.conGiap]} />
        <Link href="/tu-vi-tuan" className="block text-center text-sm text-moon hover:text-gold-soft mt-6">← Xem đầy đủ Tử vi tuần này</Link>

        <div className="mt-8">
          <FaqSection faqs={FAQ_TU_VI_TUAN} />
        </div>

        <div className="mt-8">
          <HubContentPreview dictionaryPreview={dictionaryPreview} guidePreview={guidePreview} />
        </div>
      </main>
        <SidebarTools seed="tu-vi-tuan-slug-b1" />
      </div>
      <Footer />
    </>
  );
}

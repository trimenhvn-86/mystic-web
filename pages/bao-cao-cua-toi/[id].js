import Head from 'next/head';
import ReportView, { productName } from '../../components/ReportView';
import ReportWaiting from '../../components/ReportWaiting';
import { progress } from '../../lib/report/runner';
import { getReport } from '../../lib/report/store';
import { buildVisuals } from '../../lib/report/visuals';
import { verify, SITE } from '../../lib/emailToken';

/** Trang khách xem báo cáo của mình: chỉ mở được khi có đúng khóa k (link do hệ thống cấp) và báo cáo đã được phát hành. Không lập chỉ mục. */
export async function getServerSideProps({ params, query, res }) {
  res.setHeader('Cache-Control', 'private, no-store');
  const r = await getReport(String(params.id));
  if (!r || !verify(`report:${r.id}`, String(query.k || ''))) return { notFound: true };
  if (!r.released) return { props: { waiting: { id: r.id, k: String(query.k), name: r.profile.name, productName: productName(r.product), initial: progress(r) } } };
  const visuals = r.visuals || await buildVisuals(r.product, r.profile);
  const safe = { visuals, id: r.id, product: r.product, createdAt: r.createdAt, profile: { name: r.profile.name, dd: r.profile.dd, mm: r.profile.mm, yyyy: r.profile.yyyy, hour: r.profile.hour }, versions: { rules: r.versions.rules }, chapters: r.chapters.filter((c) => c.status === 'ready').map((c) => ({ factList: (c.fact_ids || []).map((id) => (r.facts || []).find((f) => f.id === id)).filter(Boolean).map((f) => f.value), id: c.id, title: c.title, status: c.status, result: { paragraphs: c.result.paragraphs.map((x) => ({ text: x.text })), reflection_questions: c.result.reflection_questions || [], limitations: c.result.limitations || '' } })) };
  return { props: { report: JSON.parse(JSON.stringify(safe)) } };
}

export default function MyReport({ report, waiting }) {
  if (waiting) return (<><Head><title>Đang lập báo cáo — TriMenh</title><meta name="robots" content="noindex,nofollow" /></Head><ReportWaiting {...waiting} /></>);
  return (
    <>
      <Head><title>{`Báo cáo ${report.id} — TriMenh`}</title><meta name="robots" content="noindex,nofollow" /></Head>
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="no-print mb-4 text-right"><button onClick={() => window.print()} className="border border-[#168653] text-[#168653] font-semibold rounded-md px-4 py-2">Tải PDF</button><p className="text-xs text-[#52645B] mt-1">Bấm nút, rồi ở mục “Máy in” chọn “Lưu dưới dạng PDF”.</p></div>
        <ReportView report={report} />
      </main>
    </>
  );
}

import Head from 'next/head';
import ReportView from '../../components/ReportView';
import { getReport } from '../../lib/report/store';
import { verify, SITE } from '../../lib/emailToken';

/** Trang khách xem báo cáo của mình: chỉ mở được khi có đúng khóa k (link do hệ thống cấp) và báo cáo đã được phát hành. Không lập chỉ mục. */
export async function getServerSideProps({ params, query, res }) {
  res.setHeader('Cache-Control', 'private, no-store');
  const r = await getReport(String(params.id));
  if (!r || !r.released || !verify(`report:${r.id}`, String(query.k || ''))) return { notFound: true };
  const safe = { id: r.id, product: r.product, createdAt: r.createdAt, profile: { name: r.profile.name, dd: r.profile.dd, mm: r.profile.mm, yyyy: r.profile.yyyy, hour: r.profile.hour }, versions: { rules: r.versions.rules }, chapters: r.chapters.filter((c) => c.status === 'ready').map((c) => ({ id: c.id, title: c.title, status: c.status, result: { paragraphs: c.result.paragraphs.map((x) => ({ text: x.text })), reflection_questions: c.result.reflection_questions || [], limitations: c.result.limitations || '' } })) };
  return { props: { report: JSON.parse(JSON.stringify(safe)) } };
}

export default function MyReport({ report }) {
  return (
    <>
      <Head><title>{`Báo cáo ${report.id} — TriMenh`}</title><meta name="robots" content="noindex,nofollow" /></Head>
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="no-print mb-4 text-right"><button onClick={() => window.print()} className="border border-[#168653] text-[#168653] font-semibold rounded-md px-4 py-2">In hoặc lưu PDF</button></div>
        <ReportView report={report} />
      </main>
    </>
  );
}

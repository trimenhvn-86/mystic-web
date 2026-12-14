/** Hiển thị một báo cáo: bìa, mục lục, các chương. Dùng cho trang Admin xem thử và (sau này) trang khách hàng. In ra PDF bằng nút In của trình duyệt. */
const NAMES = { NUM_PRO: 'Báo cáo Thần số học chuyên sâu', TV_PRO: 'Báo cáo Tử Vi chuyên sâu', BT_PRO: 'Báo cáo Bát Tự chuyên sâu', COMBO_PRO: 'Báo cáo Tử Vi và Bát Tự' };
export const productName = (c) => NAMES[c] || c;

export default function ReportView({ report, draftMark = false }) {
  const done = report.chapters.filter((c) => c.status === 'ready' && c.result);
  const p = report.profile || {};
  const dob = `${p.dd}/${p.mm}/${p.yyyy}`;
  return (
    <article className="report-doc text-[#1B2B24]" aria-label={productName(report.product)}>
      <style>{`
        .report-doc p{line-height:1.75;margin:0 0 .9rem}
        .report-doc h2{color:#0E4D39;font-weight:700;font-size:1.35rem;margin:2rem 0 .8rem}
        @media print{ .no-print{display:none!important} .report-cover{page-break-after:always} .report-toc{page-break-after:always} .report-ch{page-break-inside:auto} .report-ch h2{page-break-after:avoid} }
      `}</style>
      <section className="report-cover rounded-xl bg-[#0E4D39] text-white p-10 min-h-[420px] flex flex-col justify-between">
        <div>
          <p className="text-[#D9B45A] font-semibold">TRÍ MỆNH</p>
          <h1 className="text-3xl sm:text-4xl font-bold mt-6 leading-tight">{productName(report.product)}</h1>
          <p className="mt-6 text-xl">{p.name}</p>
          <p className="text-white/80">Ngày sinh {dob}{p.hour !== null && p.hour !== undefined ? `, giờ ${p.hour}h` : ''}</p>
        </div>
        <div className="text-sm text-white/80">
          <p>Mã báo cáo: {report.id}</p>
          <p>Lập ngày {String(report.createdAt).slice(0, 10)} · quy tắc {report.versions.rules}</p>
          {draftMark && <p className="text-[#D9B45A] font-semibold mt-2">BẢN NHÁP, CHỜ CHUYÊN GIA DUYỆT</p>}
        </div>
      </section>
      <section className="report-toc my-8">
        <h2>Mục lục</h2>
        <ol className="list-decimal pl-6 space-y-1">{done.map((c) => <li key={c.id}><a href={`#ch-${c.id}`} className="text-[#168653] underline">{c.title}</a></li>)}</ol>
      </section>
      {done.map((c) => (
        <section key={c.id} id={`ch-${c.id}`} className="report-ch">
          <h2>{c.title}</h2>
          {c.result.paragraphs.map((x, i) => <p key={i}>{x.text}</p>)}
          {c.result.reflection_questions && c.result.reflection_questions.length > 0 && (
            <div className="rounded-lg bg-[#F0FAF3] border border-[#CFE8D8] p-4 mb-3">
              <p className="font-semibold mb-1">Câu hỏi để bạn tự suy ngẫm</p>
              <ul className="list-disc pl-5">{c.result.reflection_questions.map((q, i) => <li key={i}>{q}</li>)}</ul>
            </div>
          )}
          {c.result.limitations && <p className="text-sm text-[#55655d]">Giới hạn: {c.result.limitations}</p>}
        </section>
      ))}
      <p className="text-xs text-[#55655d] mt-10 border-t pt-4">Nội dung là luận giải theo quan niệm truyền thống, mang tính tham khảo, không phải dự báo khoa học và không thay thế tư vấn y tế, tài chính hay pháp lý.</p>
    </article>
  );
}

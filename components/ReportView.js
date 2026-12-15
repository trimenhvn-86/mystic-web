/** Hiển thị một báo cáo: bìa, mục lục, các chương. Dùng cho trang Admin xem thử và (sau này) trang khách hàng. In ra PDF bằng nút In của trình duyệt. */
import Overview from './report/Overview';
import Process from './report/Process';
import { chapterCharts, ChapterArt, CoverArt } from './report/Charts';
const CONTACT = { web: 'www.trimenh.com', email: process.env.NEXT_PUBLIC_REPORT_EMAIL || '', hotline: process.env.NEXT_PUBLIC_REPORT_HOTLINE || '' };
const cssStr = (t) => String(t).replace(/[\\'"\n]/g, ' ');
const FOOT_MID = [CONTACT.email, CONTACT.hotline ? `Hotline: ${CONTACT.hotline}` : ''].filter(Boolean).join('   ') || 'trimenh.com/lien-he';
const NAMES = { NUM_PRO: 'Báo cáo Thần số học chuyên sâu', TV_PRO: 'Báo cáo Tử Vi chuyên sâu', BT_PRO: 'Báo cáo Bát Tự chuyên sâu', COMBO_PRO: 'Báo cáo Tử Vi và Bát Tự' };
export const productName = (c) => NAMES[c] || c;

export default function ReportView({ report, draftMark = false }) {
  const visuals = report.visuals || null;
  const done = report.chapters.filter((c) => c.status === 'ready' && c.result);
  const p = report.profile || {};
  const dob = `${p.dd}/${p.mm}/${p.yyyy}`;
  const factById = new Map((report.facts || []).map((f) => [f.id, f.value]));
  const factsOf = (c) => (c.factList || (c.fact_ids || []).map((id) => factById.get(id)).filter(Boolean)).slice(0, 10);
  return (
    <article className="report-doc text-[#1B2B24]" aria-label={productName(report.product)}>
      <style dangerouslySetInnerHTML={{ __html: `
        .report-doc{-webkit-print-color-adjust:exact;print-color-adjust:exact}
        .report-block-t{font-weight:700;color:#0E4D39;margin:0 0 .5rem!important;font-size:.95rem}
        .report-block-t span{font-weight:500;color:#52645B;font-size:.76rem;margin-left:.4rem}
        .report-reflect{margin:1rem 0 .6rem;border-radius:14px;background:#F0FAF3;border:1px solid #CFE8D8;padding:.9rem 1rem}
        .report-q{display:flex;gap:.7rem;align-items:flex-start;margin-bottom:.5rem}
        .report-q-n{flex:none;width:1.9rem;height:1.9rem;border-radius:8px;background:#146B50;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}
        .report-q p{margin:.15rem 0 0!important}
        .report-facts{margin:.9rem 0 .4rem}
        .report-fact-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.5rem}
        .report-fact{border:1px solid #DDE5DE;border-left:4px solid #146B50;border-radius:10px;background:#fff;padding:.45rem .65rem;display:flex;flex-direction:column;gap:.1rem;break-inside:avoid}
        .report-fact-k{font-size:.72rem;color:#52645B}
        .report-fact-v{font-size:.84rem;color:#253B32;line-height:1.45}
        .report-process{margin:2.2rem 0}
        .report-steps{list-style:none;padding:0;margin:1.2rem 0 0;position:relative}
        .report-steps li{display:flex;gap:1rem;align-items:flex-start;position:relative;padding-bottom:1.3rem;break-inside:avoid}
        .report-steps li:not(:last-child)::before{content:'';position:absolute;left:1.2rem;top:2.6rem;bottom:.2rem;border-left:3px dotted #D4AD54}
        .report-step-n{flex:none;width:2.5rem;height:2.5rem;border-radius:999px;color:#fff;font-weight:700;font-size:1.15rem;display:flex;align-items:center;justify-content:center}
        .report-step-b{display:flex;flex-direction:column;gap:.15rem;padding-top:.1rem}
        .report-step-t{font-weight:700;color:#0E4D39;font-size:1rem}
        .report-step-d{font-size:.88rem;color:#253B32;line-height:1.55}
        @media (max-width:560px){.report-fact-grid{grid-template-columns:1fr}}
        .report-about{margin-top:2.5rem}
        .report-about h3{color:#0E4D39;font-weight:700;font-size:1rem;margin:0 0 .5rem}
        .report-about ul{margin:0;padding-left:1.1rem;font-size:.85rem;line-height:1.6;list-style:disc}
        .report-about li{margin-bottom:.25rem}
        .report-about p{margin:0 0 .9rem}
        .report-box{border:1px solid #DDE5DE;border-radius:12px;padding:1rem;background:#fff}
        .report-ch p{line-height:1.75;margin:0 0 .9rem}
        .ch-head{display:flex;align-items:center;gap:.8rem;margin-top:2.4rem}
        .ch-head h2{flex:1;margin:0}
        .ch-badge{flex:none;width:2.4rem;height:2.4rem;border-radius:999px;background:#0E4D39;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 3px #fff,0 0 0 5px #D4AD54}
        .report-ch p.lead{font-size:1.06rem;color:#0E4D39;border-left:4px solid #D4AD54;padding-left:.9rem}
        .report-overview{margin:2rem 0}
        .report-letter{font-size:1.02rem}
        .report-sign{color:#146B50;font-weight:600;text-align:right;margin:0 0 .5rem}
        .report-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:.7rem}
        .report-card{border:1px solid #DDE5DE;background:#F0FAF3;border-radius:12px;padding:.7rem .8rem;display:flex;flex-direction:column;gap:.15rem;break-inside:avoid}
        .report-card-k{font-size:.74rem;color:#52645B}
        .report-card-v{font-size:.98rem;font-weight:700;color:#0E4D39;line-height:1.3}
        .report-card-big .report-card-v{font-size:2rem;line-height:1.1}
        .report-card-n{font-size:.72rem;color:#A9792B;font-weight:600}
        .report-howto{margin-top:1.4rem;border-left:4px solid #D4AD54;background:#fff;padding:.4rem .9rem}
        .report-howto p{margin:.2rem 0;font-size:.9rem;line-height:1.6}
        .report-howto-t{font-weight:700;color:#0E4D39}
        @media (max-width:560px){.report-cards{grid-template-columns:repeat(2,1fr)}}
        .report-doc h2{color:#0E4D39;font-weight:700;font-size:1.35rem;margin:.2rem 0 .8rem;padding-bottom:.4rem;border-bottom:2px solid #D4AD54}
        .report-doc svg text{letter-spacing:0}
        @page{size:A4;margin:16mm 14mm 18mm;@bottom-left{content:'${cssStr(CONTACT.web)}';font-size:8.5pt;color:#52645B}@bottom-center{content:'${cssStr(FOOT_MID)}';font-size:8.5pt;color:#52645B}@bottom-right{content:'Trang ' counter(page);font-size:8.5pt;color:#52645B}}
        @page:first{@bottom-left{content:none}@bottom-center{content:none}@bottom-right{content:none}}
        @media print{
          .no-print{display:none!important}
          .report-cover{page-break-after:always;min-height:236mm!important;max-height:244mm;overflow:hidden;border-radius:0!important}
          .report-toc{page-break-after:always}
          .report-overview{page-break-after:always;margin:0}
          .report-cards{grid-template-columns:repeat(3,1fr)}
          .report-process{page-break-before:always;page-break-after:always;margin:0}
          .report-about{page-break-before:always;page-break-inside:avoid;margin-top:0}
          .report-ch{page-break-inside:auto}
          .report-ch h2,.ch-head{page-break-after:avoid}
          .report-fig,.report-reflect{page-break-inside:avoid}
          .report-ch p{orphans:3;widows:3}
        }
      ` }} />
      <section className="report-cover rounded-xl text-white p-10 min-h-[460px] flex flex-col justify-between relative overflow-hidden" style={{ background: 'linear-gradient(155deg,#0E4D39 0%,#0A3A2B 100%)' }}>
        <CoverArt />
        <div className="relative">
          <div className="flex items-center gap-3">
            <img src="/brand/trimenh-logo.png" alt="Logo Trí Mệnh" width={72} height={72} style={{ width: 72, height: 72 }} />
            <p className="text-[#D9B45A] font-semibold tracking-wide text-lg">TRÍ MỆNH</p>
          </div>
          <div className="mt-3 h-[3px] w-16 bg-[#D4AD54]" />
          <h1 className="text-3xl sm:text-4xl font-bold mt-8 leading-tight max-w-md">{productName(report.product)}</h1>
          <p className="mt-10 text-white/70 text-sm">Báo cáo dành riêng cho</p>
          <p className="mt-1 text-3xl font-bold">{p.name}</p>
          <p className="text-white/80 mt-1">Ngày sinh {dob}{p.hour !== null && p.hour !== undefined ? `, giờ ${p.hour}h` : ''}</p>
        </div>
        <div className="relative text-sm text-white/80">
          <p>Mã báo cáo: {report.id}</p>
          <p>Lập ngày {String(report.createdAt).slice(0, 10)} · quy tắc {report.versions.rules}</p>
          {draftMark && <p className="text-[#D9B45A] font-semibold mt-2">BẢN NHÁP, CHỜ CHUYÊN GIA DUYỆT</p>}
        </div>
      </section>
      <Overview name={p.name} visuals={visuals} />
      <section className="report-toc my-8">
        <h2>Mục lục</h2>
        <ol className="list-decimal pl-6 space-y-1">{done.map((c) => <li key={c.id}><a href={`#ch-${c.id}`} className="text-[#168653] underline">{c.title}</a></li>)}</ol>
      </section>
      {done.map((c, n) => (
        <section key={c.id} id={`ch-${c.id}`} className="report-ch">
          <div className="ch-head"><span className="ch-badge" aria-label={`Chương ${n + 1}`}>{n + 1}</span><h2>{c.title}</h2></div>
          {chapterCharts(c.id, visuals) || <ChapterArt id={c.id} />}
          {c.result.paragraphs.map((x, i) => <p key={i} className={i === 0 ? 'lead' : undefined}>{x.text}</p>)}
          {c.result.reflection_questions && c.result.reflection_questions.length > 0 && (
            <div className="report-reflect">
              <p className="report-block-t">Câu hỏi để bạn tự suy ngẫm</p>
              {c.result.reflection_questions.map((q, i) => (
                <div key={i} className="report-q"><span className="report-q-n">{i + 1}</span><p>{q}</p></div>
              ))}
            </div>
          )}
          {factsOf(c).length > 0 && (
            <div className="report-facts">
              <p className="report-block-t">Dữ kiện dùng cho chương này</p>
              <div className="report-fact-grid">
                {factsOf(c).map((f, i) => { const k = String(f).indexOf(':'); const head = k > 0 && k < 48 ? String(f).slice(0, k) : ''; const body = head ? String(f).slice(k + 1).trim() : f; return (
                  <div key={i} className="report-fact">{head ? <span className="report-fact-k">{head}</span> : null}<span className="report-fact-v">{body}</span></div>
                ); })}
              </div>
            </div>
          )}
          {c.result.limitations && <p className="text-sm text-[#55655d]">Giới hạn: {c.result.limitations}</p>}
        </section>
      ))}
      <Process rules={report.versions && report.versions.rules} />
      <section className="report-about" aria-label="Về Trí Mệnh và lưu ý quan trọng">
        <div className="rounded-xl bg-[#0E4D39] text-white p-6">
          <div className="flex items-center gap-3">
            <img src="/brand/trimenh-logo.png" alt="Logo Trí Mệnh" width={48} height={48} style={{ width: 48, height: 48 }} />
            <p className="text-[#D9B45A] font-semibold tracking-wide">TRÍ MỆNH</p>
          </div>
          <h2 style={{ color: '#fff', borderBottomColor: '#D4AD54', marginTop: '.4rem' }}>Về Trí Mệnh</h2>
          <p style={{ color: 'rgba(255,255,255,.92)', marginBottom: 0 }}>Trí Mệnh (trimenh.com) là website tiếng Việt về các môn huyền học truyền thống: lịch âm và xem ngày tốt, Tử Vi, Bát Tự, Thần số học, phong thủy và cẩm nang văn hóa. Mục tiêu là giải thích dễ hiểu, trình bày rõ nguồn dữ liệu, để bạn hiểu mình và cân nhắc quyết định, không phải để lo sợ hay phụ thuộc.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <div className="report-box">
            <h3>Điểm khác biệt của báo cáo này</h3>
            <ul>
              <li>Lá số, con số và các chỉ số do máy tính tính, không để AI tự suy đoán.</li>
              <li>Mỗi đoạn luận giải bám theo dữ kiện và quy tắc cụ thể của hồ sơ bạn.</li>
              <li>Viết ở dạng xu hướng và gợi ý, tránh lời phán chắc chắn hay dọa dẫm.</li>
              <li>Có biểu đồ và câu hỏi tự phản tư để bạn đối chiếu với trải nghiệm của chính mình.</li>
            </ul>
          </div>
          <div className="report-box">
            <h3>Ứng dụng trong cuộc sống</h3>
            <ul>
              <li>Hiểu thêm thế mạnh, thói quen và điểm cần cân bằng của bản thân.</li>
              <li>Gợi ý để suy nghĩ khi chọn hướng học, làm việc hoặc thời điểm bắt đầu việc mới.</li>
              <li>Chuẩn bị tâm thế cho từng giai đoạn: lúc thuận thì tiến, lúc chậm thì tích lũy.</li>
              <li>Chủ đề trò chuyện với người thân về giá trị và kỳ vọng của mỗi người.</li>
            </ul>
          </div>
        </div>
        <div className="report-box mt-4" style={{ borderColor: '#D4AD54' }}>
          <h3>Miễn trừ trách nhiệm</h3>
          <p style={{ fontSize: '.82rem', lineHeight: 1.6, margin: '0 0 .5rem' }}>Nội dung báo cáo là luận giải theo quan niệm truyền thống, chỉ mang tính tham khảo và giải trí văn hóa. Đây không phải dự báo khoa học, không bảo đảm kết quả và không thay thế tư vấn của bác sĩ, chuyên gia tài chính, luật sư hay nhà tư vấn tâm lý. Các trường phái có thể luận khác nhau; độ chính xác còn phụ thuộc vào ngày giờ sinh và thông tin bạn cung cấp.</p>
          <p style={{ fontSize: '.82rem', lineHeight: 1.6, margin: '0 0 .5rem' }}>Mọi quyết định về sức khỏe, tiền bạc, hôn nhân, công việc hay pháp lý là của riêng bạn. Trí Mệnh không chịu trách nhiệm về thiệt hại phát sinh khi dùng báo cáo này làm căn cứ duy nhất để quyết định. Nếu bạn đang gặp khó khăn nghiêm trọng về sức khỏe hay tinh thần, hãy liên hệ người thân hoặc cơ sở y tế ngay.</p>
          <p style={{ fontSize: '.82rem', lineHeight: 1.6, margin: 0 }}>Báo cáo dành riêng cho người có tên trên bìa. Vui lòng không chia sẻ công khai vì có chứa ngày giờ sinh của bạn. Cách chúng tôi dùng dữ liệu cá nhân xem tại trimenh.com/chinh-sach-bao-mat.</p>
        </div>
        <p style={{ textAlign: 'center', fontSize: '.8rem', color: '#52645B', marginTop: '1rem' }}>trimenh.com · Mã báo cáo {report.id}</p>
      </section>
    </article>
  );
}

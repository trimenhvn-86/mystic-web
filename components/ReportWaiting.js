import { useEffect, useRef, useState } from 'react';

/** Chuyển link video thành địa chỉ nhúng. Chỉ nhận YouTube hoặc Vimeo, link khác bỏ qua. */
export function embedUrl(raw) {
  try {
    const u = new URL(String(raw || '').trim());
    if (u.protocol !== 'https:') return null;
    const h = u.hostname.replace(/^www\./, '');
    let id = null;
    if (h === 'youtu.be') id = u.pathname.slice(1);
    else if (h === 'youtube.com' || h === 'm.youtube.com') id = u.pathname.startsWith('/embed/') ? u.pathname.split('/')[2] : u.searchParams.get('v');
    if (id && /^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
    if (h === 'vimeo.com' || h === 'player.vimeo.com') { const m = u.pathname.match(/(\d{6,})/); if (m) return `https://player.vimeo.com/video/${m[1]}`; }
  } catch (_) { /* link sai */ }
  return null;
}
const VIDEO = embedUrl(process.env.NEXT_PUBLIC_REPORT_VIDEO_URL);

const TIPS = [
  'Mỗi chương mở đầu bằng một hình, sau đó là phần luận giải. Đoạn đầu có vạch vàng là ý chính của chương.',
  'Cuối chương có câu hỏi tự phản tư và các dữ kiện đã dùng, để bạn đối chiếu với trải nghiệm của mình.',
  'Nội dung là gợi ý theo quan niệm truyền thống. Điều gì chưa khớp với bạn, cứ nhẹ nhàng bỏ qua.'
];

export default function ReportWaiting({ id, k, name, productName, initial }) {
  const [p, setP] = useState(initial);
  const stop = useRef(false);
  useEffect(() => {
    stop.current = false;
    (async () => {
      while (!stop.current) {
        try {
          const r = await fetch(`/api/bao-cao/tien-do?id=${encodeURIComponent(id)}&k=${encodeURIComponent(k)}&lam=1`, { cache: 'no-store' });
          if (r.ok) { const d = await r.json(); setP(d); if (d.stage === 'xong') { window.location.reload(); return; } if (d.stage === 'cho-duyet') { await new Promise((ok) => setTimeout(ok, 20000)); continue; } }
        } catch (_) { /* mạng chập chờn, thử lại */ }
        await new Promise((ok) => setTimeout(ok, 2500));
      }
    })();
    return () => { stop.current = true; };
  }, [id, k]);

  const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
  const review = p.stage === 'cho-duyet';
  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <div className="rounded-2xl p-7 text-white" style={{ background: 'linear-gradient(155deg,#0E4D39,#0A3A2B)' }}>
        <div className="flex items-center gap-3">
          <img src="/brand/trimenh-logo.png" alt="Logo Trí Mệnh" width={56} height={56} style={{ width: 56, height: 56 }} />
          <span className="text-[#D9B45A] font-semibold tracking-wide">TRÍ MỆNH</span>
        </div>
        <h1 className="text-2xl font-bold mt-5 leading-snug">{review ? 'Báo cáo đang được rà soát' : 'Đang lập báo cáo cho bạn'}</h1>
        <p className="mt-2 text-white/85">{productName} dành riêng cho <b>{name}</b>.</p>
        <div className="mt-5" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ lập báo cáo">
          <div className="h-3 rounded-full bg-white/20 overflow-hidden"><div className="h-full rounded-full bg-[#D4AD54] transition-all duration-700" style={{ width: `${review ? 100 : Math.max(pct, 4)}%` }} /></div>
          <p className="text-sm mt-2 text-white/85">{review ? 'Báo cáo đã lập xong. Đội ngũ Trí Mệnh đang xem lại trước khi gửi bạn.' : `Đã xong ${p.done} trên ${p.total} chương. Thường mất vài phút.`}</p>
        </div>
        <p className="text-sm mt-4 text-white/75">Bạn có thể đóng trang này. Khi báo cáo sẵn sàng, chúng tôi sẽ gửi link qua email của bạn.</p>
      </div>

      <section className="mt-6" aria-label="Hướng dẫn đọc báo cáo">
        <h2 className="text-lg font-bold text-[#0E4D39] mb-3">Trong lúc chờ: cách đọc báo cáo</h2>
        {VIDEO ? (
          <div className="rounded-xl overflow-hidden border border-[#DDE5DE] bg-black" style={{ aspectRatio: '16 / 9' }}>
            <iframe src={VIDEO} title="Video hướng dẫn đọc báo cáo" className="w-full h-full" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
          </div>
        ) : (
          <ul className="space-y-3">{TIPS.map((t, i) => (<li key={i} className="flex gap-3 items-start rounded-xl border border-[#DDE5DE] bg-[#F0FAF3] p-3"><span className="flex-none w-7 h-7 rounded-lg bg-[#146B50] text-white font-bold flex items-center justify-center">{i + 1}</span><span className="text-[#253B32] text-sm leading-relaxed">{t}</span></li>))}</ul>
        )}
      </section>
      <p className="text-xs text-[#52645B] mt-8 text-center">Trang này chỉ mở được bằng link riêng của bạn. Vui lòng không chia sẻ công khai.</p>
    </main>
  );
}

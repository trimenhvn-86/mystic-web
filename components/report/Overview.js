/** Trang "Báo cáo của bạn trong một trang": thư chào + thẻ chỉ số chính. Số liệu lấy từ visuals (code tính), không do AI viết. */
const C = { deep: '#0E4D39', brand: '#146B50', kim: '#D4AD54', mint: '#F0FAF3', line: '#DDE5DE', ink: '#253B32', soft: '#52645B' };
const HANH_MAX = (count) => { const k = Object.keys(count); const m = Math.max(...k.map((h) => count[h])); return m >= 3 ? k.filter((h) => count[h] === m).join(', ') : null; };

export function overviewCards(visuals) {
  const out = [];
  if (!visuals) return out;
  if (visuals.num) {
    const n = visuals.num, L = ['Số chủ đạo', 'Số sứ mệnh', 'Số linh hồn', 'Số nhân cách', 'Số trưởng thành'];
    n.core.forEach((c, i) => out.push({ k: L[i], v: String(c.so), note: [11, 22, 33].includes(c.so) ? 'số bậc thầy' : '', big: true }));
    out.push({ k: `Năm cá nhân ${n.nowYear}`, v: String(n.personalYear), big: true });
    out.push({ k: 'Số còn thiếu trong ngày sinh', v: n.missing.length ? n.missing.join(', ') : 'Không thiếu' });
  }
  if (visuals.tv) {
    const t = visuals.tv, menh = t.palaces.find((p) => p.name === 'Mệnh'), than = t.palaces.find((p) => p.isBody);
    const stars = (p) => (p && p.major.length ? p.major.map((s) => s.ten).join(', ') : 'Vô chính diệu');
    const cur = t.tuoiMu ? t.palaces.find((p) => t.tuoiMu >= p.decadal[0] && t.tuoiMu <= p.decadal[1]) : null;
    out.push({ k: 'Cục', v: t.cuc });
    out.push({ k: 'Mệnh chủ · Thân chủ', v: `${t.menhChu} · ${t.thanChu}` });
    out.push({ k: `Cung Mệnh (${menh ? menh.chi : ''})`, v: stars(menh) });
    out.push({ k: `Cung Thân (tại ${than ? than.name : ''})`, v: stars(than) });
    if (cur) out.push({ k: 'Đại vận đang đi', v: `${cur.decadal[0]} đến ${cur.decadal[1]} tuổi, cung ${cur.name}` });
    out.push({ k: 'Năm sinh âm lịch', v: t.canChiNam });
  }
  if (visuals.bt) {
    const b = visuals.bt, miss = Object.keys(b.count).filter((h) => b.count[h] === 0), mx = HANH_MAX(b.count);
    out.push({ k: 'Nhật chủ', v: `${b.nhatChu.can} (${b.nhatChu.hanh})` });
    out.push({ k: 'Ngũ hành chưa xuất hiện', v: miss.length ? miss.join(', ') : 'Không thiếu' });
    out.push({ k: 'Ngũ hành nhiều', v: mx || 'Cân bằng' });
  }
  return out;
}

export default function Overview({ name, visuals }) {
  const cards = overviewCards(visuals);
  return (
    <section className="report-overview">
      <h2>Thư gửi {name}</h2>
      <p className="report-letter">Chào {name}, báo cáo này được lập riêng cho bạn từ ngày giờ sinh bạn đã cung cấp. Các con số và lá số do máy tính tính theo quy tắc cố định. Phần diễn giải được viết theo quan niệm truyền thống, ở dạng gợi ý và xu hướng, không phải lời phán. Bạn hãy đọc như nghe một người bạn nói về chính mình, giữ lại điều thấy đúng và mỉm cười với điều chưa đúng. Chúc bạn một hành trình hiểu mình thật nhẹ nhàng.</p>
      <p className="report-sign">Đội ngũ Trí Mệnh</p>
      {cards.length > 0 && (
        <>
          <h2 style={{ marginTop: '1.6rem' }}>Báo cáo của bạn trong một trang</h2>
          <div className="report-cards">
            {cards.map((c, i) => (
              <div key={i} className={`report-card${c.big ? ' report-card-big' : ''}`}>
                <span className="report-card-k">{c.k}</span>
                <span className="report-card-v">{c.v}</span>
                {c.note ? <span className="report-card-n">{c.note}</span> : null}
              </div>
            ))}
          </div>
        </>
      )}
      <div className="report-howto">
        <p className="report-howto-t">Cách đọc báo cáo này</p>
        <p>Mỗi chương mở đầu bằng một hình, sau đó là phần luận giải; đoạn đầu có vạch vàng bên trái là ý chính của chương. Câu hỏi cuối chương là chỗ để bạn đối chiếu với trải nghiệm của mình. Điều gì không khớp, cứ bỏ qua: không có hệ thống nào hiểu bạn bằng chính bạn.</p>
      </div>
    </section>
  );
}

/** Lưu đồ "Báo cáo này được tạo ra như thế nào?": quy trình thật của Report Engine, vẽ thành bảy bước hình rắn (4 bước trên, 3 bước dưới). */
const C = { deep: '#0E4D39', brand: '#146B50', kim: '#D4AD54', mint: '#F0FAF3', line: '#DDE5DE', ink: '#253B32', soft: '#52645B' };
const FONT = '"Be Vietnam Pro", Arial, sans-serif';
const r2 = (x) => Math.round(x * 100) / 100;

const STEPS = [
  { t: 'Bạn cung cấp hồ sơ', d: 'Họ tên, ngày sinh, giờ sinh (nếu cần) và giới tính.' },
  { t: 'Máy lập số liệu', d: 'Lá số và các con số do máy tính theo quy tắc cố định, không để AI tự suy đoán.' },
  { t: 'Chọn quy tắc', d: 'Mỗi chương lấy đúng dữ kiện và quy tắc liên quan đến hồ sơ của bạn.' },
  { t: 'Viết thành gợi ý', d: 'Từng chương viết chỉ từ dữ kiện đó, ở dạng xu hướng và dễ hiểu.' },
  { t: 'Máy kiểm tra', d: 'Mỗi đoạn phải dẫn chiếu dữ kiện. Nội dung nhạy cảm hay sao, số không có trong dữ liệu bị loại.' },
  { t: 'Rà soát, phát hành', d: 'Đội ngũ Trí Mệnh xem lại rồi mới gửi báo cáo cho bạn.' },
  { t: 'Tư vấn chuyên gia', d: 'Cần hiểu sâu hơn, bạn liên hệ để được chuyên gia giải đáp về báo cáo.' }
];

function wrap(text, max) {
  const out = []; let cur = '';
  text.split(' ').forEach((w) => { const n = cur ? `${cur} ${w}` : w; if (n.length > max && cur) { out.push(cur); cur = w; } else cur = n; });
  if (cur) out.push(cur);
  return out;
}
const stroke = { fill: 'none', stroke: '#fff', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
const ICONS = [
  () => (<g><circle cx={0} cy={-5} r={5} {...stroke} /><path d="M-11 12 C-11 3, 11 3, 11 12" {...stroke} /></g>),
  () => (<g><rect x={-12} y={-11} width={24} height={16} rx={2.5} {...stroke} /><path d="M-6 12 H6 M0 5 V12" {...stroke} /><path d="M-6 -3 L-2 1 L6 -7" {...stroke} /></g>),
  () => (<g><path d="M-11 -10 H-1 C2 -10 0 -7 0 -7 V11 C0 11 -1 8 -4 8 H-11 Z M11 -10 H1 C-2 -10 0 -7 0 -7 V11 C0 11 1 8 4 8 H11 Z" {...stroke} /></g>),
  () => (<g><path d="M-10 11 L-8 4 L7 -11 L11 -7 L-4 8 Z" {...stroke} /><path d="M4 -8 L8 -4" {...stroke} /></g>),
  () => (<g><path d="M0 -12 L11 -8 V0 C11 7 6 11 0 13 C-6 11 -11 7 -11 0 V-8 Z" {...stroke} /><path d="M-5 1 L-1 5 L6 -3" {...stroke} /></g>),
  () => (<g><circle cx={0} cy={0} r={11} {...stroke} /><path d="M-5 0 L-1 4 L6 -4" {...stroke} /></g>),
  () => (<g><path d="M-12 -9 H12 V5 H3 L-3 11 V5 H-12 Z" {...stroke} /><path d="M-6 -3 H6 M-6 1 H2" {...stroke} /></g>)
];

export default function Process({ rules }) {
  const W = 130, H = 196, GX = 30, X0 = 5, pos = [];
  for (let i = 0; i < 4; i++) pos.push({ x: X0 + i * (W + GX), y: 14 });
  for (let i = 0; i < 3; i++) pos.push({ x: X0 + (3 - i) * (W + GX), y: 256 });
  const cx = (p) => p.x + W / 2;
  const arrow = (x1, y1, x2, y2, k) => {
    const a = Math.atan2(y2 - y1, x2 - x1), hx = (d) => [r2(x2 - 8 * Math.cos(a + d)), r2(y2 - 8 * Math.sin(a + d))];
    const [p1, p2] = [hx(0.5), hx(-0.5)];
    return (<g key={k}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.kim} strokeWidth={3} strokeLinecap="round" /><polyline points={`${p1[0]},${p1[1]} ${x2},${y2} ${p2[0]},${p2[1]}`} fill="none" stroke={C.kim} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></g>);
  };
  return (
    <section className="report-process" aria-label="Báo cáo này được tạo ra như thế nào">
      <h2>Báo cáo này được tạo ra như thế nào?</h2>
      <p style={{ fontSize: '.92rem' }}>Để bạn yên tâm về nguồn gốc của từng con số và từng đoạn chữ, đây là quy trình thật mà hệ thống đã làm với hồ sơ của bạn{rules ? ` (bộ quy tắc ${rules})` : ''}.</p>
      <svg viewBox="0 0 690 470" width="100%" style={{ display: 'block', margin: '1rem 0 0', height: 'auto' }} role="img" aria-label="Lưu đồ bảy bước tạo báo cáo">
        {pos.slice(0, 3).map((p, i) => arrow(p.x + W + 3, p.y + 98, pos[i + 1].x - 3, p.y + 98, `a${i}`))}
        {arrow(cx(pos[3]), pos[3].y + H + 3, cx(pos[4]), pos[4].y - 3, 'down')}
        {[4, 5].map((i) => arrow(pos[i].x - 3, pos[i].y + 98, pos[i + 1].x + W + 3, pos[i].y + 98, `b${i}`))}
        {STEPS.map((s, i) => {
          const p = pos[i], Icon = ICONS[i], last = i === STEPS.length - 1;
          const t = wrap(s.t, 19), d = wrap(s.d, 21).slice(0, 6);
          return (
            <g key={i}>
              <rect x={p.x} y={p.y} width={W} height={H} rx={14} fill={C.mint} stroke={last ? C.kim : C.line} strokeWidth={last ? 3 : 1.5} />
              <circle cx={cx(p)} cy={p.y + 36} r={26} fill={last ? C.kim : C.deep} />
              <g transform={`translate(${cx(p)} ${p.y + 36})`}><Icon /></g>
              <circle cx={p.x + 18} cy={p.y + 18} r={11} fill="#fff" stroke={last ? C.kim : C.brand} strokeWidth={2} />
              <text x={p.x + 18} y={p.y + 23} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.deep} fontFamily={FONT}>{i + 1}</text>
              {t.map((l, k) => <text key={k} x={cx(p)} y={p.y + 82 + k * 16} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.deep} fontFamily={FONT}>{l}</text>)}
              {d.map((l, k) => <text key={k} x={cx(p)} y={p.y + 82 + t.length * 16 + 6 + k * 15} textAnchor="middle" fontSize={11} fill={C.ink} fontFamily={FONT}>{l}</text>)}
            </g>
          );
        })}
        <image href="/brand/trimenh-logo.png" x={X0 + 15} y={282} width={100} height={100} opacity={0.9} />
        <text x={X0 + 65} y={398} textAnchor="middle" fontSize={11} fill={C.soft} fontFamily={FONT}>Trí Mệnh đồng hành</text>
      </svg>
    </section>
  );
}

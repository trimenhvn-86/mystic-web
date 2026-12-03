/**
 * Sáu minh họa chuyên mục 512 x 512: nét mảnh, xanh ngọc và vàng kim trên nền ngà. Trang trí, ẩn khỏi trình đọc màn hình.
 */
const J = '#146B50', G = '#D4AD54', S = '#EDF5EF', W = '#FFFFFF', L = '#C9D5CD';
const base = { fill: 'none', stroke: J, strokeWidth: 8, strokeLinecap: 'round', strokeLinejoin: 'round' };
const star = (cx, cy, r) => { const k = r * 0.2; return `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`; };

function Lich() {
  const dots = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    if (r === 1 && c === 2) continue;
    dots.push(<circle key={`${r}${c}`} cx={148 + c * 72} cy={262 + r * 58} r="11" fill={L} />);
  }
  return (
    <g>
      <rect x="92" y="128" width="328" height="296" rx="36" fill={W} {...base} />
      <path d="M92 164a36 36 0 0 1 36-36h256a36 36 0 0 1 36 36v38H92z" fill={J} stroke={J} strokeWidth="8" />
      <path d="M176 100v52M336 100v52" stroke={G} strokeWidth="16" strokeLinecap="round" />
      {dots}
      <circle cx="292" cy="320" r="26" fill={G} />
      <path d="M279 320l9 9 17-19" {...base} stroke={J} strokeWidth="8" />
      <circle cx="436" cy="104" r="32" fill={G} opacity="0.9" />
    </g>
  );
}
function ThanSo() {
  const pl = [[256 + 150 * Math.cos(-0.7), 256 + 150 * Math.sin(-0.7)], [256 + 150 * Math.cos(1.45), 256 + 150 * Math.sin(1.45)], [256 + 150 * Math.cos(3.5), 256 + 150 * Math.sin(3.5)]];
  return (
    <g>
      <circle cx="256" cy="256" r="150" {...base} />
      <circle cx="256" cy="256" r="100" {...base} stroke={G} strokeDasharray="4 18" />
      <circle cx="256" cy="256" r="58" fill={J} />
      <text x="256" y="281" textAnchor="middle" fontSize="72" fontWeight="700" fill="#FAF8F1" fontFamily="'Be Vietnam Pro', Arial, sans-serif">9</text>
      {pl.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="20" fill={i === 1 ? J : G} stroke={W} strokeWidth="6" />)}
    </g>
  );
}
function Menh() {
  const R = 150, pts = [-90, -18, 54, 126, 198].map((a) => [256 + R * Math.cos((a * Math.PI) / 180), 268 + R * Math.sin((a * Math.PI) / 180)]);
  const poly = pts.map((p) => p.join(',')).join(' ');
  const star5 = [0, 2, 4, 1, 3, 0].map((i) => pts[i].join(',')).join(' ');
  const fills = [J, G, W, S, G];
  return (
    <g>
      <polygon points={poly} {...base} />
      <polyline points={star5} {...base} stroke={G} strokeWidth="5" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="34" fill={fills[i]} {...base} strokeWidth="7" />)}
      <circle cx="256" cy="268" r="12" fill={J} />
    </g>
  );
}
function TuoiHop() {
  return (
    <g>
      <circle cx="200" cy="256" r="112" fill={J} fillOpacity="0.14" {...base} />
      <circle cx="312" cy="256" r="112" fill={G} fillOpacity="0.28" {...base} stroke={G} />
      <path d={star(256, 256, 34)} fill={J} />
      <circle cx="140" cy="150" r="9" fill={G} /><circle cx="376" cy="364" r="9" fill={J} />
    </g>
  );
}
function TuVi() {
  const cells = [[136, 136], [216, 136], [296, 136], [376, 136], [376, 216], [376, 296], [376, 376], [296, 376], [216, 376], [136, 376], [136, 296], [136, 216]];
  return (
    <g>
      <rect x="96" y="96" width="320" height="320" rx="28" fill={W} {...base} />
      <path d="M176 96v320M336 96v320M96 176h320M96 336h320" {...base} strokeWidth="5" />
      <rect x="180" y="180" width="152" height="152" fill={S} stroke="none" />
      <path d={star(256, 256, 62)} fill={G} />
      {cells.map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r="9" fill={i % 4 === 0 ? J : L} />)}
    </g>
  );
}
function Tarot() {
  const card = (rot, fill) => <rect x="186" y="116" width="140" height="240" rx="18" fill={fill} {...base} transform={`rotate(${rot} 256 400)`} />;
  return (
    <g>
      {card(-18, S)}{card(18, S)}{card(0, W)}
      <path d={star(256, 212, 40)} fill={G} />
      <circle cx="256" cy="302" r="18" fill="none" stroke={J} strokeWidth="6" />
      <path d="M214 140h8M290 140h8M214 332h8M290 332h8" {...base} strokeWidth="6" />
    </g>
  );
}

const ICON = { 'lich-ngay-tot': Lich, 'than-so-hoc': ThanSo, 'than-so-hoc-hub': ThanSo, 'menh-phong-thuy': Menh, 'tuoi-tuong-hop': TuoiHop, 'tu-vi': TuVi, tarot: Tarot };

export default function HubIcon({ hub = 'lich-ngay-tot', className = '' }) {
  const Art = ICON[hub] || Lich;
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" focusable="false" className={`block w-full h-full ${className}`}>
      <rect width="512" height="512" fill={S} />
      <Art />
    </svg>
  );
}

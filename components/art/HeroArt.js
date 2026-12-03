/** Minh họa hero 1200 x 1000: vòng lịch 12 chi, mặt trời, núi và mây. Nét mảnh, xanh ngọc và vàng kim, nền trong suốt. */
const J = '#146B50', G = '#D4AD54';
export default function HeroArt({ className = '' }) {
  const cx = 600, cy = 470;
  const chi = Array.from({ length: 12 }, (_, i) => { const a = ((i * 30 - 90) * Math.PI) / 180; return [cx + 300 * Math.cos(a), cy + 300 * Math.sin(a)]; });
  const rays = Array.from({ length: 16 }, (_, i) => { const a = (i * 22.5 * Math.PI) / 180; return [cx + 106 * Math.cos(a), cy + 106 * Math.sin(a), cx + (i % 2 ? 122 : 134) * Math.cos(a), cy + (i % 2 ? 122 : 134) * Math.sin(a)]; });
  return (
    <svg viewBox="0 0 1200 1000" aria-hidden="true" focusable="false" className={`block w-full h-auto ${className}`}>
      <circle cx={cx} cy={cy} r="300" fill="#EDF5EF" stroke={J} strokeWidth="4" />
      <circle cx={cx} cy={cy} r="240" fill="none" stroke="#C9D5CD" strokeWidth="3" strokeDasharray="3 14" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="190" fill="#FFFFFF" stroke="#DDE5DE" strokeWidth="3" />
      {chi.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i % 3 === 0 ? 13 : 8} fill={i % 3 === 0 ? G : J} />)}
      {rays.map((r, i) => <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke={G} strokeWidth="6" strokeLinecap="round" />)}
      <circle cx={cx} cy={cy} r="88" fill={G} />
      <circle cx={cx} cy={cy} r="88" fill="none" stroke="#FFFFFF" strokeWidth="6" opacity="0.6" />
      <path d="M1010 180a64 64 0 1 0 0 112a50 50 0 1 1 0-112z" fill={G} />
      <path d="M0 880L220 650L360 770L520 570L700 790L860 630L1200 900V1000H0Z" fill="#D3E6DB" />
      <path d="M0 935L260 770L420 865L640 705L860 885L1040 785L1200 945V1000H0Z" fill={J} />
      <path d="M130 250h170a32 32 0 0 0 0-64a54 54 0 0 0-102-8a38 38 0 0 0-68 72z" fill="#FFFFFF" stroke={J} strokeWidth="5" strokeLinejoin="round" />
      <path d="M880 760h150a28 28 0 0 0 0-56a46 46 0 0 0-88-6a32 32 0 0 0-62 62z" fill="#FFFFFF" stroke={G} strokeWidth="5" strokeLinejoin="round" transform="translate(-40 -10)" />
      <circle cx="170" cy="470" r="10" fill={G} /><circle cx="1060" cy="520" r="8" fill={J} /><circle cx="250" cy="330" r="6" fill={J} />
    </svg>
  );
}

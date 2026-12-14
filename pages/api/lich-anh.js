import { ImageResponse } from 'next/og';
import qrcode from 'qrcode-generator';
import { convertSolar2Lunar, getCanChiNam, getCanChiNgay } from '../../lib/lunar';
import { getTruc, getSao28, getSuggestedActivities } from '../../lib/dayQuality';
import { getGioHoangDao } from '../../lib/gioHoangDao';
import { validDate } from '../../lib/slugGuard';

export const config = { runtime: 'edge' };

const THU_VN = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];

const LEVEL_COLOR = {
  5: '#34D399',
  4: '#A3E635',
  3: '#FBBF24',
  2: '#FB923C',
  1: '#F87171'
};

const CREAM = '#F3EEE1';
const GOLD = '#E0B45C';
const MUTED = '#8D96B8';
const GREEN = '#34D399';
const RED = '#F87171';

function pad(n) {
  return String(n).padStart(2, '0');
}

function LogoMark() {
  return (
    <div
      style={{
        display: 'flex',
        width: 42,
        height: 42,
        borderRadius: '50%',
        border: `2.5px solid ${GOLD}`,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10
      }}
    >
      <span style={{ display: 'flex', fontSize: 17, fontWeight: 800, color: GOLD }}>TM</span>
    </div>
  );
}

function MiniCheck({ color = GREEN, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'flex', marginRight: 7 }}>
      <path d="M4 12.5l5 5 11-11" fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MiniX({ color = RED, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'flex', marginRight: 7 }}>
      <path d="M5 5l14 14M19 5L5 19" fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

function CheckChip({ text }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '7px 16px',
        borderRadius: 999,
        background: 'rgba(52,211,153,0.14)',
        border: '1px solid rgba(52,211,153,0.4)',
        color: GREEN,
        fontSize: 17,
        fontWeight: 600,
        marginRight: 10,
        marginBottom: 10
      }}
    >
      <MiniCheck /> {text}
    </div>
  );
}

function XChip({ text }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '7px 16px',
        borderRadius: 999,
        background: 'rgba(248,113,113,0.14)',
        border: '1px solid rgba(248,113,113,0.4)',
        color: RED,
        fontSize: 17,
        fontWeight: 600,
        marginRight: 10,
        marginBottom: 10
      }}
    >
      <MiniX /> {text}
    </div>
  );
}

function QRCodeSVG({ url, size = 92 }) {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const count = qr.getModuleCount();
  const cell = size / count;
  const rects = [];
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        rects.push(<rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill="#0B0E1A" />);
      }
    }
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'flex' }}>
      <rect x="0" y="0" width={size} height={size} fill="#FFFFFF" rx="8" />
      {rects}
    </svg>
  );
}

const FONT_FILES = [
  [400, new URL('../../lib/fonts/bvp-400.ttf', import.meta.url)],
  [700, new URL('../../lib/fonts/bvp-700.ttf', import.meta.url)]
];
let fontsPromise = null;
/** Be Vietnam Pro (đã gộp bộ latin và vietnamese) để ảnh hiển thị đủ dấu tiếng Việt. */
function loadFonts() {
  if (!fontsPromise) {
    fontsPromise = Promise.all(FONT_FILES.map(async ([weight, url]) => ({ name: 'Be Vietnam Pro', data: await fetch(url).then((r) => r.arrayBuffer()), weight, style: 'normal' })));
  }
  return fontsPromise;
}

export default async function handler(req) {
  const { searchParams } = new URL(req.url);
  const dd = Number(searchParams.get('dd'));
  const mm = Number(searchParams.get('mm'));
  const yyyy = Number(searchParams.get('yyyy'));

  if (!dd || !mm || !yyyy) {
    return new Response('Thiếu tham số ngày', { status: 400 });
  }
  // Chặn ngày ảo / năm lạ: mỗi tổ hợp lạ là một lần dựng ảnh 1080x1080 tốn tiền
  if (!validDate(dd, mm, yyyy, 1900, 2100)) {
    return new Response('Ngày không hợp lệ', { status: 400 });
  }

  const lunar = convertSolar2Lunar(dd, mm, yyyy);
  const canChiNam = getCanChiNam(lunar.year);
  const canChiNgay = getCanChiNgay(dd, mm, yyyy);
  const truc = getTruc(dd, mm, yyyy, lunar.month);
  const activities = getSuggestedActivities(truc);
  const dow = new Date(yyyy, mm - 1, dd).getDay();
  const thu = THU_VN[dow];
  const pageUrl = `https://trimenh.com/xem-ngay-tot/ngay-${pad(dd)}-thang-${pad(mm)}-nam-${yyyy}`;

  const isGood = activities.isGoodDay;
  const G1 = '#168653', G2 = '#0E4D39', MINT = '#F0FAF3', LINE = '#CFE8D8', TXT = '#253B32', SUB = '#52645B';
  const gio = getGioHoangDao(dd, mm, yyyy);

  return new ImageResponse(
    (
      <div style={{ width: '1080px', height: '1080px', display: 'flex', background: '#F0FAF3', padding: '48px', fontFamily: 'Be Vietnam Pro' }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, background: '#FFFFFF', border: `3px solid ${LINE}`, borderRadius: 40, overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'center', background: G1, color: '#FFFFFF', fontSize: 34, fontWeight: 700, padding: '22px 0', letterSpacing: 3, flexShrink: 0 }}>
            THÁNG {mm} · {yyyy}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 16 }}>
            <div style={{ display: 'flex', fontSize: 200, fontWeight: 700, color: G2, lineHeight: 1 }}>{pad(dd)}</div>
            <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: TXT, letterSpacing: 4, marginTop: 6 }}>{thu}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: MINT, borderRadius: 24, margin: '20px 70px 0', padding: '14px 0' }}>
            <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: G2 }}>{lunar.day} tháng {lunar.month}{lunar.leap ? ' nhuận' : ''} âm lịch</div>
            <div style={{ display: 'flex', fontSize: 26, color: SUB, marginTop: 4 }}>Năm {canChiNam}</div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 16 }}>
            <div style={{ display: 'flex', fontSize: 26, color: SUB, marginRight: 18 }}>Ngày {canChiNgay}</div>
            <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, padding: '6px 20px', borderRadius: 999, background: isGood ? '#E3F4E9' : '#FFF1D6', color: isGood ? G2 : '#8A5A00' }}>
              {isGood ? 'Ngày Hoàng đạo' : 'Ngày Hắc đạo'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', margin: '18px 70px 0' }}>
            <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, color: G2, marginBottom: 8 }}>Giờ Hoàng đạo</div>
            <div style={{ display: 'flex', flexWrap: 'wrap' }}>
              {gio.map((g) => (
                <div key={g.chi} style={{ display: 'flex', flexDirection: 'column', width: 262, background: MINT, border: `2px solid ${LINE}`, borderRadius: 16, padding: '8px 16px', marginRight: 14, marginBottom: 10 }}>
                  <div style={{ display: 'flex', fontSize: 25, fontWeight: 700, color: G2 }}>Giờ {g.chi}</div>
                  <div style={{ display: 'flex', fontSize: 21, color: SUB }}>{g.khung}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', padding: '0 70px 34px' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <QRCodeSVG url={pageUrl} size={96} />
              <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 18 }}>
                <div style={{ display: 'flex', fontSize: 22, color: TXT, fontWeight: 700 }}>Quét QR để xem chi tiết</div>
                <div style={{ display: 'flex', fontSize: 20, color: SUB, marginTop: 2 }}>Âm lịch, giờ tốt, việc nên làm</div>
              </div>
            </div>
            <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: G1 }}>TriMenh.com</div>
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 1080, fonts: await loadFonts(), headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400' } }
  );
}

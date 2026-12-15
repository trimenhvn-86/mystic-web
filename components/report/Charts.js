/** Biểu đồ SVG cho báo cáo. Màu theo bộ nhận diện TriMenh. Mọi số liệu lấy từ lib/report/visuals.js (code tính), không do AI viết. */
const C = { deep: '#0E4D39', brand: '#146B50', kim: '#D4AD54', mint: '#F0FAF3', mint2: '#E3F3E9', line: '#DDE5DE', ink: '#253B32', soft: '#52645B', red: '#B3261E' };
const FONT = '"Be Vietnam Pro", Arial, sans-serif';
const r2 = (x) => Math.round(x * 100) / 100;
const T = (props) => <text fontFamily={FONT} {...props} />;

function Fig({ label, caption, children }) {
  return (
    <figure className="report-fig" style={{ margin: '1.2rem 0', breakInside: 'avoid' }}>
      <div role="img" aria-label={label}>{children}</div>
      {caption && <figcaption style={{ fontSize: '.8rem', color: C.soft, marginTop: '.3rem', textAlign: 'center' }}>{caption}</figcaption>}
    </figure>
  );
}
const svgProps = (vb) => ({ viewBox: vb, width: '100%', style: { height: 'auto', display: 'block' }, xmlns: 'http://www.w3.org/2000/svg' });

/* ---------- Thần số học ---------- */
export function CoreChart({ core }) {
  const labels = ['Chủ đạo', 'Sứ mệnh', 'Linh hồn', 'Nhân cách', 'Trưởng thành'];
  return (
    <Fig label="Năm chỉ số cốt lõi của bạn" caption="Số 11, 22, 33 là số bậc thầy nên được viền vàng.">
      <svg {...svgProps('0 0 640 140')}>
        {core.map((c, i) => {
          const cx = 64 + 128 * i, master = [11, 22, 33].includes(c.so);
          return (
            <g key={i}>
              <circle cx={cx} cy={54} r={40} fill={i === 0 ? C.deep : C.brand} stroke={master ? C.kim : 'none'} strokeWidth={5} />
              <T x={cx} y={66} textAnchor="middle" fontSize={34} fontWeight={700} fill="#fff">{c.so}</T>
              <T x={cx} y={120} textAnchor="middle" fontSize={14} fill={C.ink}>{labels[i]}</T>
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}

export function BirthGrid({ counts, missing }) {
  const layout = [[3, 6, 9], [2, 5, 8], [1, 4, 7]];
  return (
    <Fig label="Biểu đồ ngày sinh dạng lưới 3 nhân 3" caption={missing.length ? `Ô nhạt, nét đứt là các số không có trong ngày sinh: ${missing.join(', ')}.` : 'Ngày sinh có đủ các số từ 1 đến 9.'}>
      <svg {...svgProps('0 0 300 300')} style={{ height: 'auto', display: 'block', maxWidth: 320, margin: '0 auto' }}>
        {layout.map((row, r) => row.map((n, c) => {
          const k = counts[n] || 0, x = 10 + c * 95, y = 10 + r * 95;
          return (
            <g key={n}>
              <rect x={x} y={y} width={85} height={85} rx={12} fill={k ? C.mint2 : '#fff'} stroke={k ? C.brand : C.line} strokeWidth={k ? 2 : 1.5} strokeDasharray={k ? '0' : '5 4'} />
              <T x={x + 42.5} y={y + 54} textAnchor="middle" fontSize={k > 2 ? 24 : 32} fontWeight={700} fill={k ? C.deep : '#C5CFC8'}>{k ? String(n).repeat(k) : n}</T>
            </g>
          );
        }))}
      </svg>
    </Fig>
  );
}

export function CycleChart({ items, age, kind }) {
  const color = kind === 'thach' ? C.soft : C.brand;
  const name = kind === 'thach' ? 'Thử thách' : 'Đỉnh cao';
  const n = items.length, segW = 600 / n, x0 = 20;
  // Mỗi giai đoạn rộng bằng nhau cho dễ đọc; vị trí của bạn nội suy trong giai đoạn đang đi.
  const endOf = (it, i) => (it.den === null || it.den === undefined ? Math.max(90, it.tu + 20) : it.den);
  let mark = null;
  items.forEach((it, i) => { const e = endOf(it, i); if (mark === null && age >= it.tu && age <= e) mark = x0 + i * segW + ((age - it.tu) / Math.max(1, e - it.tu)) * (segW - 4); });
  return (
    <Fig label={`${kind === 'thach' ? 'Bốn thử thách' : 'Bốn đỉnh cao'} theo độ tuổi`} caption="Độ tuổi tính theo cách phổ biến của Thần số học, mang tính tham khảo. Các giai đoạn vẽ rộng bằng nhau để dễ đọc.">
      <svg {...svgProps('0 0 640 150')}>
        {items.map((it, i) => {
          const x = x0 + i * segW;
          return (
            <g key={i}>
              <rect x={x} y={44} width={segW - 4} height={58} rx={9} fill={i % 2 ? color : C.deep} />
              <T x={x + (segW - 4) / 2} y={82} textAnchor="middle" fontSize={28} fontWeight={700} fill="#fff">{it.so}</T>
              <T x={x + (segW - 4) / 2} y={122} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.ink}>{it.den === null || it.den === undefined ? `Từ ${it.tu} tuổi` : `${it.tu} đến ${it.den} tuổi`}</T>
              <T x={x + (segW - 4) / 2} y={139} textAnchor="middle" fontSize={11.5} fill={C.soft}>{name} {i + 1}</T>
            </g>
          );
        })}
        {mark !== null && (
          <g>
            <polygon points={`${mark - 7},26 ${mark + 7},26 ${mark},38`} fill={C.kim} />
            <T x={Math.min(Math.max(mark, 60), 580)} y={18} textAnchor="middle" fontSize={12} fontWeight={600} fill={C.ink}>Bạn: {age} tuổi</T>
          </g>
        )}
      </svg>
    </Fig>
  );
}

export function MonthBars({ forecast, nowYear, personalYear }) {
  const base = 150, maxH = 100;
  return (
    <Fig label="Số tháng cá nhân trong 12 tháng tới" caption={`Năm cá nhân ${nowYear} là số ${personalYear}. Cột cao là tháng có số lớn hơn; số trên cột là số tháng cá nhân.`}>
      <svg {...svgProps('0 0 640 190')}>
        <line x1={14} x2={626} y1={base} y2={base} stroke={C.line} strokeWidth={2} />
        {forecast.map((f, i) => {
          const h = Math.max(10, (Math.min(f.thang, 9) / 9) * maxH), x = 20 + i * 50;
          const m = (f.label.match(/(\d+)\//) || [])[1] || (f.label.match(/\d+/) || [''])[0];
          return (
            <g key={i}>
              <rect x={x} y={base - h} width={38} height={h} rx={6} fill={i === 0 ? C.kim : C.brand} />
              <T x={x + 19} y={base - h - 6} textAnchor="middle" fontSize={14} fontWeight={700} fill={C.ink}>{f.thang}</T>
              <T x={x + 19} y={base + 17} textAnchor="middle" fontSize={12} fill={C.ink}>T{m}</T>
              <T x={x + 19} y={base + 32} textAnchor="middle" fontSize={10} fill={C.soft}>năm {f.nam}</T>
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}

/* ---------- Tử Vi ---------- */
const GRID = [['Tỵ', 'Ngọ', 'Mùi', 'Thân'], ['Thìn', null, null, 'Dậu'], ['Mão', null, null, 'Tuất'], ['Dần', 'Sửu', 'Tý', 'Hợi']];
const sangAbbr = (s) => { const t = String(s || '').toLowerCase(); if (!t) return ''; if (t.startsWith('miế')) return 'M'; if (t.startsWith('vượ')) return 'V'; if (t.startsWith('đắc')) return 'Đ'; if (t.startsWith('lợi')) return 'L'; if (t.startsWith('bìn')) return 'B'; if (t.startsWith('bất')) return 'b'; if (t.startsWith('hãm')) return 'H'; return t[0].toUpperCase(); };
function wrapList(list, max, lines) {
  const out = []; let cur = '';
  for (const s of list) {
    const next = cur ? `${cur}, ${s}` : s;
    if (next.length > max && cur) { out.push(cur + ','); cur = s; if (out.length === lines) break; } else cur = next;
  }
  if (out.length < lines && cur) out.push(cur);
  const used = out.join(' ').split(', ').length;
  if (list.length > used + 0 && out.length) { const l = out[out.length - 1]; if (!l.endsWith('…')) out[out.length - 1] = l.replace(/,$/, '') + ' …'; }
  return out.slice(0, lines);
}

export function TuViChart({ tv }) {
  const W = 170, H = 176, ox = 14, oy = 14;
  const byChi = {}; tv.palaces.forEach((p) => { byChi[p.chi] = p; });
  return (
    <Fig label="Lá số Tử Vi 12 cung" caption="Chữ M, V, Đ, L, B, H sau tên sao là độ sáng: Miếu, Vượng, Đắc, Lợi, Bình, Hãm. Cung có viền vàng là cung Thân. Quy ước tính theo bộ TRIMENH-TUVI-VN.">
      <svg {...svgProps('0 0 708 732')}>
        <rect x={ox} y={oy} width={W * 4} height={H * 4} fill="#fff" stroke={C.brand} strokeWidth={2} />
        {GRID.map((row, r) => row.map((chi, c) => {
          const x = ox + c * W, y = oy + r * H;
          if (!chi) return null;
          const p = byChi[chi]; if (!p) return null;
          const isMenh = p.name === 'Mệnh';
          const minors = wrapList(p.minor, 25, 3);
          return (
            <g key={chi}>
              <rect x={x} y={y} width={W} height={H} fill={isMenh ? C.mint2 : '#fff'} stroke={p.isBody ? C.kim : C.line} strokeWidth={p.isBody ? 3.5 : 1.2} />
              <T x={x + 8} y={y + 17} fontSize={11} fill={C.soft}>{p.can} {p.chi}</T>
              <T x={x + W - 8} y={y + 18} textAnchor="end" fontSize={13} fontWeight={700} fill={C.deep}>{p.name}{p.isBody ? ' · Thân' : ''}</T>
              {p.major.length === 0 && <T x={x + 8} y={y + 42} fontSize={12} fontStyle="italic" fill={C.soft}>Vô chính diệu</T>}
              {p.major.slice(0, 4).map((s, i) => (
                <T key={i} x={x + 8} y={y + 40 + i * 17} fontSize={13} fontWeight={700} fill={C.brand}>{s.ten}{s.sang ? <tspan fontSize={11} fontWeight={600} fill={sangAbbr(s.sang) === 'H' ? C.red : C.soft}> ({sangAbbr(s.sang)})</tspan> : null}</T>
              ))}
              {minors.map((l, i) => <T key={i} x={x + 8} y={y + 40 + Math.min(p.major.length, 4) * 17 + 14 + i * 14} fontSize={10.5} fill={C.ink}>{l}</T>)}
              <T x={x + 8} y={y + H - 8} fontSize={10.5} fill={C.soft}>Đại vận {p.decadal[0]}–{p.decadal[1]}</T>
            </g>
          );
        }))}
        <rect x={ox + W} y={oy + H} width={W * 2} height={H * 2} fill={C.mint} stroke={C.line} strokeWidth={1.2} />
        <T x={ox + W * 2} y={oy + H + 50} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.kim}>TRÍ MỆNH · LÁ SỐ TỬ VI</T>
        <T x={ox + W * 2} y={oy + H + 90} textAnchor="middle" fontSize={22} fontWeight={700} fill={C.deep}>{tv.name}</T>
        <T x={ox + W * 2} y={oy + H + 120} textAnchor="middle" fontSize={13} fill={C.ink}>Dương lịch {tv.dob}{tv.hour !== null && tv.hour !== undefined ? `, giờ ${tv.hour}h` : ''}</T>
        <T x={ox + W * 2} y={oy + H + 142} textAnchor="middle" fontSize={13} fill={C.ink}>Âm lịch {tv.amLich} · năm {tv.canChiNam}</T>
        <T x={ox + W * 2} y={oy + H + 180} textAnchor="middle" fontSize={14} fill={C.ink}>{tv.cuc}</T>
        <T x={ox + W * 2} y={oy + H + 204} textAnchor="middle" fontSize={13} fill={C.ink}>Mệnh chủ: {tv.menhChu} · Thân chủ: {tv.thanChu}</T>
        {tv.tuoiMu ? <T x={ox + W * 2} y={oy + H + 228} textAnchor="middle" fontSize={13} fill={C.soft}>Tuổi mụ hiện tại: {tv.tuoiMu}</T> : null}
      </svg>
    </Fig>
  );
}

const SANG_VAL = (s) => { const a = sangAbbr(s); return a === 'M' || a === 'V' ? 3 : a === 'Đ' || a === 'L' ? 2 : a === 'B' ? 1 : 0; };
export function TuViRadar({ tv }) {
  const cx = 210, cy = 210, R = 130, n = tv.palaces.length;
  const val = (p) => (p.major.length ? p.major.reduce((a, s) => a + SANG_VAL(s.sang), 0) / p.major.length : 0);
  const pt = (i, v) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [r2(cx + Math.cos(a) * R * (v / 3)), r2(cy + Math.sin(a) * R * (v / 3))]; };
  const ring = (v) => tv.palaces.map((_, i) => pt(i, v).join(',')).join(' ');
  const poly = tv.palaces.map((p, i) => pt(i, val(p)).join(',')).join(' ');
  const empty = tv.palaces.filter((p) => !p.major.length).map((p) => p.name);
  return (
    <Fig label="Độ sáng chính tinh theo từng cung" caption={`Hình tham khảo, tính từ độ sáng của chính tinh tại mỗi cung (Miếu, Vượng cao nhất; Đắc, Lợi khá; Bình trung bình; Hãm thấp). Không phải điểm số vận mệnh.${empty.length ? ` Cung vô chính diệu (không có chính tinh) nằm ở tâm: ${empty.join(', ')}.` : ''}`}>
      <svg {...svgProps('0 0 420 420')} style={{ height: 'auto', display: 'block', maxWidth: 440, margin: '0 auto' }}>
        {[1, 2, 3].map((v) => <polygon key={v} points={ring(v)} fill="none" stroke={C.line} strokeWidth={1.2} />)}
        {tv.palaces.map((p, i) => { const [x, y] = pt(i, 3), [lx, ly] = pt(i, 3.55); return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke={C.line} strokeWidth={1} />
            <T x={lx} y={ly + 4} textAnchor="middle" fontSize={11.5} fontWeight={p.name === 'Mệnh' ? 700 : 500} fill={p.name === 'Mệnh' ? C.deep : C.ink}>{p.name}</T>
          </g>
        ); })}
        <polygon points={poly} fill="rgba(20,107,80,.22)" stroke={C.brand} strokeWidth={2.5} strokeLinejoin="round" />
        {tv.palaces.map((p, i) => { const [x, y] = pt(i, val(p)); return <circle key={i} cx={x} cy={y} r={3.5} fill={C.deep} />; })}
      </svg>
    </Fig>
  );
}

export function DecadeBar({ tv }) {
  const list = tv.palaces.slice().sort((a, b) => a.decadal[0] - b.decadal[0]).slice(0, 9);
  const now = tv.tuoiMu;
  return (
    <Fig label="Các đại vận mười năm" caption={now ? `Ô xanh đậm là đại vận bạn đang đi (tuổi mụ ${now}). Số trên ô là độ tuổi, tên bên dưới là cung đại vận đặt tại.` : 'Số trên ô là độ tuổi, tên bên dưới là cung đại vận đặt tại.'}>
      <svg {...svgProps('0 0 720 100')}>
        {list.map((p, i) => {
          const x = 2 + i * 80, on = now && now >= p.decadal[0] && now <= p.decadal[1];
          return (
            <g key={i}>
              <rect x={x} y={8} width={76} height={72} rx={9} fill={on ? C.deep : C.mint2} stroke={on ? C.kim : C.line} strokeWidth={on ? 3 : 1} />
              <T x={x + 38} y={36} textAnchor="middle" fontSize={15} fontWeight={700} fill={on ? '#fff' : C.deep}>{p.decadal[0]}–{p.decadal[1]}</T>
              <T x={x + 38} y={60} textAnchor="middle" fontSize={12} fill={on ? '#fff' : C.ink}>{p.name}</T>
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}

/* ---------- Bát Tự ---------- */
const HANH = { Kim: '#8A8F98', Mộc: '#2E7D4F', Hỏa: '#C0392B', Thủy: '#2B6CB0', Thổ: '#A9792B' };
export function BatTuPillars({ bt }) {
  const order = ['Trụ giờ', 'Trụ ngày', 'Trụ tháng', 'Trụ năm'];
  const cols = order.map((n) => bt.pillars.find((p) => p.ten === n) || { ten: n, none: true });
  return (
    <Fig label="Tứ trụ" caption="Chấm màu cạnh mỗi chữ là ngũ hành (Kim, Mộc, Thủy, Hỏa, Thổ) của thiên can và địa chi. Viền vàng là trụ ngày, chứa Nhật chủ.">
      <svg {...svgProps('0 0 640 200')}>
        {cols.map((p, i) => {
          const x = 8 + i * 158, day = p.ten === 'Trụ ngày';
          return (
            <g key={p.ten}>
              <rect x={x} y={8} width={148} height={184} rx={12} fill={day ? C.mint2 : '#fff'} stroke={day ? C.kim : C.line} strokeWidth={day ? 3.5 : 1.3} />
              <T x={x + 74} y={32} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.soft}>{p.ten}</T>
              {p.none ? <T x={x + 74} y={110} textAnchor="middle" fontSize={12} fill={C.soft}>Không biết giờ sinh</T> : (
                <>
                  <circle cx={x + 30} cy={72} r={6} fill={HANH[p.hanhCan] || C.soft} />
                  <T x={x + 48} y={82} fontSize={24} fontWeight={700} fill={C.deep}>{p.can}</T>
                  <T x={x + 48} y={102} fontSize={11} fill={C.soft}>{p.hanhCan}{day ? ' · Nhật chủ' : ''}</T>
                  <circle cx={x + 30} cy={140} r={6} fill={HANH[p.hanhChi] || C.soft} />
                  <T x={x + 48} y={150} fontSize={24} fontWeight={700} fill={C.deep}>{p.chi}</T>
                  <T x={x + 48} y={170} fontSize={11} fill={C.soft}>{p.hanhChi}</T>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}

export function ElementBars({ bt }) {
  const list = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
  const max = Math.max(4, ...list.map((h) => bt.count[h] || 0));
  return (
    <Fig label="Số lượng từng ngũ hành trong tứ trụ" caption="Đếm các thiên can và địa chi (không tính tàng can). Ngũ hành bằng 0 là ngũ hành chưa xuất hiện trong lá số.">
      <svg {...svgProps('0 0 640 190')}>
        {list.map((h, i) => {
          const k = bt.count[h] || 0, y = 10 + i * 36, w = (k / max) * 400;
          return (
            <g key={h}>
              <T x={14} y={y + 20} fontSize={14} fontWeight={600} fill={C.ink}>{h}</T>
              <rect x={90} y={y + 4} width={400} height={24} rx={6} fill={C.mint} />
              {k > 0 && <rect x={90} y={y + 4} width={w} height={24} rx={6} fill={HANH[h]} />}
              <T x={500} y={y + 21} fontSize={14} fontWeight={700} fill={k ? C.ink : C.red}>{k}{k === 0 ? ' (thiếu)' : ''}</T>
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}

/** Chọn các hình cho một chương theo mã chương và dữ liệu hình của báo cáo. */
export function chapterCharts(id, v) {
  if (!v) return null;
  const m = String(id).match(/^(tv|bt)-(.+)$/);
  const k = m ? m[2] : id, kind = m ? m[1] : v.tv ? 'tv' : v.bt ? 'bt' : 'num';
  const out = [];
  if (kind === 'num' && v.num) {
    const n = v.num;
    if (k === 'tong-quan') out.push(<CoreChart key="c" core={n.core} />);
    if (k === 'bieu-do') out.push(<BirthGrid key="g" counts={n.counts} missing={n.missing} />);
    if (k === 'dinh-cao') out.push(<CycleChart key="p" items={n.pinnacles} age={n.age} kind="dinh" />);
    if (k === 'thu-thach') out.push(<CycleChart key="t" items={n.challenges} age={n.age} kind="thach" />);
    if (k === 'nam-ca-nhan') out.push(<MonthBars key="m" forecast={n.forecast} nowYear={n.nowYear} personalYear={n.personalYear} />);
  }
  if (kind === 'tv' && v.tv) {
    if (k === 'la-so') out.push(<TuViChart key="l" tv={v.tv} />);
    if (k === 'menh-than') out.push(<TuViRadar key="r" tv={v.tv} />);
    if (k === 'dai-van') out.push(<DecadeBar key="d" tv={v.tv} />);
  }
  if (kind === 'bt' && v.bt) {
    if (k === 'tu-tru') out.push(<BatTuPillars key="b" bt={v.bt} />);
    if (k === 'ngu-hanh') out.push(<ElementBars key="e" bt={v.bt} />);
  }
  return out.length ? out : null;
}

/** Họa tiết bìa: vòng tròn 12 vạch như la bàn, nét vàng kim trên nền xanh đậm. */
export function CoverArt() {
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return [r2(200 + Math.cos(a) * 150), r2(200 + Math.sin(a) * 150), r2(200 + Math.cos(a) * 172), r2(200 + Math.sin(a) * 172)]; });
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className="report-cover-art" style={{ position: 'absolute', right: -80, bottom: -80, width: 380, height: 380, opacity: 0.55 }}>
      {[178, 140, 100, 60].map((r, i) => <circle key={r} cx={200} cy={200} r={r} fill="none" stroke={C.kim} strokeWidth={i === 0 ? 2 : 1.2} strokeDasharray={i === 2 ? '3 6' : '0'} />)}
      {ticks.map((t, i) => <line key={i} x1={t[0]} y1={t[1]} x2={t[2]} y2={t[3]} stroke={C.kim} strokeWidth={2} />)}
      <circle cx={200} cy={200} r={5} fill={C.kim} />
    </svg>
  );
}

/* ---------- Hình minh họa đầu chương (tự vẽ, nét đơn giản, không dùng ảnh ngoài nên không vướng bản quyền) ---------- */
const S = { fill: 'none', stroke: C.brand, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
const K = { fill: 'none', stroke: C.kim, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
const MOTIFS = {
  ring: () => (<g><circle cx={50} cy={50} r={38} {...S} /><circle cx={50} cy={50} r={26} {...K} strokeDasharray="3 6" /><circle cx={50} cy={50} r={12} {...S} /><circle cx={50} cy={50} r={3} fill={C.kim} /></g>),
  five: () => { const pts = [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [r2(50 + Math.cos(a) * 34), r2(50 + Math.sin(a) * 34)]; }); return (<g><polygon points={pts.map((p) => p.join(',')).join(' ')} {...K} />{pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={i === 0 ? C.deep : C.brand} />)}</g>); },
  road: () => (<g><path d="M12 90 C 48 86, 18 62, 48 56 S 66 40, 58 32" {...S} strokeWidth={5} opacity={0.3} /><path d="M12 90 C 48 86, 18 62, 48 56 S 66 40, 58 32" {...S} strokeDasharray="2 9" strokeWidth={3} /><circle cx={70} cy={26} r={12} fill={C.kim} /></g>),
  compass: () => (<g><circle cx={50} cy={50} r={38} {...S} /><polygon points="50,16 57,43 84,50 57,57 50,84 43,57 16,50 43,43" fill={C.brand} /><circle cx={50} cy={50} r={5} fill={C.kim} /></g>),
  flame: () => (<g><path d="M50 88 C 18 64, 22 34, 50 22 C 78 34, 82 64, 50 88 Z" fill={C.brand} /><path d="M50 78 C 36 64, 40 50, 50 42 C 60 50, 64 64, 50 78 Z" fill={C.kim} /></g>),
  masks: () => (<g><circle cx={38} cy={50} r={26} {...S} /><circle cx={62} cy={50} r={26} {...K} /><path d="M50 30 A26 26 0 0 1 50 70 A26 26 0 0 1 50 30 Z" fill={C.brand} opacity={0.25} /></g>),
  sprout: () => (<g><path d="M50 90 L50 46" {...S} /><path d="M50 56 C 28 56, 22 40, 22 28 C 40 28, 50 38, 50 56 Z" fill={C.brand} /><path d="M50 46 C 72 46, 78 30, 78 18 C 60 18, 50 28, 50 46 Z" fill={C.kim} /><path d="M30 90 H70" {...S} /></g>),
  grid: () => (<g>{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={22 + c * 20} y={22 + r * 20} width={16} height={16} rx={4} fill={(r + c) % 2 ? C.kim : C.brand} />))}</g>),
  mountain: () => (<g><polygon points="8,86 38,30 58,62 70,44 94,86" fill={C.brand} /><polygon points="38,30 46,45 38,41 31,45" fill="#fff" opacity={0.8} /><circle cx={78} cy={22} r={8} fill={C.kim} /></g>),
  stairs: () => (<g><polygon points="12,88 12,72 32,72 32,56 52,56 52,40 72,40 72,24 90,24 90,88" fill={C.brand} /><path d="M12 88 H90" {...K} /></g>),
  calendar: () => (<g><rect x={20} y={26} width={60} height={56} rx={9} {...S} /><path d="M20 44 H80" {...S} /><path d="M36 18 V32 M64 18 V32" {...K} /><circle cx={38} cy={58} r={4} fill={C.brand} /><circle cx={52} cy={58} r={4} fill={C.brand} /><circle cx={66} cy={58} r={4} fill={C.kim} /><circle cx={38} cy={71} r={4} fill={C.brand} /><circle cx={52} cy={71} r={4} fill={C.brand} /></g>),
  knot: () => (<g><rect x={6} y={26} width={58} height={48} rx={24} {...S} strokeWidth={4} /><rect x={36} y={26} width={58} height={48} rx={24} {...K} strokeWidth={4} /></g>),
  lotus: () => (<g>{[-50, -25, 0, 25, 50].map((a, i) => <ellipse key={i} cx={50} cy={50} rx={9} ry={26} transform={`rotate(${a} 50 78) translate(0 -2)`} fill={i === 2 ? C.kim : C.brand} opacity={i === 2 ? 1 : 0.85} />)}<path d="M26 84 H74" {...S} /></g>),
  wheel: () => { const sp = Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return [r2(50 + Math.cos(a) * 18), r2(50 + Math.sin(a) * 18), r2(50 + Math.cos(a) * 38), r2(50 + Math.sin(a) * 38)]; }); return (<g><circle cx={50} cy={50} r={40} {...S} /><circle cx={50} cy={50} r={16} {...K} />{sp.map((s, i) => <line key={i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} {...S} strokeWidth={1.6} />)}</g>); },
  coin: () => (<g><circle cx={38} cy={52} r={26} fill={C.kim} /><rect x={30} y={44} width={16} height={16} rx={2} fill="#fff" /><rect x={62} y={62} width={8} height={22} fill={C.brand} /><rect x={74} y={46} width={8} height={38} fill={C.brand} /><rect x={86} y={28} width={8} height={56} fill={C.deep} /></g>),
  moonsun: () => (<g><path d="M44 18 A34 34 0 1 0 82 62 A28 28 0 1 1 44 18 Z" fill={C.brand} /><circle cx={72} cy={28} r={10} fill={C.kim} /></g>),
  split: () => (<g><circle cx={50} cy={50} r={36} {...S} /><path d="M50 14 A36 36 0 0 1 50 86 A18 18 0 0 1 50 50 A18 18 0 0 0 50 14 Z" fill={C.brand} /><circle cx={50} cy={32} r={5} fill="#fff" /><circle cx={50} cy={68} r={5} fill={C.brand} /></g>),
  scale: () => (<g><path d="M50 18 V82 M30 82 H70" {...S} /><path d="M20 34 H80" {...K} /><path d="M20 34 L10 58 H30 Z M80 34 L70 58 H90 Z" fill={C.brand} /></g>),
  columns: () => (<g>{[0, 1, 2, 3].map((i) => <rect key={i} x={14 + i * 20} y={20} width={14} height={60} rx={4} fill={i === 1 ? C.kim : C.brand} />)}</g>),
  river: () => (<g>{[34, 52, 70].map((y, i) => <path key={i} d={`M10 ${y} C 26 ${y - 12}, 40 ${y + 12}, 54 ${y} S 82 ${y - 12}, 92 ${y}`} {...(i === 1 ? K : S)} />)}</g>)
};
const MOTIF_OF = {
  'tong-quan': 'five', 'chu-dao': 'road', 'su-menh': 'compass', 'linh-hon': 'flame', 'nhan-cach': 'masks', 'truong-thanh': 'sprout',
  'bieu-do': 'grid', 'dinh-cao': 'mountain', 'thu-thach': 'stairs', 'nam-ca-nhan': 'calendar', 'no-nghiep': 'knot', 'tong-ket': 'lotus',
  'la-so': 'wheel', 'menh-than': 'split', 'tinh-cach': 'flame', 'cong-viec-tai-loc': 'coin', 'quan-he': 'masks', 'nep-song': 'moonsun',
  'dai-van': 'road', 'nam-hien-tai': 'calendar', 'tu-tru': 'columns', 'nhat-chu': 'split', 'ngu-hanh': 'five', 'dung-than': 'scale', 'luu-nien': 'river', 'tong-hop': 'masks'
};
/** Hình minh họa đầu chương cho chương chưa có biểu đồ số liệu. Mỗi chương có đúng một hình chính. */
export function ChapterArt({ id }) {
  const key = String(id).replace(/^(tv|bt)-/, '');
  const M = MOTIFS[MOTIF_OF[id] ? MOTIF_OF[id] : MOTIF_OF[key] || 'ring'];
  return (
    <figure className="report-fig" style={{ margin: '.2rem 0 1.1rem', breakInside: 'avoid' }} aria-hidden="true">
      <svg {...svgProps('0 0 640 104')}>
        <rect x={1} y={1} width={638} height={102} rx={14} fill={C.mint} stroke={C.line} />
        <line x1={28} x2={250} y1={52} y2={52} stroke={C.kim} strokeWidth={1.5} />
        <line x1={390} x2={612} y1={52} y2={52} stroke={C.kim} strokeWidth={1.5} />
        <circle cx={250} cy={52} r={3} fill={C.kim} /><circle cx={390} cy={52} r={3} fill={C.kim} />
        <g transform="translate(270 2) scale(1)"><M /></g>
      </svg>
    </figure>
  );
}

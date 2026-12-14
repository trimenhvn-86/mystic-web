import { useState, useRef } from 'react';
import { useRouter } from 'next/router';
import { CalendarDays, Layers, Repeat, Hash } from 'lucide-react';

function pad(n) { return String(n).padStart(2, '0'); }

const TABS = [
  { id: 'ngay', label: 'Xem ngày tốt', icon: CalendarDays },
  { id: 'menh', label: 'Tra mệnh', icon: Layers },
  { id: 'lich', label: 'Đổi lịch', icon: Repeat },
  { id: 'so', label: 'Thần số học', icon: Hash }
];
const BUTTON = { ngay: 'Xem ngày', menh: 'Tra mệnh', lich: 'Đổi lịch', so: 'Lập biểu đồ' };

/** Khối tra cứu đầu trang chủ: bốn tab, mỗi tab một biểu mẫu nhỏ, gửi thẳng tới công cụ thật. Một nút chính. */
export default function HeroLookup({ todayIso, defaultYear }) {
  const router = useRouter();
  const [tab, setTab] = useState('ngay');
  const [date, setDate] = useState(todayIso);
  const [year, setYear] = useState(String(defaultYear));
  const [dob, setDob] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const tabRefs = useRef([]);

  const dateSlug = (iso) => { const [y, m, d] = iso.split('-'); return `ngay-${pad(d)}-thang-${pad(m)}-nam-${y}`; };

  function submit(e) {
    e.preventDefault();
    setErr('');
    if (tab === 'ngay' || tab === 'lich') {
      if (!date) { setErr('Chọn ngày cần xem, ví dụ 01/12/2026.'); return; }
      const yr = parseInt(date.slice(0, 4), 10);
      if (tab === 'ngay' && (yr < 2020 || yr > 2040)) { setErr('Xem ngày tốt hỗ trợ từ năm 2020 đến 2040.'); return; }
      if (tab === 'lich' && (yr < 1900 || yr > 2100)) { setErr('Đổi lịch hỗ trợ từ năm 1900 đến 2100.'); return; }
      router.push(`/${tab === 'ngay' ? 'xem-ngay-tot' : 'doi-lich-am-duong'}/${dateSlug(date)}`);
    } else if (tab === 'menh') {
      const y = parseInt(year, 10);
      if (!y || y < 1940 || y > 2030) { setErr('Nhập năm sinh từ 1940 đến 2030, ví dụ 1995.'); return; }
      router.push(`/${y}-menh-gi`);
    } else {
      if (!dob || !name.trim()) { setErr('Nhập đủ ngày sinh và họ tên đầy đủ.'); return; }
      const [y, m, d] = dob.split('-');
      router.push(`/than-so-hoc?${new URLSearchParams({ dd: String(parseInt(d, 10)), mm: String(parseInt(m, 10)), yyyy: y, hoTen: name.trim() })}`);
    }
  }

  // Mũi tên trái phải chuyển tab
  function onKey(e, i) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = (i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    setTab(TABS[n].id); setErr('');
    tabRefs.current[n] && tabRefs.current[n].focus();
  }

  return (
    <div className="mystic-card overflow-hidden">
      <div className="relative">
        <div role="tablist" aria-label="Chọn việc cần tra" className="flex overflow-x-auto no-scrollbar border-b border-ink-line bg-ink-soft">
          {TABS.map((t, i) => {
            const Icon = t.icon; const on = tab === t.id;
            return (
              <button key={t.id} ref={(el) => { tabRefs.current[i] = el; }} role="tab" id={`tab-${t.id}`} aria-selected={on} aria-controls="tab-panel" tabIndex={on ? 0 : -1} type="button"
                onClick={() => { setTab(t.id); setErr(''); }} onKeyDown={(e) => onKey(e, i)}
                className={`min-h-[48px] flex-shrink-0 px-4 text-[15px] font-semibold whitespace-nowrap inline-flex items-center gap-2 border-b-2 -mb-px transition-colors ${on ? 'border-lich text-lich bg-white' : 'border-transparent text-moon hover:text-parchment'}`}>
                <Icon size={18} aria-hidden="true" />{t.label}
              </button>
            );
          })}
        </div>
        <div className="md:hidden pointer-events-none absolute right-0 top-0 h-full w-8 bg-gradient-to-l from-ink-soft to-transparent" aria-hidden="true" />
      </div>
      <form onSubmit={submit} className="p-4 md:p-5" role="tabpanel" id="tab-panel" aria-labelledby={`tab-${tab}`} noValidate>
        {(tab === 'ngay' || tab === 'lich') && (
          <div className="mb-4">
            <label htmlFor="hero-date" className="block text-sm font-medium text-parchment mb-1.5">{tab === 'ngay' ? 'Ngày cần xem' : 'Ngày dương lịch cần đổi'}</label>
            <input id="hero-date" type="date" min={tab === 'ngay' ? '2020-01-01' : '1900-01-01'} max={tab === 'ngay' ? '2040-12-31' : '2100-12-31'} value={date} onChange={(e) => setDate(e.target.value)} className="field" />
          </div>
        )}
        {tab === 'menh' && (
          <div className="mb-4">
            <label htmlFor="hero-year" className="block text-sm font-medium text-parchment mb-1.5">Năm sinh dương lịch</label>
            <input id="hero-year" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Ví dụ: 1995" aria-describedby="hero-year-help" className="field" />
            <p id="hero-year-help" className="text-sm text-moon mt-1.5">Gồm 4 chữ số, từ 1940 đến 2030.</p>
          </div>
        )}
        {tab === 'so' && (
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="hero-dob" className="block text-sm font-medium text-parchment mb-1.5">Ngày sinh</label>
              <input id="hero-dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="field" />
            </div>
            <div>
              <label htmlFor="hero-name" className="block text-sm font-medium text-parchment mb-1.5">Họ và tên đầy đủ</label>
              <input id="hero-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nguyễn Văn A" autoComplete="name" className="field" />
            </div>
          </div>
        )}
        {err && <p role="alert" className="text-sm font-medium text-vermilion mb-3">{err}</p>}
        <button type="submit" className="btn-gold w-full sm:w-auto sm:min-w-[11rem] px-6 text-base">{BUTTON[tab]}</button>
      </form>
    </div>
  );
}

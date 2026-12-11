import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ChevronLeft, ChevronRight, Download, Share2, Check } from 'lucide-react';

const THU = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];
const pad = (n) => String(n).padStart(2, '0');
const slugOf = (d, base = '/xem-ngay-tot') => `${base}/ngay-${pad(d.dd)}-thang-${pad(d.mm)}-nam-${d.yyyy}`;

/**
 * Tờ lịch của một ngày, dựng bằng HTML. Số ngày dương là điểm nhấn; ngày âm, can chi, loại ngày và giờ Hoàng đạo đọc được ngay.
 * Ảnh tải xuống (/api/lich-anh) dùng cùng dữ liệu và cùng bố cục.
 */
export default function DayCalendarSheet({ dd, mm, yyyy, lunar, canChiNam, canChiNgay, isGoodDay, gioHoangDao, prevDate, nextDate, basePath = '/xem-ngay-tot' }) {
  const router = useRouter();
  const [isToday, setIsToday] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const n = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
    setIsToday(n.getDate() === dd && n.getMonth() + 1 === mm && n.getFullYear() === yyyy);
  }, [dd, mm, yyyy]);

  const thu = THU[new Date(yyyy, mm - 1, dd).getDay()];
  const imgUrl = `/api/lich-anh?dd=${dd}&mm=${mm}&yyyy=${yyyy}`;
  const iso = `${yyyy}-${pad(mm)}-${pad(dd)}`;

  function pick(e) {
    const v = e.target.value; if (!v) return;
    const [y, m, d] = v.split('-').map(Number);
    router.push(slugOf({ dd: d, mm: m, yyyy: y }, basePath));
  }
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title: `Lịch ngày ${dd}/${mm}/${yyyy}`, url }); return; }
      await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000);
    } catch (e) { /* người dùng đóng hộp chia sẻ */ }
  }

  return (
    <div>
      <article className="bg-white rounded-[20px] border border-[#CFE8D8] shadow-[0_2px_10px_rgba(20,107,80,0.08)] overflow-hidden" aria-label={`Lịch ngày ${dd} tháng ${mm} năm ${yyyy}`}>
        <div className="bg-[#168653] text-white text-center py-2.5 font-semibold tracking-wide">THÁNG {mm} · {yyyy}</div>
        <div className="px-5 pt-5 pb-4 text-center relative">
          <span aria-hidden="true" className="absolute left-3 top-3 w-1.5 h-1.5 rounded-full bg-[#F2C94C]" />
          <span aria-hidden="true" className="absolute right-3 top-3 w-1.5 h-1.5 rounded-full bg-[#F2C94C]" />
          {isToday && <p className="inline-block mb-1 px-2.5 py-0.5 rounded-full bg-[#F0FAF3] text-[#0E4D39] text-xs font-semibold border border-[#CFE8D8]">Hôm nay</p>}
          <p className="font-display font-bold leading-none text-[#0E4D39] text-[96px]">{pad(dd)}</p>
          <p className="mt-2 font-semibold text-parchment tracking-wider">{thu}</p>
        </div>
        <div className="mx-5 rounded-xl bg-[#F0FAF3] px-4 py-3 text-center">
          <p className="font-semibold text-[#0E4D39]">{lunar.day} tháng {lunar.month}{lunar.leap ? ' nhuận' : ''} âm lịch</p>
          <p className="text-sm text-moon">Năm {canChiNam}</p>
        </div>
        <div className="px-5 py-4 text-center">
          <p className="text-sm text-moon">Ngày {canChiNgay}</p>
          <p className={`mt-2 inline-block text-xs font-semibold px-3 py-1 rounded-full ${isGoodDay ? 'bg-[#E3F4E9] text-[#0E4D39]' : 'bg-[#FFF1D6] text-[#8A5A00]'}`}>{isGoodDay ? 'Ngày Hoàng đạo' : 'Ngày Hắc đạo'}</p>
        </div>
      </article>

      <nav aria-label="Chuyển ngày" className="mt-3 flex items-center justify-between gap-1">
        <Link href={slugOf(prevDate, basePath)} className="flex items-center gap-1 min-h-[44px] px-2 text-sm text-parchment hover:text-lich"><ChevronLeft size={18} aria-hidden="true" /> Trước</Link>
        <label className="relative">
          <span className="sr-only">Chọn ngày</span>
          <input type="date" value={iso} onChange={pick} className="field !min-h-[44px] text-sm w-[10.5rem]" />
        </label>
        <Link href={slugOf(nextDate, basePath)} className="flex items-center gap-1 min-h-[44px] px-2 text-sm text-parchment hover:text-lich">Sau <ChevronRight size={18} aria-hidden="true" /></Link>
      </nav>

      <div className="mt-2 flex gap-2">
        <a href={imgUrl} download={`trimenh-lich-${pad(dd)}-${pad(mm)}-${yyyy}.png`} className="btn-line flex-1 text-sm gap-2"><Download size={16} aria-hidden="true" /> Tải ảnh lịch</a>
        <button type="button" onClick={share} className="btn-line flex-1 text-sm gap-2">{copied ? <><Check size={16} aria-hidden="true" /> Đã chép liên kết</> : <><Share2 size={16} aria-hidden="true" /> Chia sẻ</>}</button>
      </div>

      {/* giờ Hoàng đạo hiện ở khối riêng bên cạnh trên máy tính; mobile hiện ngay dưới lịch */}
    </div>
  );
}

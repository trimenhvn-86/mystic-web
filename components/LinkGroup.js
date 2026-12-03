import { useState } from 'react';
import Link from 'next/link';

/** Nhóm liên kết thu gọn: hiện trước 6, "Xem thêm" mở đủ. Mọi liên kết có trong trang. */
export default function LinkGroup({ title, items, show = 6, shape = 'pill' }) {
  const [open, setOpen] = useState(false);
  const id = `lg-${title.replace(/\s/g, '-').toLowerCase()}`;
  return (
    <div className="mystic-card p-5">
      <h3 className="font-bold text-parchment mb-3">{title}</h3>
      <ul id={id} className="flex flex-wrap gap-2 list-none">
        {items.map((it, i) => (
          <li key={it.href} className={!open && i >= show ? 'hidden' : ''}>
            <Link href={it.href} className={`min-h-[44px] min-w-[44px] px-3.5 inline-flex items-center justify-center rounded-[10px] border border-ink-line bg-ink text-[15px] text-parchment hover:border-lich hover:text-lich transition-colors ${shape === 'round' ? 'min-w-[44px]' : ''}`}>{it.label}</Link>
          </li>
        ))}
      </ul>
      {items.length > show && (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="mt-3 min-h-[44px] text-[15px] font-semibold text-lich hover:underline">
          {open ? 'Thu gọn' : `Xem thêm (${items.length - show})`}
        </button>
      )}
    </div>
  );
}

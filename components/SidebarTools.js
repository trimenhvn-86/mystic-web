import Link from 'next/link';
import { Check } from 'lucide-react';
import PromoBanner from './PromoBanner';
import { HUBS } from '../content/hubs';
import { PLANS } from '../lib/plans';

const money = (n) => `${n.toLocaleString('vi-VN')}đ`;
const PLAN_ROWS = [
  { id: 'free', note: 'Tra cứu cơ bản', perks: ['Lịch âm, ngày tốt, giờ hoàng đạo', '1 hồ sơ, 2 báo cáo PDF mỗi tháng'] },
  { id: 'plus', note: 'Cho cá nhân', perks: ['3 hồ sơ, 20 báo cáo PDF mỗi tháng', 'Chọn ngày theo tuổi tới 180 ngày', 'Thần số học chi tiết, Trí Mệnh luận giải'] },
  { id: 'giadinh', note: 'Cho cả nhà', perks: ['6 hồ sơ, 60 báo cáo PDF mỗi tháng', 'Mọi tính năng gói Plus', 'Email nhắc ngày hợp theo từng người'] }
];

/**
 * Cột phải dùng chung (màn hình rộng): 1) mọi công cụ theo chuyên mục, 2) các gói tài khoản và quyền lợi, 3) ô nhận email.
 */
export default function SidebarTools({ seed = 'sidebar', showEmail = true }) {
  return (
    <aside className="hidden lg:block space-y-5" aria-label="Công cụ, gói tài khoản và đăng ký">
      <nav className="mystic-card p-5" aria-label="Tất cả công cụ">
        <p className="font-display font-bold text-parchment mb-2">Tất cả công cụ</p>
        <div className="divide-y divide-ink-line">
          {HUBS.map((h) => (
            <details key={h.slug} className="group py-1">
              <summary className="flex items-center justify-between cursor-pointer list-none py-2 text-[15px] font-semibold text-parchment">
                {h.name}
                <span aria-hidden="true" className="text-moon transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <ul className="pb-2">
                {h.tools.filter((t) => t.active).map((t) => (
                  <li key={t.href}><Link href={t.href} className="block py-1.5 pl-1 text-sm text-moon hover:text-lich">{t.label}</Link></li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </nav>

      <section className="mystic-card p-5" aria-labelledby="sb-goi">
        <h2 id="sb-goi" className="font-display font-bold text-parchment mb-3" style={{ fontSize: '1.125rem' }}>Gói tài khoản</h2>
        <div className="space-y-4">
          {PLAN_ROWS.map((r) => {
            const p = PLANS[r.id];
            return (
              <div key={r.id}>
                <p className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-parchment">{p.name} <span className="text-xs font-normal text-moon">{r.note}</span></span>
                  <span className="text-sm font-semibold text-lich">{p.price ? `${money(p.price)}/năm` : 'Miễn phí'}</span>
                </p>
                <ul className="mt-1.5 space-y-1">
                  {r.perks.map((x) => <li key={x} className="flex gap-1.5 text-[13px] text-moon leading-snug"><Check size={14} className="text-lich flex-shrink-0 mt-0.5" aria-hidden="true" />{x}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
        <Link href="/goi" className="btn-line w-full mt-4 text-sm">So sánh các gói</Link>
      </section>

      {showEmail && <PromoBanner placement="sidebar" seed={seed} compact />}
    </aside>
  );
}

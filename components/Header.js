import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { Menu, X, Search, ChevronDown, CalendarDays, Hash, Layers, Users, Sun, CircleDot, BookOpen } from 'lucide-react';
import { HUBS } from '../content/hubs';

const ICONS = { CalendarDays, Hash, Layers, Users, Sun, CircleDot };
const LICH = HUBS.find((h) => h.slug === 'lich-ngay-tot');

export default function Header() {
  const [drawer, setDrawer] = useState(false);
  const [explore, setExplore] = useState(false);
  const { asPath } = useRouter();
  const exploreRef = useRef(null);
  const toggleRef = useRef(null);
  const closeRef = useRef(null);
  const isActive = (href) => asPath === href || asPath.startsWith(`${href}/`);
  const hubActive = HUBS.some((h) => isActive(`/${h.slug}`));

  // Đóng mọi menu khi đổi trang
  useEffect(() => { setDrawer(false); setExplore(false); }, [asPath]);

  // Escape đóng menu; bấm ra ngoài đóng Khám phá
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (drawer) { setDrawer(false); toggleRef.current && toggleRef.current.focus(); }
      if (explore) setExplore(false);
    };
    const onClick = (e) => { if (explore && exploreRef.current && !exploreRef.current.contains(e.target)) setExplore(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [drawer, explore]);

  // Drawer mở: khóa cuộn nền và đưa focus vào nút đóng
  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : '';
    if (drawer && closeRef.current) closeRef.current.focus();
    return () => { document.body.style.overflow = ''; };
  }, [drawer]);

  const link = (active) => `px-3 min-h-[44px] inline-flex items-center whitespace-nowrap text-[15px] font-medium border-b-2 transition-colors ${active ? 'border-lich text-lich' : 'border-transparent text-parchment hover:text-lich'}`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-ink-line">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 h-[60px] md:h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0" aria-label="TriMenh, về trang chủ">
          <span className="w-10 h-10 rounded-[10px] bg-parchment flex items-center justify-center">
            <Image src="/brand/trimenh-logo.png" alt="" width={32} height={32} className="w-8 h-8" priority />
          </span>
          <span className="font-display font-bold text-xl md:text-2xl text-parchment tracking-tight">Tri<span className="text-lich">Menh</span></span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Điều hướng chính">
          <Link href={`/${LICH.slug}`} aria-current={isActive(`/${LICH.slug}`) ? 'page' : undefined} className={link(isActive(`/${LICH.slug}`))}>Lịch và ngày tốt</Link>
          <div className="relative" ref={exploreRef}>
            <button type="button" aria-expanded={explore} aria-controls="menu-kham-pha" onClick={() => setExplore(!explore)} className={`${link(hubActive && !isActive(`/${LICH.slug}`))} gap-1`}>
              Khám phá <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${explore ? 'rotate-180' : ''}`} />
            </button>
            {explore && (
              <div id="menu-kham-pha" className="absolute left-0 top-full mt-2 w-80 mystic-card p-2 shadow-lg">
                {HUBS.map((h) => {
                  const Icon = ICONS[h.icon] || BookOpen;
                  return (
                    <Link key={h.slug} href={`/${h.slug}`} className="flex items-start gap-3 rounded-[10px] px-3 py-2.5 hover:bg-ink-soft">
                      <Icon size={20} className="text-lich mt-0.5 flex-shrink-0" aria-hidden="true" />
                      <span><span className="block font-semibold text-parchment text-[15px]">{h.name}</span><span className="block text-sm text-moon line-clamp-1">{h.desc}</span></span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          <Link href="/cam-nang" aria-current={isActive('/cam-nang') ? 'page' : undefined} className={link(isActive('/cam-nang'))}>Cẩm nang</Link>
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Link href="/goi" className={link(isActive('/goi'))}>Gói</Link>
          <Link href="/tim-kiem" aria-label="Tìm kiếm" className="w-11 h-11 flex items-center justify-center text-parchment hover:text-lich"><Search size={20} aria-hidden="true" /></Link>
          <Link href="/tai-khoan" className="btn-line px-4 text-[15px]">Tài khoản</Link>
        </div>

        <div className="flex lg:hidden items-center">
          <Link href="/tim-kiem" aria-label="Tìm kiếm" className="w-11 h-11 flex items-center justify-center text-parchment"><Search size={22} aria-hidden="true" /></Link>
          <button ref={toggleRef} type="button" aria-label="Mở menu" aria-expanded={drawer} aria-controls="menu-di-dong" onClick={() => setDrawer(true)} className="w-11 h-11 flex items-center justify-center text-parchment">
            <Menu size={24} aria-hidden="true" />
          </button>
        </div>
      </div>

      {drawer && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-parchment/50" onClick={() => setDrawer(false)} aria-hidden="true" />
          <div id="menu-di-dong" className="absolute right-0 top-0 h-full w-[88%] max-w-sm bg-white overflow-y-auto shadow-xl flex flex-col">
            <div className="h-[60px] px-4 flex items-center justify-between border-b border-ink-line flex-shrink-0">
              <span className="font-display font-bold text-lg text-parchment">Menu</span>
              <button ref={closeRef} type="button" aria-label="Đóng menu" onClick={() => { setDrawer(false); toggleRef.current && toggleRef.current.focus(); }} className="w-11 h-11 flex items-center justify-center text-parchment"><X size={24} aria-hidden="true" /></button>
            </div>
            <nav className="px-4 py-2" aria-label="Điều hướng chính">
              <p className="text-sm font-semibold text-moon pt-3 pb-1">Chuyên mục</p>
              {HUBS.map((h) => {
                const Icon = ICONS[h.icon] || BookOpen;
                return (
                  <Link key={h.slug} href={`/${h.slug}`} aria-current={isActive(`/${h.slug}`) ? 'page' : undefined} className="flex items-center gap-3 min-h-[48px] text-parchment border-b border-ink-line">
                    <Icon size={20} className="text-lich" aria-hidden="true" />{h.name}
                  </Link>
                );
              })}
              <Link href="/cam-nang" className="flex items-center gap-3 min-h-[48px] text-parchment border-b border-ink-line"><BookOpen size={20} className="text-lich" aria-hidden="true" />Cẩm nang</Link>
              <p className="text-sm font-semibold text-moon pt-5 pb-1">Tài khoản</p>
              <Link href="/goi" className="flex items-center min-h-[48px] text-parchment border-b border-ink-line">Các gói</Link>
              <Link href="/tai-khoan" className="flex items-center min-h-[48px] text-parchment border-b border-ink-line">Tài khoản và đăng nhập</Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

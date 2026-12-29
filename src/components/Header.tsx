import { useState, useEffect } from 'react';
import { Search, ShoppingBag, Menu, X } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';

interface HeaderProps {
  cartCount: number;
  bagBounceTick: number;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenSizing: () => void;
  onNavigate: (sectionId: string) => void;
}

const ANNOUNCEMENTS = [
  {
    en: 'FG Denim Wear · 2027 — WhatsApp Orders: 01154344176',
    ar: 'FG Denim Wear · 2027 — للطلب واتساب: 01154344176',
  },
  {
    en: 'Free shipping over 2,000 EGP · Cash on Delivery available',
    ar: 'شحن مجاني فوق 2,000 ج.م · متاح الدفع عند الاستلام',
  },
];

const NAV_LINKS = [
  { en: 'Hoodies', ar: 'الهوديز', target: 'shelf-hoodies' },
  { en: 'Baggy Jeans', ar: 'جينز باجي', target: 'shelf-jeans' },
  { en: 'Sweatpants', ar: 'سويت بانتس', target: 'shelf-sweatpants' },
  { en: 'Size Guide', ar: 'المقاسات', target: 'size-guide' },
];

export function Header({
  cartCount,
  bagBounceTick,
  onOpenSearch,
  onOpenCart,
  onOpenSizing,
  onNavigate,
}: HeaderProps) {
  const { locale, toggleLocale, t } = useLocale();
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  const handleNavClick = (target: string) => {
    setMobileMenuOpen(false);
    if (target === 'size-guide') {
      onOpenSizing();
      return;
    }
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0C0E]/92 backdrop-blur-xl border-b border-white/10 text-white">
      {showAnnouncement && (
        <div className="bg-black text-white/90 h-8 px-4 flex items-center justify-center relative border-b border-white/10">
          <p className="text-[11px] font-medium tracking-[0.06em] truncate pr-6">
            {t(ANNOUNCEMENTS[announcementIdx].en, ANNOUNCEMENTS[announcementIdx].ar)}
          </p>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label={t('Dismiss announcement', 'إغلاق الإشعار')}
            className="absolute right-2 sm:right-4 p-1 text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Strict 3-Zone Obsidian Glass Top Bar */}
      <div className="max-w-[1440px] mx-auto h-16 px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setMobileMenuOpen(false);
          }}
          className="font-display text-lg sm:text-xl font-bold tracking-[0.06em] text-white hover:opacity-75 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          FG Denim Wear
        </a>

        {/* Zone 2: 5 direct category links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-[13px] font-medium tracking-[0.02em] text-white/70"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.target}
              type="button"
              onClick={() => handleNavClick(link.target)}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-white active:translate-y-[1px] transition-all after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-white after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:text-white cursor-pointer"
            >
              {t(link.en, link.ar)}
            </button>
          ))}
        </nav>

        {/* Zone 3: Understated AR/EN dot toggle, Search & Bag */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Subtle minimal language dot switch right next to search/bag */}
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === 'en' ? 'Switch to Arabic' : 'التبديل للإنجليزية'}
            title={locale === 'en' ? 'عربي' : 'English'}
            className="h-8 px-2 flex items-center gap-1.5 text-[11px] font-medium tracking-[0.06em] text-white/60 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-white/55"
            />
            <span>{locale === 'en' ? 'عربي' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t('Search catalog', 'بحث في المنتجات')}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10 active:scale-[0.94] rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.75]" />
          </button>

          <button
            id="header-bag-target"
            type="button"
            onClick={onOpenCart}
            aria-label={t(`Shopping bag with ${cartCount} items`, `سلة المشتريات بها ${cartCount} قطع`)}
            className="relative h-9 sm:h-10 px-3 sm:px-3.5 flex items-center gap-2 text-white bg-white/10 hover:bg-white/20 active:scale-[0.95] rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0 cursor-pointer border border-white/15"
          >
            {bagBounceTick > 0 && (
              <span
                key={`ring-${bagBounceTick}`}
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-white animate-bag-ring pointer-events-none"
              />
            )}
            <span
              key={`icon-${bagBounceTick}`}
              className={`flex items-center gap-2 ${
                bagBounceTick > 0 ? 'animate-bag-catch' : ''
              }`}
            >
              <ShoppingBag className="w-[17px] h-[17px] stroke-[1.75]" />
              <span className="text-[13px] font-semibold tabular-nums">
                {cartCount}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t('Close menu', 'إغلاق القائمة') : t('Open menu', 'فتح القائمة')}
            className="md:hidden w-9 h-9 flex items-center justify-center text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 stroke-[1.75]" />
            ) : (
              <Menu className="w-5 h-5 stroke-[1.75]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#0B0C0E] border-t border-white/10 px-4 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.target}
              type="button"
              onClick={() => handleNavClick(link.target)}
              className="w-full text-start py-3 px-2 text-[15px] font-medium text-white/90 hover:bg-white/10 transition-colors cursor-pointer"
            >
              {t(link.en, link.ar)}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}

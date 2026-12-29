import { ArrowDown, MessageCircle } from 'lucide-react';
import {
  ASSETS,
  STORE_PHONE_DISPLAY,
  STORE_WHATSAPP_NUMBER,
} from '../data/products';
import { useLocale } from '../i18n/LocaleContext';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onShopCollection: () => void;
}

export function HeroSection({ onShopCollection }: HeroSectionProps) {
  const { t } = useLocale();

  return (
    <section
      id="top"
      className="relative w-full bg-[#060709] text-white overflow-hidden border-b border-white/10"
    >
      {/* Subtle architectural ambient glow for New Year 2027 editorial mood */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_42%,rgba(218,200,165,0.08),transparent_72%)]"
      />

      <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 flex flex-col items-center text-center">
        {/* Seamless 2027 Brand Emblem Logo Stage (zero seam lines on mobile & web) */}
        <div className="relative w-full max-w-[300px] sm:max-w-[440px] lg:max-w-[520px] aspect-square flex items-center justify-center overflow-hidden">
          <ResilientImage
            src={ASSETS.heroLogo2027}
            alt="FG Denim Wear 2027"
            loading="eager"
            fallbackTitle="FG Denim Wear 2027"
            className="w-full h-full object-cover object-center scale-[1.18] sm:scale-[1.12] [mask-image:radial-gradient(ellipse_74%_74%_at_50%_50%,black_58%,transparent_98%)]"
          />
        </div>

        {/* Clean Minimal New Year 2027 Editorial Lockup */}
        <div className="mt-2 sm:mt-4 max-w-xl mx-auto space-y-3">
          <h1 className="sr-only">FG Denim Wear 2027</h1>
          <p className="text-[14px] sm:text-[16px] text-white/75 tracking-[0.04em] leading-relaxed">
            {t(
              'Hoodies, Baggy Jeans & Wide-Leg Sweatpants · M – 2XL',
              'هوديز، بنطلون جينز باجي وسويت بانتس واسع · مقاسات M – 2XL'
            )}
          </p>
        </div>

        {/* Single Clear Action + Direct WhatsApp Order Number */}
        <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onShopCollection}
            className="w-full sm:w-auto h-12 px-9 bg-white text-[#0A0A0A] text-[13px] font-semibold tracking-[0.06em] uppercase hover:bg-[#EAE6DF] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>{t('Shop Collection', 'تصفح القطع')}</span>
            <ArrowDown className="w-4 h-4" />
          </button>

          <a
            href={`https://wa.me/${STORE_WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto h-12 px-6 border border-white/25 text-white/90 text-[13px] font-medium hover:border-white hover:text-white transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap tabular-nums"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span dir="ltr">{STORE_PHONE_DISPLAY}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

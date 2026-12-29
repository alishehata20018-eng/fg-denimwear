import { useState } from 'react';
import { ArrowUpRight, Scissors, Shirt, Wind } from 'lucide-react';
import { formatPrice, type Product } from '../data/products';
import { useLocale } from '../i18n/LocaleContext';
import { ResilientImage } from './ResilientImage';

interface MovingCategoryShelvesProps {
  products: Product[];
  onViewProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string, originEl?: HTMLElement | null) => void;
}

function ProductCard({
  product,
  onViewProduct,
}: {
  product: Product;
  onViewProduct: (product: Product) => void;
}) {
  const { locale, t } = useLocale();
  const [viewNum, setViewNum] = useState<1 | 2>(1);

  const frontSrc = product.frontImage || product.image;
  const backSrc = product.backImage || product.gallery[1] || frontSrc;
  const hasSecondView = Boolean(backSrc && backSrc !== frontSrc);
  const activeImg = viewNum === 2 && hasSecondView ? backSrc : frontSrc;
  const title = locale === 'ar' ? product.nameAr : product.name;
  const colorLabel =
    locale === 'ar'
      ? product.colors[0]?.nameAr || product.colors[0]?.name || ''
      : product.colors[0]?.name || '';
  const colorHex = product.colors[0]?.hex || '#111214';

  const toggleView = () => {
    if (!hasSecondView) return;
    setViewNum((prev) => (prev === 1 ? 2 : 1));
  };

  return (
    <article
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className="snap-start shrink-0 w-[82vw] max-w-[320px] sm:w-auto sm:max-w-none flex flex-col bg-white border border-[#DFDCD5] hover:border-[#0A0A0A]/40 transition-colors duration-200"
    >
      {/* Pure-White Uncropped 4K Garment Stage (object-contain = zero cropping on any screen) */}
      <div className="relative aspect-[3/4] w-full bg-white p-3.5 sm:p-5 border-b border-[#EFECE4] overflow-hidden">
        <button
          type="button"
          onClick={toggleView}
          aria-label={t(
            `Toggle view 1 and 2 for ${title}`,
            `التبديل بين الواجهة 1 و 2 لـ ${title}`
          )}
          className="w-full h-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
        >
          <ResilientImage
            src={activeImg}
            alt={`${title} — ${viewNum}`}
            loading="lazy"
            className="w-full h-full object-contain transition-opacity duration-200"
          />
        </button>

        {/* Open Details & Sizes Button */}
        <button
          type="button"
          onClick={() => onViewProduct(product)}
          aria-label={t(`Order and size details for ${title}`, `المقاسات وطلب ${title}`)}
          className="absolute top-3 end-3 w-9 h-9 bg-[#FAF9F7] text-[#0A0A0A] border border-[#DFDCD5] flex items-center justify-center hover:bg-[#0A0A0A] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>

        {/* Color Dot Toggle + Clear 1 / 2 View Buttons */}
        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleView}
            title={colorLabel}
            aria-label={t(`Color ${colorLabel} — tap to switch view`, `لون ${colorLabel} — اضغط لتغيير الواجهة`)}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 bg-white/95 border border-[#D5D2CA] hover:border-[#0A0A0A] transition-colors cursor-pointer"
          >
            <span
              style={{ backgroundColor: colorHex }}
              className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
            />
            <span className="text-[11px] font-medium text-[#0A0A0A] truncate max-w-[96px]">
              {colorLabel}
            </span>
          </button>

          {hasSecondView && (
            <div
              className="inline-flex items-center bg-white/95 border border-[#D5D2CA] p-0.5"
              role="group"
              aria-label={t('Switch garment view', 'التبديل بين الواجهتين')}
            >
              <button
                type="button"
                onClick={() => setViewNum(1)}
                aria-pressed={viewNum === 1}
                className={`w-7 h-7 text-[12px] font-semibold tabular-nums transition-colors cursor-pointer ${
                  viewNum === 1
                    ? 'bg-[#0A0A0A] text-white'
                    : 'text-[#4A4A4F] hover:text-[#0A0A0A]'
                }`}
              >
                1
              </button>
              <button
                type="button"
                onClick={() => setViewNum(2)}
                aria-pressed={viewNum === 2}
                className={`w-7 h-7 text-[12px] font-semibold tabular-nums transition-colors cursor-pointer ${
                  viewNum === 2
                    ? 'bg-[#0A0A0A] text-white'
                    : 'text-[#4A4A4F] hover:text-[#0A0A0A]'
                }`}
              >
                2
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Clean Card Info + Single Clear Order / Sizes CTA */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-[11px] font-medium text-[#6B6B72] tracking-[0.04em] tabular-nums">
          {product.sku}
        </p>

        <button
          type="button"
          onClick={() => onViewProduct(product)}
          className="mt-1 text-start font-display text-[15px] sm:text-[16px] font-semibold text-[#0A0A0A] hover:underline leading-snug cursor-pointer"
        >
          {title}
        </button>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#ECEAE3]">
          <span className="text-[16px] sm:text-[17px] font-semibold text-[#0A0A0A] tabular-nums whitespace-nowrap">
            {formatPrice(product.price, locale)}
          </span>
          <button
            type="button"
            onClick={() => onViewProduct(product)}
            className="h-10 px-4 bg-[#0A0A0A] text-white text-[12px] font-semibold hover:bg-[#23252A] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
          >
            {t('Sizes & Order', 'المقاسات والطلب')}
          </button>
        </div>
      </div>
    </article>
  );
}

interface ShelfConfig {
  id: string;
  titleEn: string;
  titleAr: string;
  Icon: typeof Shirt;
  items: Product[];
  gridClass: string;
  sectionClass: string;
}

export function MovingCategoryShelves({
  products,
  onViewProduct,
}: MovingCategoryShelvesProps) {
  const { locale, t } = useLocale();

  const hoodies = products.filter((p) => p.category === 'Hoodies');
  const jeans = products.filter((p) => p.category === 'Jeans');
  const sweatpants = products.filter((p) => p.category === 'Sweatpants');

  const shelves: ShelfConfig[] = [
    {
      id: 'shelf-hoodies',
      titleEn: 'Hoodies',
      titleAr: 'الهوديز',
      Icon: Shirt,
      items: hoodies,
      gridClass: 'sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6',
      sectionClass: 'bg-[#F5F4F0] border-b border-[#DEDBD4]',
    },
    {
      id: 'shelf-jeans',
      titleEn: 'Baggy Jeans',
      titleAr: 'بناطيل جينز باجي',
      Icon: Scissors,
      items: jeans,
      gridClass: 'sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5',
      sectionClass: 'bg-[#ECEAE4] border-b border-[#DEDBD4]',
    },
    {
      id: 'shelf-sweatpants',
      titleEn: 'Sweatpants',
      titleAr: 'سويت بانتس',
      Icon: Wind,
      items: sweatpants,
      gridClass: 'sm:grid sm:grid-cols-2 lg:grid-cols-2 sm:gap-6 lg:max-w-3xl',
      sectionClass: 'bg-[#F5F4F0] border-b border-[#DEDBD4]',
    },
  ].filter((s) => s.items.length > 0);

  return (
    <div id="collection" className="w-full scroll-mt-16">
      {/* Clean Manual Category Jump Strip */}
      <div className="bg-[#0E1014] border-b border-white/10 text-white py-3.5">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
          {shelves.map(({ id, titleEn, titleAr, Icon, items }) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
              }
              className="flex items-center gap-2 px-4 h-10 bg-white/8 hover:bg-white text-white hover:text-[#0A0A0A] border border-white/15 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{locale === 'ar' ? titleAr : titleEn}</span>
              <span className="text-[11px] opacity-65 tabular-nums">({items.length})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Manual Touch-Swipe Shelves on Mobile + Crisp Balanced Grid on Desktop (Zero Auto-Scroll, Zero Play Button) */}
      {shelves.map((shelf) => {
        const Icon = shelf.Icon;
        return (
          <section
            key={shelf.id}
            id={shelf.id}
            className={`w-full py-10 sm:py-16 scroll-mt-16 ${shelf.sectionClass}`}
          >
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
              <div className="mb-6 sm:mb-8 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 shrink-0 bg-[#0A0A0A] text-white flex items-center justify-center">
                    <Icon className="w-5 h-5 stroke-[1.6]" />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#0A0A0A]">
                    {t(shelf.titleEn, shelf.titleAr)}
                  </h2>
                </div>
                <span className="sm:hidden text-[11px] font-medium text-[#6B6B72] whitespace-nowrap">
                  {t('Swipe →', 'اسحب ←')}
                </span>
              </div>

              <div
                className={`flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible ${shelf.gridClass}`}
              >
                {shelf.items.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    onViewProduct={onViewProduct}
                  />
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

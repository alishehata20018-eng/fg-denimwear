import { useState, useEffect } from 'react';
import { X, Minus, Plus, Check, MessageCircle } from 'lucide-react';
import {
  formatPrice,
  SIZE_FIT_GUIDE,
  STORE_PHONE_DISPLAY,
  STORE_WHATSAPP_NUMBER,
  type Product,
} from '../data/products';
import { useLocale } from '../i18n/LocaleContext';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    color: string,
    size: string,
    quantity: number,
    originEl?: HTMLElement | null
  ) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const { locale, t } = useLocale();
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [viewNum, setViewNum] = useState<1 | 2>(1);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]?.name ?? '');
      setSelectedSize(
        product.sizes.includes('M') ? 'M' : product.sizes[0] ?? 'M'
      );
      setViewNum(1);
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const frontSrc = product.frontImage || product.image;
  const backSrc = product.backImage || product.gallery[1] || frontSrc;
  const hasSecondView = Boolean(backSrc && backSrc !== frontSrc);
  const activeImage = viewNum === 2 && hasSecondView ? backSrc : frontSrc;
  const savings = product.originalPrice ? product.originalPrice - product.price : 0;
  const guideKey = product.sizeGuideKey ?? 'hoodie';
  const guideList = SIZE_FIT_GUIDE[guideKey];
  const activeFit = guideList.find(
    (entry) => entry.size.toLowerCase() === selectedSize.toLowerCase()
  );

  const title = locale === 'ar' ? product.nameAr : product.name;
  const desc = locale === 'ar' ? product.descriptionAr : product.description;
  const fabric = locale === 'ar' ? product.fabricAr : product.fabric;
  const fitText = locale === 'ar' ? product.fitAr : product.fit;
  const care = locale === 'ar' ? product.careAr : product.care;
  const colorLabel =
    locale === 'ar'
      ? product.colors.find((c) => c.name === selectedColor)?.nameAr || selectedColor
      : selectedColor;

  const toggleView = () => {
    if (!hasSecondView) return;
    setViewNum((prev) => (prev === 1 ? 2 : 1));
  };

  const quickWhatsappHref = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `${t('FG Denim Wear Order', 'طلب من FG Denim Wear')}\n• ${title} (${selectedSize} / ${colorLabel}) x${quantity} = ${formatPrice(product.price * quantity, locale)}`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-5 bg-black/65 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="relative bg-white w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-5xl overflow-y-auto grid grid-cols-1 md:grid-cols-12 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('Close product details', 'إغلاق التفاصيل')}
          className="absolute top-3.5 end-3.5 z-10 w-10 h-10 rounded-full bg-white/95 text-[#0A0A0A] flex items-center justify-center border border-[#DFDCD5] hover:bg-[#0A0A0A] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Pure-White 4K Standalone Studio Stage with crisp 1 / 2 view selector */}
        <div className="md:col-span-6 bg-white border-b md:border-b-0 md:border-e border-[#EAE7E1] flex flex-col justify-between">
          <div className="relative flex-1 min-h-[300px] sm:min-h-[440px] flex items-center justify-center p-6 sm:p-8 bg-white">
            <button
              type="button"
              onClick={toggleView}
              aria-label={
                viewNum === 1
                  ? t('Switch to view 2', 'التبديل للواجهة 2')
                  : t('Switch to view 1', 'التبديل للواجهة 1')
              }
              className="w-full h-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
            >
              <ResilientImage
                src={activeImage}
                alt={`${title} — ${viewNum}`}
                fallbackTitle={title}
                className="max-h-[360px] sm:max-h-[480px] w-auto max-w-full object-contain transition-opacity duration-200"
              />
            </button>
          </div>

          {/* Crisp 1 / 2 View Switcher + Mini Thumbnails */}
          {hasSecondView && (
            <div className="px-5 py-3.5 bg-[#FAF9F7] border-t border-[#EAE7E1] flex items-center justify-between gap-3">
              <div
                className="inline-flex items-center border border-[#DFDCD5] bg-white p-0.5"
                role="group"
                aria-label={t('Select view 1 or 2', 'اختار الواجهة 1 أو 2')}
              >
                <button
                  type="button"
                  onClick={() => setViewNum(1)}
                  aria-pressed={viewNum === 1}
                  className={`px-4 h-9 text-[12px] font-semibold tabular-nums transition-colors cursor-pointer ${
                    viewNum === 1
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-[#4A4A4F] hover:text-[#0A0A0A]'
                  }`}
                >
                  {t('1 · First', '1 · الواجهة الأولى')}
                </button>
                <button
                  type="button"
                  onClick={() => setViewNum(2)}
                  aria-pressed={viewNum === 2}
                  className={`px-4 h-9 text-[12px] font-semibold tabular-nums transition-colors cursor-pointer ${
                    viewNum === 2
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-[#4A4A4F] hover:text-[#0A0A0A]'
                  }`}
                >
                  {t('2 · Second', '2 · الواجهة التانية')}
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(
                  [
                    { num: 1 as const, src: frontSrc },
                    { num: 2 as const, src: backSrc },
                  ]
                ).map((thumb) => (
                  <button
                    key={thumb.num}
                    type="button"
                    onClick={() => setViewNum(thumb.num)}
                    aria-label={String(thumb.num)}
                    className={`w-12 h-14 p-1 bg-white border transition-colors cursor-pointer ${
                      viewNum === thumb.num
                        ? 'border-[#0A0A0A]'
                        : 'border-[#DFDCD5] opacity-65 hover:opacity-100'
                    }`}
                  >
                    <ResilientImage
                      src={thumb.src}
                      alt={`${title} ${thumb.num}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Full Purchase + Open M–2XL Fit Table Immediately Visible */}
        <div className="md:col-span-6 p-5 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-[12px] text-[#6B6B72] mb-1.5">
              {product.category}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">{product.sku}</span>
            </p>

            <h2
              id="pdp-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#0A0A0A] leading-tight pe-8"
            >
              {title}
            </h2>

            <div className="mt-2.5 flex items-baseline gap-3 tabular-nums">
              <span className="text-xl font-semibold text-[#0A0A0A]">
                {formatPrice(product.price, locale)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-[15px] text-[#6B6B72] line-through">
                    {formatPrice(product.originalPrice, locale)}
                  </span>
                  <span className="text-[12px] font-medium text-[#0A0A0A]">
                    {t(`Save ${formatPrice(savings, 'en')}`, `وفر ${formatPrice(savings, 'ar')}`)}
                  </span>
                </>
              )}
            </div>

            <p className="mt-3 text-[13px] sm:text-[14px] leading-relaxed text-[#4A4A4F]">
              {desc}
            </p>

            {/* Color Swatches (tapping also flips 1 ↔ 2 so customer sees both faces) */}
            <div className="mt-4 flex items-center gap-3">
              <p className="text-[12px] font-medium text-[#0A0A0A]">
                {t('Color:', 'اللون:')}{' '}
                <span className="font-normal text-[#4A4A4F]">{colorLabel}</span>
              </p>
              <div className="flex items-center gap-2">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color.name);
                        toggleView();
                      }}
                      aria-label={locale === 'ar' ? color.nameAr : color.name}
                      title={locale === 'ar' ? color.nameAr : color.name}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        active
                          ? 'ring-2 ring-[#0A0A0A] ring-offset-2'
                          : 'border border-black/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    >
                      {active && (
                        <Check
                          className={`w-3.5 h-3.5 ${
                            color.hex.toLowerCase().startsWith('#e') ||
                            color.hex.toLowerCase().startsWith('#f') ||
                            color.hex.toLowerCase().startsWith('#c')
                              ? 'text-[#0A0A0A]'
                              : 'text-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector (M / L / XL / 2XL) */}
            <div className="mt-5">
              <p className="text-[12px] font-medium text-[#0A0A0A] mb-2">
                {t('Choose Size:', 'اختر المقاس:')}{' '}
                <span className="font-semibold">{selectedSize}</span>
              </p>

              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`h-11 text-[13px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                          : 'bg-white text-[#0A0A0A] border-[#DFDCD5] hover:border-[#0A0A0A]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {/* Selected Size Instant Summary */}
              {activeFit && (
                <div className="mt-3 px-3.5 py-2.5 bg-[#F5F4F0] border border-[#DEDBD4] text-[12px] text-[#0A0A0A] flex flex-wrap items-center justify-between gap-2 tabular-nums">
                  <span className="font-semibold">
                    {locale === 'ar' ? activeFit.labelAr : activeFit.labelEn}
                  </span>
                  <span className="text-[#4A4A4F]">
                    {locale === 'ar'
                      ? `${activeFit.weightAr} · ${activeFit.heightAr}`
                      : `${activeFit.weightEn} · ${activeFit.heightEn}`}
                  </span>
                </div>
              )}

              {/* Full M – 2XL Table ALWAYS Visible Inside Order Modal */}
              <div className="mt-2.5 border border-[#DFDCD5] overflow-x-auto">
                <table className="w-full text-[11px] sm:text-[12px] text-start border-collapse">
                  <thead>
                    <tr className="bg-[#FAF9F7] border-b border-[#DFDCD5] text-[#4A4A4F]">
                      <th className="px-2.5 py-2 text-start font-semibold">
                        {t('Size', 'المقاس')}
                      </th>
                      {guideKey === 'pants' && (
                        <th className="px-2.5 py-2 text-start font-semibold">
                          {t('Waist', 'الوسط')}
                        </th>
                      )}
                      <th className="px-2.5 py-2 text-start font-semibold">
                        {t('Weight', 'الوزن')}
                      </th>
                      <th className="px-2.5 py-2 text-start font-semibold">
                        {t('Height', 'الطول')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDCD5]">
                    {guideList.map((row) => (
                      <tr
                        key={row.size}
                        onClick={() => setSelectedSize(row.size)}
                        className={`cursor-pointer transition-colors ${
                          row.size === selectedSize
                            ? 'bg-[#0A0A0A] text-white'
                            : 'bg-white text-[#0A0A0A] hover:bg-[#FAF9F7]'
                        }`}
                      >
                        <td className="px-2.5 py-2 font-semibold">{row.size}</td>
                        {guideKey === 'pants' && (
                          <td className="px-2.5 py-2 tabular-nums">
                            {locale === 'ar' ? row.waistAr : row.waistEn}
                          </td>
                        )}
                        <td className="px-2.5 py-2 tabular-nums">
                          {locale === 'ar' ? row.weightAr : row.weightEn}
                        </td>
                        <td className="px-2.5 py-2 tabular-nums">
                          {locale === 'ar' ? row.heightAr : row.heightEn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quantity & Add to Bag */}
            <div className="mt-5 flex items-center gap-2.5">
              <div className="flex items-center border border-[#DFDCD5] h-12 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label={t('Decrease quantity', 'تقليل الكمية')}
                  className="w-10 h-full flex items-center justify-center text-[#0A0A0A] hover:bg-[#F3F1EC] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-[14px] font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label={t('Increase quantity', 'زيادة الكمية')}
                  className="w-10 h-full flex items-center justify-center text-[#0A0A0A] hover:bg-[#F3F1EC] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  onAddToCart(
                    product,
                    selectedColor,
                    selectedSize,
                    quantity,
                    e.currentTarget
                  );
                  onClose();
                }}
                className="flex-1 h-12 bg-[#0A0A0A] text-white text-[13px] font-semibold tracking-[0.04em] hover:bg-[#23252A] active:scale-[0.98] transition-all cursor-pointer tabular-nums"
              >
                {t(
                  `Add to Bag — ${formatPrice(product.price * quantity, 'en')}`,
                  `أضف للشنطة — ${formatPrice(product.price * quantity, 'ar')}`
                )}
              </button>
            </div>

            {/* Direct WhatsApp Order Button to 01154344176 */}
            <a
              href={quickWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 w-full h-11 border border-[#0A0A0A] text-[#0A0A0A] text-[12px] font-semibold hover:bg-[#F5F4F0] transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t('Order on WhatsApp', 'اطلب على واتساب')}</span>
              <span dir="ltr" className="tabular-nums">
                ({STORE_PHONE_DISPLAY})
              </span>
            </a>

            {/* Material & Care Notes */}
            <dl className="mt-5 pt-4 border-t border-[#DFDCD5] grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
              <div>
                <dt className="font-semibold text-[#0D0E10]">{t('Fabric', 'الخامة')}</dt>
                <dd className="text-[#4A4A4F] mt-0.5">{fabric}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#0D0E10]">{t('Fit', 'القصة')}</dt>
                <dd className="text-[#4A4A4F] mt-0.5">{fitText}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#0D0E10]">{t('Care', 'العناية')}</dt>
                <dd className="text-[#4A4A4F] mt-0.5">{care}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { formatPrice, type Product } from '../data/products';
import { useLocale } from '../i18n/LocaleContext';
import { ResilientImage } from './ResilientImage';

interface SearchOverlayProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchOverlay({
  isOpen,
  products,
  onClose,
  onSelectProduct,
}: SearchOverlayProps) {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.nameAr.includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          p.shortNote.toLowerCase().includes(trimmed) ||
          p.shortNoteAr.includes(trimmed) ||
          p.colors.some(
            (c) => c.name.toLowerCase().includes(trimmed) || c.nameAr.includes(trimmed)
          )
      )
    : products.slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex flex-col"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('Search FG Denim Wear catalog', 'بحث في FG Denim Wear')}
    >
      <div
        className="w-full bg-white border-b border-[#DFDCD5] shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-5">
          <div className="flex items-center gap-3 border-b border-[#0A0A0A] pb-3">
            <Search className="w-5 h-5 text-[#4A4A4F] shrink-0" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                'Search hoodie, baggy jeans, sweatpants...',
                'ابحث عن هودي، جينز باجي، سويت بانتس...'
              )}
              className="flex-1 text-[16px] text-[#0A0A0A] placeholder:text-[#4A4A4F] bg-transparent focus:outline-none"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label={t('Close search', 'إغلاق البحث')}
              className="p-2 text-[#0A0A0A] hover:bg-[#F3F1EC] rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-6">
            <p className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#4A4A4F] mb-4">
              {trimmed
                ? t(`${matches.length} results for “${query.trim()}”`, `${matches.length} نتيجة لـ “${query.trim()}”`)
                : t('Quick Picks', 'الأكثر طلباً')}
            </p>

            {matches.length === 0 ? (
              <p className="py-8 text-[14px] text-[#4A4A4F]">
                {t(
                  'No pieces matched. Try “hoodie”, “baggy jeans”, or “sweatpants”.',
                  'لا توجد نتائج مطابقة. جرب: هودي، جينز باجي، سويت بانتس.'
                )}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-2">
                {matches.map((item) => {
                  const title = locale === 'ar' ? item.nameAr : item.name;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectProduct(item);
                        onClose();
                      }}
                      className="group text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
                    >
                      <div className="aspect-[3/4] bg-white border border-[#DFDCD5] p-2 overflow-hidden mb-2.5 flex items-center justify-center">
                        <ResilientImage
                          src={item.frontImage || item.image}
                          alt={title}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <p className="font-display text-[14px] font-semibold text-[#0A0A0A] truncate">
                        {title}
                      </p>
                      <p className="text-[13px] text-[#4A4A4F] tabular-nums">
                        {formatPrice(item.price, locale)}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

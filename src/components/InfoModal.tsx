import { X } from 'lucide-react';
import { INFO_CONTENT } from '../data/products';
import { useLocale } from '../i18n/LocaleContext';

interface InfoModalProps {
  infoKey: 'shipping' | 'sizing' | 'privacy' | null;
  onClose: () => void;
}

export function InfoModal({ infoKey, onClose }: InfoModalProps) {
  const { locale, t } = useLocale();
  if (!infoKey) return null;
  const content = INFO_CONTENT[infoKey];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="w-full max-w-lg bg-white p-6 sm:p-8 shadow-2xl animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFDCD5]">
          <div>
            <h2
              id="info-modal-title"
              className="font-display text-2xl font-semibold text-[#0A0A0A]"
            >
              {locale === 'ar' ? content.titleAr : content.title}
            </h2>
            <p className="mt-1 text-[13px] text-[#4A4A4F]">
              {locale === 'ar' ? content.subtitleAr : content.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close dialog', 'إغلاق')}
            className="w-9 h-9 flex items-center justify-center text-[#0A0A0A] hover:bg-[#F3F1EC] rounded-full cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {content.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="font-display text-[15px] font-semibold text-[#0A0A0A]">
                {locale === 'ar' ? section.headingAr : section.heading}
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#4A4A4F]">
                {locale === 'ar' ? section.bodyAr : section.body}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-8 w-full h-11 bg-[#0A0A0A] text-white text-[13px] font-semibold tracking-[0.08em] uppercase hover:bg-[#23252A] transition-colors cursor-pointer"
        >
          {t('Close', 'إغلاق')}
        </button>
      </div>
    </div>
  );
}

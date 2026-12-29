import { useState } from 'react';
import { Ruler } from 'lucide-react';
import { SIZE_FIT_GUIDE } from '../data/products';
import { useLocale } from '../i18n/LocaleContext';

type GuideTab = 'hoodie' | 'pants';

export function SizeFitGuideSection() {
  const { locale, t } = useLocale();
  const [activeTab, setActiveTab] = useState<GuideTab>('pants');
  const [selectedSize, setSelectedSize] = useState<string>('XL');

  const entries = SIZE_FIT_GUIDE[activeTab];
  const currentEntry =
    entries.find((e) => e.size === selectedSize) ?? entries[2] ?? entries[0];

  return (
    <section
      id="size-guide"
      className="w-full flow-obsidian-section text-white border-y border-white/10 py-16 sm:py-22 scroll-mt-20"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-white/12">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-white/55 mb-2 flex items-center gap-2">
              <Ruler className="w-3.5 h-3.5" />
              {t('Official Fit Guide', 'جدول المقاسات بالوزن والطول التقريبي')}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-white">
              {t('Sizes M, L, XL & 2XL — exact weight & height.', 'المقاسات من M إلى 2XL بالوزن والطول الدقيق.')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-white/5 p-1 border border-white/12">
            <button
              type="button"
              onClick={() => setActiveTab('hoodie')}
              className={`px-4 py-2 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'hoodie'
                  ? 'bg-white text-[#0A0A0A]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {t('Hoodies', 'الهوديز')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pants')}
              className={`px-4 py-2 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'pants'
                  ? 'bg-white text-[#0A0A0A]'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {t('Baggy Jeans & Sweatpants', 'البناطيل الباجي والسويت بانتس')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Size Selector Highlight Card */}
          <div className="lg:col-span-5 bg-white/[0.06] border border-white/15 p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-white/55 mb-3">
                {t('Pick a size', 'اختر المقاس')}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {entries.map((entry) => {
                  const active = currentEntry.size === entry.size;
                  return (
                    <button
                      key={entry.size}
                      type="button"
                      onClick={() => setSelectedSize(entry.size)}
                      className={`h-11 text-[13px] font-semibold border transition-all cursor-pointer tabular-nums ${
                        active
                          ? 'bg-white text-[#0A0A0A] border-white'
                          : 'bg-transparent text-white border-white/25 hover:border-white'
                      }`}
                    >
                      {entry.size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 border-t border-white/12 space-y-3">
              <p className="font-display text-2xl font-semibold text-white">
                {locale === 'ar' ? currentEntry.labelAr : currentEntry.labelEn}
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                <div className="bg-black/35 p-3.5 border border-white/10">
                  <dt className="text-white/55 text-[11px] uppercase tracking-[0.1em]">
                    {t('Recommended Weight', 'الوزن المقترح (كجم)')}
                  </dt>
                  <dd className="mt-1 font-semibold text-white text-[16px] tabular-nums">
                    {locale === 'ar' ? currentEntry.weightAr : currentEntry.weightEn}
                  </dd>
                </div>
                <div className="bg-black/35 p-3.5 border border-white/10">
                  <dt className="text-white/55 text-[11px] uppercase tracking-[0.1em]">
                    {t('Recommended Height', 'الطول المقترح (سم)')}
                  </dt>
                  <dd className="mt-1 font-semibold text-white text-[16px] tabular-nums">
                    {locale === 'ar' ? currentEntry.heightAr : currentEntry.heightEn}
                  </dd>
                </div>
                {currentEntry.waistEn && (
                  <div className="bg-black/35 p-3.5 border border-white/10 sm:col-span-2">
                    <dt className="text-white/55 text-[11px] uppercase tracking-[0.1em]">
                      {t('Approximate Waist', 'مقاس الوسط التقريبي')}
                    </dt>
                    <dd className="mt-1 font-semibold text-white text-[16px] tabular-nums">
                      {locale === 'ar' ? currentEntry.waistAr : currentEntry.waistEn}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Exact Matching Table from the User's Screenshots */}
          <div className="lg:col-span-7 overflow-x-auto border border-white/12 bg-white/[0.03]">
            <table className="w-full text-start text-[14px] border-collapse">
              <thead>
                <tr className="border-b border-white/15 bg-white/[0.05] text-white/65 text-[12px] tracking-[0.06em]">
                  <th className="py-4 px-4 text-start font-semibold">{t('Size', 'المقاس')}</th>
                  <th className="py-4 px-4 text-start font-semibold">{t('Weight (kg)', 'الوزن المقترح (كجم)')}</th>
                  <th className="py-4 px-4 text-start font-semibold">{t('Height (cm)', 'الطول المقترح (سم)')}</th>
                  {activeTab === 'pants' && (
                    <th className="py-4 px-4 text-start font-semibold">{t('Waist', 'مقاس الوسط التقريبي')}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {entries.map((row) => {
                  const active = currentEntry.size === row.size;
                  return (
                    <tr
                      key={row.size}
                      onClick={() => setSelectedSize(row.size)}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-white/14 text-white' : 'text-white/85 hover:bg-white/[0.06]'
                      }`}
                    >
                      <td className="py-4 px-4 font-display font-semibold tabular-nums">
                        {row.size}
                      </td>
                      <td className="py-4 px-4 tabular-nums">
                        {locale === 'ar' ? row.weightAr : row.weightEn}
                      </td>
                      <td className="py-4 px-4 tabular-nums">
                        {locale === 'ar' ? row.heightAr : row.heightEn}
                      </td>
                      {activeTab === 'pants' && (
                        <td className="py-4 px-4 tabular-nums font-medium">
                          {locale === 'ar' ? row.waistAr : row.waistEn}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

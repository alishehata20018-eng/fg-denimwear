import { useEffect, useState } from 'react';
import { ASSETS } from '../data/products';
import { useLocale } from '../i18n/LocaleContext';
import { ResilientImage } from './ResilientImage';

interface CountdownBannerProps {
  onSeeCollection: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const TARGET_STORAGE_KEY = 'fg_denim_drop_target_v1';

function getOrCreateTargetTimestamp(): number {
  try {
    const saved = window.localStorage.getItem(TARGET_STORAGE_KEY);
    if (saved) {
      const parsed = Number(saved);
      if (Number.isFinite(parsed) && parsed > Date.now() + 3600 * 1000) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const target =
    Date.now() +
    40 * 24 * 60 * 60 * 1000 +
    14 * 60 * 60 * 1000 +
    5 * 60 * 1000 +
    48 * 1000;

  try {
    window.localStorage.setItem(TARGET_STORAGE_KEY, String(target));
  } catch {
    // Ignore storage write errors
  }
  return target;
}

function computeRemaining(targetMs: number): TimeRemaining {
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function CountdownBanner({ onSeeCollection }: CountdownBannerProps) {
  const { t } = useLocale();
  const [targetMs] = useState<number>(() => getOrCreateTargetTimestamp());
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    computeRemaining(targetMs)
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemaining(computeRemaining(targetMs));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [targetMs]);

  const segments = [
    { value: pad2(remaining.days), label: t('Days', 'يوم') },
    { value: pad2(remaining.hours), label: t('Hours', 'ساعة') },
    { value: pad2(remaining.minutes), label: t('Minutes', 'دقيقة') },
    { value: pad2(remaining.seconds), label: t('Seconds', 'ثانية') },
  ];

  return (
    <section
      id="new-catalogue"
      className="relative w-full min-h-[440px] sm:min-h-[500px] flex items-center justify-center overflow-hidden bg-[#0A0A0A]"
    >
      <ResilientImage
        src={ASSETS.catalogueBanner}
        alt={t('FG Denim Wear showroom racks', 'معرض FG Denim Wear')}
        loading="lazy"
        fallbackTitle="FG Denim Wear Next Release"
        className="absolute inset-0 w-full h-full object-cover object-center contrast-[1.04] saturate-[1.06]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/86 via-[#0B0C0E]/54 to-[#0B0C0E]/48"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-16 sm:py-20 text-center text-white">
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-white/70 mb-3">
          {t('Next Batch', 'الدفعة الجديدة')}
        </p>
        <h2
          className="font-display font-semibold tracking-[-0.02em] leading-[1.15] text-white"
          style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3rem)', textWrap: 'balance' }}
        >
          {t(
            'Fresh washes drop when the counter hits zero.',
            'كولكشن الألوان الجديدة بينزل مع انتهاء العداد.'
          )}
        </h2>

        <div
          dir="ltr"
          className="mt-10 grid grid-cols-4 gap-4 sm:gap-10 max-w-xl mx-auto border-y border-white/20 py-7"
          aria-live="off"
        >
          {segments.map((seg) => (
            <div key={seg.label} className="flex flex-col items-center">
              <span className="font-display text-4xl sm:text-6xl font-medium tracking-[0.02em] tabular-nums leading-none text-white">
                {seg.value}
              </span>
              <span className="mt-2.5 text-[11px] tracking-[0.16em] uppercase text-white/65">
                {seg.label}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <button
            type="button"
            onClick={onSeeCollection}
            className="px-8 py-3 bg-white text-[#0A0A0A] text-[12px] font-bold tracking-[0.12em] uppercase hover:bg-[#E5E5E5] active:scale-[0.97] transition-all cursor-pointer"
          >
            {t('Explore Shelves', 'تصفح الأقسام')}
          </button>
        </div>
      </div>
    </section>
  );
}

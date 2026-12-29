import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, MessageCircle, Phone } from 'lucide-react';
import { STORE_PHONE_DISPLAY, STORE_WHATSAPP_NUMBER } from '../data/products';
import { useLocale } from '../i18n/LocaleContext';

interface FooterProps {
  onOpenInfo: (key: 'shipping' | 'sizing' | 'privacy') => void;
  onOpenTrackOrder: () => void;
  onNavigate: (target: string) => void;
}

const NEWSLETTER_KEY = 'fg_denim_newsletter_email_v1';

export function Footer({ onOpenInfo, onOpenTrackOrder, onNavigate }: FooterProps) {
  const { t } = useLocale();
  const [email, setEmail] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string>(() => {
    try {
      return window.localStorage.getItem(NEWSLETTER_KEY) || '';
    } catch {
      return '';
    }
  });
  const [error, setError] = useState('');

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setError(t('Enter a valid email address.', 'اكتب بريد إلكتروني صحيح.'));
      return;
    }
    setError('');
    setSubscribedEmail(cleaned);
    setEmail('');
    try {
      window.localStorage.setItem(NEWSLETTER_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <footer className="bg-[#0A0A0A] text-white border-t border-white/12">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Column 1: Brand + Social */}
          <div className="md:col-span-4 space-y-5">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-2xl sm:text-3xl font-bold tracking-[0.06em] text-white hover:opacity-75 transition-opacity inline-block"
            >
              FG Denim Wear
            </a>
            <p className="text-[14px] text-white/65 max-w-xs leading-relaxed">
              {t(
                'Heavyweight graphic hoodies, wide-leg baggy denim, and open-hem fleece sweatpants (M – 2XL).',
                'هوديز أوفرسايز تقيلة، بناطيل جينز باجي واسعة، وسويت بانتس ميلتون (M – 2XL).'
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`https://wa.me/${STORE_WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 border border-white/25 text-[13px] text-white hover:bg-white hover:text-[#0A0A0A] transition-colors tabular-nums"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span dir="ltr">{STORE_PHONE_DISPLAY}</span>
              </a>
              <a
                href={`tel:${STORE_PHONE_DISPLAY}`}
                className="inline-flex items-center gap-2 h-10 px-4 border border-white/20 text-[13px] text-white/80 hover:border-white hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{t('Call', 'اتصال')}</span>
              </a>
            </div>
          </div>

          {/* Column 2: Explore */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-display text-[12px] font-semibold tracking-[0.14em] uppercase text-white/60">
              {t('Sections', 'الأقسام')}
            </h3>
            <ul className="space-y-2.5 text-[14px] text-white/80">
              {[
                { en: 'Hoodies', ar: 'الهوديز', target: 'shelf-hoodies' },
                { en: 'Baggy Jeans', ar: 'جينز باجي', target: 'shelf-jeans' },
                { en: 'Sweatpants', ar: 'سويت بانتس', target: 'shelf-sweatpants' },
                { en: 'Size Guide', ar: 'المقاسات', target: 'size-guide' },
              ].map((item) => (
                <li key={item.target}>
                  <button
                    type="button"
                    onClick={() =>
                      item.target === 'size-guide'
                        ? onOpenInfo('sizing')
                        : onNavigate(item.target)
                    }
                    className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    {t(item.en, item.ar)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Care */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-display text-[12px] font-semibold tracking-[0.14em] uppercase text-white/60">
              {t('Client Care', 'خدمة العملاء')}
            </h3>
            <ul className="space-y-2.5 text-[14px] text-white/80">
              <li>
                <button
                  type="button"
                  onClick={onOpenTrackOrder}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {t('Track Order', 'تتبع طلبك')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('shipping')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {t('Shipping & Returns', 'الشحن والاستبدال')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('sizing')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {t('Size Guide', 'دليل المقاسات')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfo('privacy')}
                  className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {t('Privacy Policy', 'الخصوصية')}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Private Release List */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-display text-[12px] font-semibold tracking-[0.14em] uppercase text-white/60">
              {t('Private Release List', 'تنبيهات الإصدارات')}
            </h3>
            <p className="text-[14px] text-white/65 leading-relaxed">
              {t(
                'Get notified first when new washes and limited runs land.',
                'اول ما تنزل ألوان أو دفعات جديدة هنبعتلك إشعار فوراً.'
              )}
            </p>

            {subscribedEmail ? (
              <div className="flex items-center gap-2.5 py-3 text-[14px] text-white">
                <Check className="w-4 h-4 shrink-0" />
                <span>{t('Registered:', 'تم الاشتراك:')} {subscribedEmail}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex border border-white/30 focus-within:border-white transition-colors">
                  <label htmlFor="newsletter-email" className="sr-only">
                    {t('Email address', 'البريد الإلكتروني')}
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('Email address', 'بريدك الإلكتروني')}
                    className="flex-1 h-12 px-4 bg-transparent text-[14px] text-white placeholder:text-white/45 focus:outline-none"
                    required
                  />
                  <button
                    type="submit"
                    aria-label={t('Subscribe', 'اشتراك')}
                    className="w-12 h-12 flex items-center justify-center bg-white text-[#0A0A0A] hover:bg-[#E5E5E5] active:scale-[0.95] transition-all cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {error && <p className="text-[12px] text-white/80">{error}</p>}
              </form>
            )}
          </div>
        </div>

        {/* Bottom Legal & Payment Bar */}
        <div className="mt-14 pt-8 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-white/55">
          <p>© 2027 FG Denim Wear. {t('All rights reserved.', 'جميع الحقوق محفوظة.')}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium tracking-[0.08em] uppercase text-white/75">
            <span>Visa</span>
            <span aria-hidden="true" className="text-white/30">/</span>
            <span>InstaPay</span>
            <span aria-hidden="true" className="text-white/30">/</span>
            <span>WhatsApp</span>
            <span aria-hidden="true" className="text-white/30">/</span>
            <span>{t('Cash on Delivery', 'عند الاستلام')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

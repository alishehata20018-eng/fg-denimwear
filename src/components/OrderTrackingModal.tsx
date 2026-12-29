import { useState, type FormEvent } from 'react';
import { X, Search, Package } from 'lucide-react';
import { formatPrice } from '../data/products';
import { useLocale } from '../i18n/LocaleContext';

interface OrderTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TrackedOrder {
  orderNumber: string;
  status: string;
  totalCost?: number;
  shippingCost?: number;
  government?: string;
  paymentMethod?: string;
  createdAt?: string;
}

export function OrderTrackingModal({ isOpen, onClose }: OrderTrackingModalProps) {
  const { locale, t } = useLocale();
  const [orderRef, setOrderRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<TrackedOrder | null>(null);

  if (!isOpen) return null;

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = orderRef.trim();
    if (!cleaned) {
      setError(t('Enter your order number.', 'اكتب رقم الطلب.'));
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(
        `/api/easyorders/orders/${encodeURIComponent(cleaned)}`
      );
      const data = (await response.json()) as TrackedOrder & { error?: string };
      if (!response.ok) {
        setError(data.error || t('Could not find that order.', 'لم يتم العثور على هذا الطلب.'));
        return;
      }
      setResult(data);
    } catch {
      setError(t('Network error while checking order status.', 'حصل خطأ في الاتصال أثناء البحث.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-order-title"
    >
      <div
        className="w-full max-w-md bg-white p-6 sm:p-8 shadow-2xl animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFDCD5]">
          <div>
            <h2
              id="track-order-title"
              className="font-display text-2xl font-semibold text-[#0A0A0A]"
            >
              {t('Track Order', 'تتبع طلبك')}
            </h2>
            <p className="mt-1 text-[13px] text-[#4A4A4F]">
              {t('Enter your order number (e.g. 46 or EO-46).', 'اكتب رقم الطلب (مثال: 46 أو EO-46).')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close order tracker', 'إغلاق')}
            className="w-9 h-9 flex items-center justify-center text-[#0A0A0A] hover:bg-[#F3F1EC] rounded-full cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleTrack} className="mt-6 flex gap-2">
          <label htmlFor="order-ref-input" className="sr-only">
            {t('Order number', 'رقم الطلب')}
          </label>
          <input
            id="order-ref-input"
            type="text"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value)}
            placeholder={t('Order number', 'رقم الطلب')}
            className="flex-1 h-11 px-3.5 border border-[#DFDCD5] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-11 px-5 bg-[#0A0A0A] text-white text-[13px] font-semibold tracking-[0.06em] uppercase hover:bg-[#23252A] disabled:opacity-60 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            {loading ? t('Checking', 'جاري البحث') : t('Check', 'متابعة')}
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-4 p-3 bg-[#F3F1EC] border border-[#0A0A0A] text-[13px] text-[#0A0A0A]"
          >
            {error}
          </div>
        )}

        {result && (
          <div className="mt-6 pt-5 border-t border-[#DFDCD5] space-y-3 text-[13px]">
            <div className="flex items-center gap-2.5 text-[#0A0A0A] font-display text-lg font-semibold">
              <Package className="w-5 h-5 stroke-[1.5]" />
              <span>{t(`Order #${result.orderNumber}`, `طلب #${result.orderNumber}`)}</span>
            </div>
            <dl className="space-y-2 pt-1">
              <div className="flex justify-between">
                <dt className="text-[#4A4A4F]">{t('Status', 'الحالة')}</dt>
                <dd className="text-[#0A0A0A] font-semibold capitalize">
                  {result.status.replace(/_/g, ' ')}
                </dd>
              </div>
              {result.government && (
                <div className="flex justify-between">
                  <dt className="text-[#4A4A4F]">{t('Region', 'المحافظة')}</dt>
                  <dd className="text-[#0A0A0A]">{result.government}</dd>
                </div>
              )}
              {typeof result.totalCost === 'number' && (
                <div className="flex justify-between">
                  <dt className="text-[#4A4A4F]">{t('Total', 'الإجمالي')}</dt>
                  <dd className="text-[#0D0E10] font-medium tabular-nums">
                    {formatPrice(result.totalCost, locale)}
                  </dd>
                </div>
              )}
              {result.paymentMethod && (
                <div className="flex justify-between">
                  <dt className="text-[#4A4A4F]">{t('Payment', 'الدفع')}</dt>
                  <dd className="text-[#0D0E10] uppercase">{result.paymentMethod}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}

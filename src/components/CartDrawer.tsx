import { useState, type FormEvent } from 'react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  ShoppingBag,
  MessageCircle,
  CreditCard,
  Banknote,
} from 'lucide-react';
import {
  FLAT_SHIPPING_FEE,
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  STORE_PHONE_DISPLAY,
  STORE_WHATSAPP_NUMBER,
  type Product,
} from '../data/products';
import { useLocale } from '../i18n/LocaleContext';
import { ResilientImage } from './ResilientImage';

export interface CartItem {
  key: string;
  product: Product;
  color: string;
  size: string;
  quantity: number;
}

export interface OrderRecord {
  orderNumber: string;
  placedAt: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'cod' | 'card';
  total: number;
  itemsCount: number;
  syncedToEasyOrders?: boolean;
  storeUrl?: string | null;
  whatsappHref?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCompleteOrder: (order: OrderRecord) => void;
  onStartShopping: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
  onStartShopping,
}: CartDrawerProps) {
  const { locale, t } = useLocale();
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const originalTotal = items.reduce(
    (sum, item) => sum + (item.product.originalPrice ?? item.product.price) * item.quantity,
    0
  );
  const bundleSavings = Math.max(0, originalTotal - subtotal);
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const buildWhatsAppHref = (orderRef?: string) => {
    const lines = items.map(
      (i) =>
        `• ${locale === 'ar' ? i.product.nameAr : i.product.name} (${i.size} / ${i.color}) x${i.quantity} = ${formatPrice(i.product.price * i.quantity, locale)}`
    );
    const payLabel =
      paymentMethod === 'cod'
        ? t('Cash on Delivery', 'الدفع عند الاستلام')
        : t('Visa / Card / InstaPay Link', 'فيزا / إنستاباي / دفع أونلاين');
    const header = orderRef
      ? t(`FG Denim Wear Order #${orderRef}`, `طلب FG Denim Wear رقم #${orderRef}`)
      : t('New FG Denim Wear Order', 'طلب جديد من FG Denim Wear');
    const message = [
      header,
      ...lines,
      `${t('Total', 'الإجمالي')}: ${formatPrice(total, locale)} (${shippingFee === 0 ? t('Free shipping', 'شحن مجاني') : `${t('Shipping', 'شحن')} ${formatPrice(shippingFee, locale)}`})`,
      `${t('Payment', 'طريقة الدفع')}: ${payLabel}`,
      fullName.trim() ? `${t('Name', 'الاسم')}: ${fullName.trim()}` : '',
      phone.trim() ? `${t('Phone', 'الموبايل')}: ${phone.trim()}` : '',
      address.trim() || city.trim()
        ? `${t('Location', 'العنوان')}: ${[address.trim(), city.trim()].filter(Boolean).join(', ')}`
        : '',
      note.trim() ? `${t('Note', 'ملاحظة')}: ${note.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  const handleClose = () => {
    setErrorMsg('');
    if (step === 'confirmed') setStep('bag');
    onClose();
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg(
        t(
          'Please enter your name, phone number, and delivery location.',
          'من فضلك اكتب الاسم ورقم الموبايل والعنوان.'
        )
      );
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    const prebuiltWhatsapp = buildWhatsAppHref();

    try {
      const response = await fetch('/api/easyorders/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: note.trim() ? `${address.trim()} | ${note.trim()}` : address.trim(),
          city: city.trim() || 'Cairo',
          postalCode: '',
          paymentMethod,
          shippingCost: shippingFee,
          items: items.map((item) => {
            const matchedVariant = item.product.variants?.find((v) => {
              const propsText = (v.variationProps || [])
                .map((vp) => `${vp.variation_prop || ''} ${vp.value || ''}`.toLowerCase())
                .join(' ');
              const matchSize = !item.size || propsText.includes(item.size.toLowerCase());
              const matchColor =
                !item.color ||
                item.color === 'Default' ||
                propsText.includes(item.color.toLowerCase());
              return matchSize && matchColor;
            });

            return {
              easyOrdersId: item.product.easyOrdersId,
              variantId: matchedVariant?.id,
              name: item.product.name,
              price: item.product.price,
              quantity: item.quantity,
              color: item.color,
              size: item.size,
            };
          }),
        }),
      });

      const data = (await response.json()) as {
        synced?: boolean;
        orderNumber?: string;
        storeUrl?: string | null;
        error?: string;
      };

      if (!response.ok) {
        setErrorMsg(
          data.error ||
            t(
              'Could not submit order. Please try again or confirm via WhatsApp.',
              'تعذر إرسال الطلب حالياً. جرب تاني أو أرسل الطلب واتساب.'
            )
        );
        setSubmitting(false);
        return;
      }

      const orderNumber =
        data.orderNumber || `FG-${Math.floor(1000 + Math.random() * 9000)}`;

      const order: OrderRecord = {
        orderNumber,
        placedAt: new Date().toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim() || '—',
        postalCode: '—',
        paymentMethod,
        total,
        itemsCount: items.reduce((sum, i) => sum + i.quantity, 0),
        syncedToEasyOrders: Boolean(data.synced),
        storeUrl: data.storeUrl ?? null,
        whatsappHref: buildWhatsAppHref(orderNumber) || prebuiltWhatsapp,
      };

      setLastOrder(order);
      onCompleteOrder(order);
      setStep('confirmed');
    } catch {
      setErrorMsg(
        t(
          'Network error. You can send your order directly on WhatsApp below.',
          'حصل خطأ في الشبكة. تقدر تبعت طلبك مباشر على واتساب من الزر تحت.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('Shopping bag', 'شنطة المشتريات')}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 h-16 border-b border-[#DFDCD5] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setStep('bag');
                }}
                aria-label={t('Back to bag', 'رجوع للشنطة')}
                className="p-1.5 -ms-1.5 text-[#0A0A0A] hover:bg-[#F3F1EC] rounded-full cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-semibold text-[#0A0A0A]">
              {step === 'bag'
                ? `${t('FG Bag', 'شنطة المشتريات')} (${items.reduce((s, i) => s + i.quantity, 0)})`
                : step === 'checkout'
                  ? t('Quick Checkout', 'تأكيد الطلب بسرعة')
                  : t('Order Ready', 'تم تسجيل طلبك')}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t('Close shopping bag', 'إغلاق الشنطة')}
            className="w-9 h-9 flex items-center justify-center text-[#0A0A0A] hover:bg-[#F3F1EC] rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Bag Contents */}
        {step === 'bag' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#F3F1EC] border-b border-[#DFDCD5]">
                <p className="text-[12px] text-[#0A0A0A] mb-2 tabular-nums">
                  {remainingForFreeShip > 0
                    ? t(
                        `Add ${formatPrice(remainingForFreeShip, 'en')} more for free shipping.`,
                        `أضف ${formatPrice(remainingForFreeShip, 'ar')} كمان للشحن المجاني.`
                      )
                    : t('Your order gets free shipping.', 'طلبك مؤهل للشحن المجاني.')}
                </p>
                <div className="h-1 w-full bg-[#DFDCD5] overflow-hidden">
                  <div
                    className="h-full bg-[#0A0A0A] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 stroke-[1.25] text-[#4A4A4F] mb-4" />
                  <p className="font-display text-lg font-semibold text-[#0A0A0A]">
                    {t('Your bag is empty', 'شنطتك فاضية حالياً')}
                  </p>
                  <p className="mt-1.5 text-[14px] text-[#4A4A4F] max-w-xs">
                    {t(
                      'Pick a hoodie, baggy jeans, or sweatpants to get started.',
                      'اختار هودي أو بنطلون جينز باجي أو سويت بانتس للبدء.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onStartShopping();
                    }}
                    className="mt-6 px-7 py-3 bg-[#0A0A0A] text-white text-[13px] font-semibold tracking-[0.06em] uppercase hover:bg-[#23252A] cursor-pointer"
                  >
                    {t('Browse Shelves', 'تصفح الأقسام')}
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#DFDCD5]">
                  {items.map((item) => {
                    const itemName = locale === 'ar' ? item.product.nameAr : item.product.name;
                    return (
                      <li key={item.key} className="py-4 flex gap-4">
                        <div className="w-20 h-24 bg-white border border-[#DFDCD5] p-1 shrink-0 overflow-hidden flex items-center justify-center">
                          <ResilientImage
                            src={item.product.frontImage || item.product.image}
                            alt={itemName}
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-display text-[15px] font-semibold text-[#0A0A0A] leading-snug">
                                {itemName}
                              </p>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.key)}
                                aria-label={t(`Remove ${itemName}`, `حذف ${itemName}`)}
                                className="text-[#4A4A4F] hover:text-[#0A0A0A] p-0.5 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-[12px] text-[#4A4A4F]">
                              {item.color} · {t('Size', 'مقاس')} {item.size}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-[#DFDCD5] h-8">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label={t('Decrease quantity', 'تقليل')}
                                className="w-8 h-full flex items-center justify-center hover:bg-[#F3F1EC] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-[13px] font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label={t('Increase quantity', 'زيادة')}
                                className="w-8 h-full flex items-center justify-center hover:bg-[#F3F1EC] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="text-end tabular-nums">
                              <span className="text-[14px] font-semibold text-[#0A0A0A]">
                                {formatPrice(item.product.price * item.quantity, locale)}
                              </span>
                              {item.product.originalPrice && (
                                <span className="block text-[11px] text-[#4A4A4F] line-through">
                                  {formatPrice(item.product.originalPrice * item.quantity, locale)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#DFDCD5] bg-white shrink-0 space-y-2.5">
                {bundleSavings > 0 && (
                  <div className="flex justify-between text-[13px] text-[#0A0A0A] tabular-nums">
                    <span>{t('Bundle savings', 'توفير الطقم')}</span>
                    <span className="font-medium">−{formatPrice(bundleSavings, locale)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[13px] text-[#4A4A4F] tabular-nums">
                  <span>{t('Shipping', 'الشحن')}</span>
                  <span>
                    {shippingFee === 0 ? t('Free', 'مجاني') : formatPrice(shippingFee, locale)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#DFDCD5] flex justify-between text-[16px] font-semibold text-[#0A0A0A] tabular-nums">
                  <span>{t('Total', 'الإجمالي')}</span>
                  <span>{formatPrice(total, locale)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-12 mt-1 bg-[#0A0A0A] text-white text-[13px] font-semibold tracking-[0.06em] uppercase hover:bg-[#23252A] transition-colors cursor-pointer"
                >
                  {t('Checkout Now', 'كمّل الطلب')}
                </button>
                <a
                  href={buildWhatsAppHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 border border-[#0A0A0A] text-[#0A0A0A] text-[12px] font-semibold hover:bg-[#F3F1EC] transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  {t('Order via WhatsApp', 'اطلب مباشر على واتساب')}
                </a>
              </div>
            )}
          </>
        )}

        {/* Step 2: Simple One-Glance Checkout */}
        {step === 'checkout' && (
          <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 bg-[#F3F1EC] border border-[#0A0A0A] text-[13px] text-[#0A0A0A]"
                >
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[12px] font-medium text-[#0A0A0A] mb-1.5"
                >
                  {t('Your Name', 'الاسم')}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('Full name', 'اكتب اسمك')}
                  className="w-full h-11 px-3 border border-[#DFDCD5] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-[12px] font-medium text-[#0A0A0A] mb-1.5"
                >
                  {t('Phone / WhatsApp', 'رقم الموبايل / واتساب')}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full h-11 px-3 border border-[#DFDCD5] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address"
                    className="block text-[12px] font-medium text-[#0A0A0A] mb-1.5"
                  >
                    {t('Delivery Location', 'العنوان / اللوكيشن')}
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t('Street, building, area', 'المنطقة، الشارع، رقم العمارة')}
                    className="w-full h-11 px-3 border border-[#DFDCD5] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-[12px] font-medium text-[#0A0A0A] mb-1.5"
                  >
                    {t('City', 'المحافظة')}
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t('Cairo / Giza', 'القاهرة / الجيزة')}
                    className="w-full h-11 px-3 border border-[#DFDCD5] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-note"
                    className="block text-[12px] font-medium text-[#0A0A0A] mb-1.5"
                  >
                    {t('Size Note (optional)', 'ملاحظة مقاس (اختياري)')}
                  </label>
                  <input
                    id="checkout-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t('e.g. Pants L (30–32)', 'مثال: بنطلون L (30–32)')}
                    className="w-full h-11 px-3 border border-[#DFDCD5] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[12px] font-medium text-[#0A0A0A] mb-2">
                  {t('How do you want to pay?', 'طريقة الدفع')}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`h-14 px-3 border text-[12px] font-semibold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                        : 'border-[#DFDCD5] bg-white text-[#0A0A0A] hover:border-[#0A0A0A]'
                    }`}
                  >
                    <Banknote className="w-4 h-4" />
                    <span>{t('Cash on Delivery', 'عند الاستلام')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`h-14 px-3 border text-[12px] font-semibold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                        : 'border-[#DFDCD5] bg-white text-[#0A0A0A] hover:border-[#0A0A0A]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>{t('Visa / InstaPay', 'فيزا / إنستاباي')}</span>
                  </button>
                </div>
                <p className="mt-2 text-[12px] text-[#4A4A4F]">
                  {paymentMethod === 'cod'
                    ? t(
                        'Pay the courier in cash after checking your pieces.',
                        'تدفع كاش للمندوب بعد ما تتأكد من الطلب.'
                      )
                    : t(
                        'We send you a verified Visa / InstaPay payment link on WhatsApp right after confirmation.',
                        'هنبعت لك رابط دفع آمن بالفيزا أو إنستاباي على واتساب فوراً بعد التأكيد.'
                      )}
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#DFDCD5] bg-white shrink-0 space-y-2.5">
              <div className="flex justify-between text-[15px] font-semibold text-[#0A0A0A] tabular-nums">
                <span>{t('Total', 'الإجمالي')}</span>
                <span>{formatPrice(total, locale)}</span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 bg-[#0A0A0A] text-white text-[13px] font-semibold tracking-[0.06em] uppercase hover:bg-[#23252A] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? t('Sending...', 'جاري الإرسال...') : t('Confirm Order', 'تأكيد الطلب')}
              </button>
              <a
                href={buildWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 border border-[#DFDCD5] text-[#0A0A0A] text-[12px] font-medium hover:border-[#0A0A0A] transition-colors flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{t('Order on WhatsApp', 'اطلب على واتساب')}</span>
                <span dir="ltr" className="tabular-nums">({STORE_PHONE_DISPLAY})</span>
              </a>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation Receipt with Direct WhatsApp Forward */}
        {step === 'confirmed' && lastOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-10 flex flex-col items-center text-center justify-center">
            <CheckCircle2 className="w-11 h-11 text-[#0A0A0A] stroke-[1.5] mb-4" />
            <h3 className="font-display text-2xl font-semibold text-[#0A0A0A]">
              {t(`Order #${lastOrder.orderNumber}`, `طلب رقم #${lastOrder.orderNumber}`)}
            </h3>
            <p className="mt-2 text-[14px] text-[#4A4A4F] max-w-xs">
              {t(
                `Thanks ${lastOrder.fullName}. We're preparing your FG Denim Wear parcel.`,
                `شكراً يا ${lastOrder.fullName}. بنجهز لك الطلب حالياً.`
              )}
            </p>

            <dl className="mt-7 w-full border-y border-[#DFDCD5] py-4 space-y-2.5 text-[13px] text-start">
              <div className="flex justify-between">
                <dt className="text-[#4A4A4F]">{t('Items', 'القطع')}</dt>
                <dd className="text-[#0A0A0A] font-medium tabular-nums">{lastOrder.itemsCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4A4A4F]">{t('Payment', 'الدفع')}</dt>
                <dd className="text-[#0A0A0A] font-medium">
                  {lastOrder.paymentMethod === 'cod'
                    ? t('Cash on Delivery', 'عند الاستلام')
                    : t('Visa / InstaPay Link', 'فيزا / إنستاباي')}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DFDCD5]">
                <dt className="text-[#0A0A0A] font-semibold">{t('Total', 'الإجمالي')}</dt>
                <dd className="text-[#0A0A0A] font-semibold tabular-nums">
                  {formatPrice(lastOrder.total, locale)}
                </dd>
              </div>
            </dl>

            <div className="mt-7 w-full space-y-2.5">
              {lastOrder.whatsappHref && (
                <a
                  href={lastOrder.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 bg-[#0A0A0A] text-white text-[13px] font-semibold tracking-[0.04em] hover:bg-[#23252A] flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{t('Send Confirmation on WhatsApp', 'ابعت التأكيد على واتساب')}</span>
                  <span dir="ltr" className="tabular-nums">({STORE_PHONE_DISPLAY})</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="w-full h-11 border border-[#0A0A0A] text-[#0A0A0A] text-[12px] font-semibold uppercase tracking-[0.08em] hover:bg-[#F3F1EC] cursor-pointer"
              >
                {t('Continue Browsing', 'متابعة التصفح')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

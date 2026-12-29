import { useState, useEffect, useCallback, useRef } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { formatPrice, PRODUCTS, type Product, type ProductCategory } from './data/products';
import { LocaleProvider, useLocale } from './i18n/LocaleContext';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MovingCategoryShelves } from './components/MovingCategoryShelves';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, type CartItem, type OrderRecord } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { Footer } from './components/Footer';
import { InfoModal } from './components/InfoModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { FlyToBagLayer, type FlyingItemPayload } from './components/FlyToBagLayer';

const CART_STORAGE_KEY = 'fg_denim_cart_v1';
const ORDERS_STORAGE_KEY = 'fg_denim_orders_v1';

interface AddedNotice {
  id: number;
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

function loadInitialCart(catalog: Product[]): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{
      productId: string;
      color: string;
      size: string;
      quantity: number;
    }>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        const product = catalog.find((p) => p.id === entry.productId);
        if (!product) return null;
        return {
          key: `${product.id}__${entry.color}__${entry.size}`,
          product,
          color: entry.color,
          size: entry.size,
          quantity: Math.max(1, Number(entry.quantity) || 1),
        };
      })
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

function StorefrontContent() {
  const { locale, t } = useLocale();
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>(() => loadInitialCart(PRODUCTS));
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [infoKey, setInfoKey] = useState<'shipping' | 'sizing' | 'privacy' | null>(null);

  // Oversized FG Denim Wear Bag Takeaway animation state
  const flightIdRef = useRef(0);
  const [flyingItems, setFlyingItems] = useState<FlyingItemPayload[]>([]);
  const [bagBounceTick, setBagBounceTick] = useState(0);
  const [addedNotice, setAddedNotice] = useState<AddedNotice | null>(null);

  useEffect(() => {
    let active = true;
    async function loadEasyOrdersCatalog() {
      try {
        const res = await fetch('/api/easyorders/products');
        if (!res.ok) return;
        const data = (await res.json()) as {
          connected?: boolean;
          products?: Array<Partial<Product> & Pick<Product, 'id' | 'name' | 'price' | 'image' | 'category' | 'colors' | 'sizes' | 'gallery'>>;
        };
        if (
          active &&
          data.connected &&
          Array.isArray(data.products) &&
          data.products.length > 0
        ) {
          const normalized: Product[] = data.products.map((p) => {
            const rawCat = String(p.category || '').toLowerCase();
            const safeCategory: ProductCategory =
              rawCat.includes('jean') || rawCat.includes('denim')
                ? 'Jeans'
                : rawCat.includes('sweat')
                  ? 'Sweatpants'
                  : 'Hoodies';
            const frontImg = p.frontImage || p.image;
            const backImg = p.backImage || p.gallery?.[1] || frontImg;
            return {
              ...p,
              sku: p.sku || p.id,
              nameAr: p.nameAr || p.name,
              category: safeCategory,
              shortNote: p.shortNote || '',
              shortNoteAr: p.shortNoteAr || p.shortNote || '',
              description: p.description || '',
              descriptionAr: p.descriptionAr || p.description || '',
              fabric: p.fabric || '',
              fabricAr: p.fabricAr || p.fabric || '',
              fit: p.fit || '',
              fitAr: p.fitAr || p.fit || '',
              care: p.care || '',
              careAr: p.careAr || p.care || '',
              image: frontImg,
              frontImage: frontImg,
              backImage: backImg,
              gallery: p.gallery?.length ? p.gallery : [frontImg, backImg],
              sizeGuideKey: safeCategory === 'Hoodies' ? 'hoodie' : 'pants',
            };
          });
          setCatalogProducts(normalized);
          setCart((prev) => (prev.length > 0 ? prev : loadInitialCart(normalized)));
        }
      } catch {
        // Keep curated catalog if EasyOrders proxy is unavailable
      }
    }
    loadEasyOrdersCatalog();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      const compact = cart.map((i) => ({
        productId: i.product.id,
        color: i.color,
        size: i.size,
        quantity: i.quantity,
      }));
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    if (!addedNotice) return;
    const timer = window.setTimeout(() => setAddedNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [addedNotice]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProduct(null);
        setSearchOpen(false);
        setCartOpen(false);
        setTrackOpen(false);
        setInfoKey(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = useCallback((target: string) => {
    if (target === 'bundles') {
      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const triggerFlyToBag = useCallback((product: Product, originEl?: HTMLElement | null) => {
    const rect = originEl?.getBoundingClientRect();
    const startX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const startY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const id = ++flightIdRef.current;

    setFlyingItems((prev) => [
      ...prev,
      {
        id,
        image: product.image,
        name: product.name,
        startX,
        startY,
      },
    ]);
  }, []);

  const handleFlightLand = useCallback((id: number) => {
    setFlyingItems((prev) => prev.filter((item) => item.id !== id));
    setBagBounceTick((tick) => tick + 1);
  }, []);

  const handleAddToCart = useCallback(
    (
      product: Product,
      color: string,
      size: string,
      quantity = 1,
      originEl?: HTMLElement | null
    ) => {
      const key = `${product.id}__${color}__${size}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i
          );
        }
        return [...prev, { key, product, color, size, quantity }];
      });

      triggerFlyToBag(product, originEl);
      setAddedNotice({
        id: Date.now(),
        product,
        size,
        color,
        quantity,
      });
    },
    [triggerFlyToBag]
  );

  const handleQuickAdd = useCallback(
    (product: Product, size?: string, originEl?: HTMLElement | null) => {
      const defaultColor = product.colors[0]?.name ?? 'Default';
      const chosenSize =
        size || (product.sizes.includes('M') ? 'M' : product.sizes[0] ?? 'M');
      handleAddToCart(product, defaultColor, chosenSize, 1, originEl);
    },
    [handleAddToCart]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleCompleteOrder = useCallback((order: OrderRecord) => {
    try {
      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      const history: OrderRecord[] = raw ? JSON.parse(raw) : [];
      window.localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify([order, ...history].slice(0, 20))
      );
    } catch {
      // Ignore storage errors
    }
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-[#0A0A0A]">
      <Header
        cartCount={cartCount}
        bagBounceTick={bagBounceTick}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenSizing={() => setInfoKey('sizing')}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        <HeroSection onShopCollection={() => handleNavigate('collection')} />

        <MovingCategoryShelves
          products={catalogProducts}
          onViewProduct={(p) => setSelectedProduct(p)}
          onQuickAdd={handleQuickAdd}
        />
      </main>

      <Footer
        onOpenInfo={(key) => setInfoKey(key)}
        onOpenTrackOrder={() => setTrackOpen(true)}
        onNavigate={handleNavigate}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
        onStartShopping={() => handleNavigate('collection')}
      />

      <SearchOverlay
        isOpen={searchOpen}
        products={catalogProducts}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      <OrderTrackingModal
        isOpen={trackOpen}
        onClose={() => setTrackOpen(false)}
      />

      <InfoModal infoKey={infoKey} onClose={() => setInfoKey(null)} />

      {/* Oversized FG Denim Wear Branded Takeaway Bag Layer */}
      <FlyToBagLayer items={flyingItems} onLand={handleFlightLand} />

      {/* Floating Confirmation Card */}
      {addedNotice && (
        <div
          key={addedNotice.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 end-4 sm:end-6 z-50 w-[calc(100vw-2rem)] max-w-sm bg-[#0B0C0E]/96 backdrop-blur-xl text-white border border-white/15 shadow-2xl p-3.5 flex items-center gap-3.5 animate-card-slide-in"
        >
          <div className="w-14 h-16 shrink-0 bg-white p-1 overflow-hidden flex items-center justify-center">
            <img
              src={addedNotice.product.frontImage || addedNotice.product.image}
              alt={locale === 'ar' ? addedNotice.product.nameAr : addedNotice.product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-white/65 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-white shrink-0" />
              {t('Placed in Your Bag', 'تمت الإضافة للشنطة')}
            </p>
            <p className="mt-0.5 font-display text-[14px] font-semibold text-white truncate">
              {locale === 'ar' ? addedNotice.product.nameAr : addedNotice.product.name}
            </p>
            <p className="text-[12px] text-white/65 tabular-nums">
              {t('Size', 'مقاس')} {addedNotice.size} ·{' '}
              {formatPrice(addedNotice.product.price * addedNotice.quantity, locale)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setAddedNotice(null);
              setCartOpen(true);
            }}
            className="h-9 px-3 bg-white text-[#0A0A0A] text-[11px] font-bold tracking-[0.06em] uppercase hover:bg-[#E8E6E1] active:scale-[0.95] transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {t('Bag', 'الشنطة')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <StorefrontContent />
    </LocaleProvider>
  );
}

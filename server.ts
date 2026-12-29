import express, { type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EASY_ORDERS_API_BASE = 'https://api.easy-orders.net/api/v1/external-apps';
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Bounded in-memory cache of recent webhook updates (max 50 entries)
const recentWebhookEvents: Array<{
  orderId: string;
  shortId?: number | string;
  status: string;
  updatedAt: string;
}> = [];

function getSafeStoreUrl(): string | null {
  const raw = process.env.EASY_ORDERS_STORE_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.protocol === 'http:' && !parsed.hostname.includes('localhost')) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function getApiKey(): string {
  return process.env.EASY_ORDERS_API_KEY?.trim() || '';
}

function sanitizeImageUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface RawEasyOrdersProduct {
  id?: string | number;
  name?: string;
  description?: string;
  price?: number | string;
  sale_price?: number | string | null;
  thumb?: string;
  images?: string[];
  sku?: string;
  slug?: string;
  quantity?: number;
  categories?: Array<{ name?: string }>;
  variations?: Array<{
    name?: string;
    props?: Array<{ name?: string; value?: string }>;
  }>;
  variants?: Array<{
    id?: string;
    price?: number;
    sale_price?: number;
    quantity?: number;
    sku?: string;
    variation_props?: Array<{
      variation_prop?: string;
      variation?: string;
      value?: string;
    }>;
  }>;
}

function extractVariations(raw: RawEasyOrdersProduct) {
  const sizes: string[] = [];
  const colors: Array<{ name: string; hex: string }> = [];

  const colorHexMap: Record<string, string> = {
    black: '#111214',
    أسود: '#111214',
    white: '#EAEAE6',
    أبيض: '#EAEAE6',
    gray: '#6E737D',
    grey: '#6E737D',
    رمادي: '#6E737D',
    charcoal: '#23262B',
    slate: '#47505C',
    navy: '#1D293B',
    كحلي: '#1D293B',
    beige: '#D6CCBD',
    بيج: '#D6CCBD',
    brown: '#5C4332',
    بني: '#5C4332',
    olive: '#4A5240',
    زيتي: '#4A5240',
  };

  if (Array.isArray(raw.variations)) {
    for (const variation of raw.variations) {
      const vName = (variation.name || '').toLowerCase();
      const props = Array.isArray(variation.props) ? variation.props : [];
      if (vName.includes('size') || vName.includes('مقاس')) {
        for (const prop of props) {
          const label = (prop.name || prop.value || '').trim();
          if (label && !sizes.includes(label)) sizes.push(label);
        }
      } else if (vName.includes('color') || vName.includes('لون')) {
        for (const prop of props) {
          const label = (prop.name || prop.value || '').trim();
          if (!label) continue;
          const matchedHex =
            colorHexMap[label.toLowerCase()] ||
            Object.entries(colorHexMap).find(([k]) =>
              label.toLowerCase().includes(k)
            )?.[1] ||
            '#2B2E33';
          if (!colors.some((c) => c.name === label)) {
            colors.push({ name: label, hex: matchedHex });
          }
        }
      }
    }
  }

  return {
    sizes: sizes.length > 0 ? sizes : ['S', 'M', 'L', 'XL'],
    colors: colors.length > 0 ? colors : [{ name: 'Default', hex: '#141518' }],
  };
}

function mapEasyOrdersProduct(raw: RawEasyOrdersProduct, idx: number) {
  const basePrice = Number(raw.price) || 0;
  const salePrice = raw.sale_price !== null && raw.sale_price !== undefined ? Number(raw.sale_price) : 0;
  const hasDiscount = salePrice > 0 && salePrice < basePrice;
  const effectivePrice = hasDiscount ? salePrice : basePrice;
  const originalPrice = hasDiscount ? basePrice : undefined;

  const thumb = sanitizeImageUrl(raw.thumb);
  const rawGallery = Array.isArray(raw.images)
    ? raw.images.map(sanitizeImageUrl).filter(Boolean)
    : [];
  const gallery = Array.from(new Set([thumb, ...rawGallery].filter(Boolean)));
  const primaryImage = gallery[0] || '';

  const categoryName = raw.categories?.[0]?.name?.trim() || 'Collection';
  const normalizedCategory: 'Hoodies' | 'Jeans' | 'Sweatpants' =
    /jean|denim|جينز|باجي/i.test(categoryName)
      ? 'Jeans'
      : /sweat|سويت|ميلتون/i.test(categoryName)
        ? 'Sweatpants'
        : 'Hoodies';

  const { sizes, colors } = extractVariations(raw);
  const discountPct =
    originalPrice && originalPrice > 0
      ? Math.round(((originalPrice - effectivePrice) / originalPrice) * 100)
      : 0;

  return {
    id: String(raw.id || `eo-${idx}`),
    easyOrdersId: String(raw.id || ''),
    slug: typeof raw.slug === 'string' ? raw.slug : undefined,
    sku: String(raw.sku || `EO-${idx + 1}`),
    name: String(raw.name || 'Untitled Product'),
    category: normalizedCategory,
    price: effectivePrice,
    originalPrice,
    shortNote:
      typeof raw.quantity === 'number'
        ? raw.quantity > 0
          ? `${categoryName} · In stock`
          : `${categoryName} · Out of stock`
        : categoryName,
    description:
      typeof raw.description === 'string' && raw.description.trim()
        ? raw.description.replace(/<[^>]*>/g, '').trim()
        : 'Synced directly from your EasyOrders storefront catalog.',
    fabric: 'See product care tag upon delivery',
    fit: 'Standard contemporary fit',
    care: 'Follow garment label care instructions',
    image: primaryImage,
    gallery: gallery.length > 0 ? gallery : [primaryImage],
    colors,
    sizes,
    tag: discountPct > 0 ? `Save ${discountPct}%` : raw.quantity === 0 ? 'Sold Out' : undefined,
    inStock: typeof raw.quantity === 'number' ? raw.quantity > 0 : true,
    variants: Array.isArray(raw.variants)
      ? raw.variants.map((v) => ({
          id: String(v.id || ''),
          price: Number(v.sale_price) > 0 ? Number(v.sale_price) : Number(v.price) || effectivePrice,
          quantity: typeof v.quantity === 'number' ? v.quantity : undefined,
          sku: v.sku ? String(v.sku) : undefined,
          variationProps: Array.isArray(v.variation_props) ? v.variation_props : [],
        }))
      : [],
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Safe Connection Status (never exposes API keys or secrets)
  app.get('/api/easyorders/status', (_req: Request, res: Response) => {
    const apiKey = getApiKey();
    const storeUrl = getSafeStoreUrl();
    res.json({
      configured: Boolean(apiKey),
      storeUrl,
      hasWebhookSecret: Boolean(process.env.EASY_ORDERS_WEBHOOK_SECRET?.trim()),
    });
  });

  // 2. Fetch Live Products from EasyOrders External Apps API
  app.get('/api/easyorders/products', async (_req: Request, res: Response) => {
    const apiKey = getApiKey();
    const storeUrl = getSafeStoreUrl();

    if (!apiKey) {
      res.json({
        connected: false,
        storeUrl,
        products: [],
        message: 'EASY_ORDERS_API_KEY is not configured in server environment secrets.',
      });
      return;
    }

    try {
      const url = `${EASY_ORDERS_API_BASE}/products?join=Variations.Props,Variants.VariationProps,Categories&limit=50`;
      const upstream = await fetch(url, {
        method: 'GET',
        headers: {
          'Api-Key': apiKey,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        const errText = await upstream.text();
        console.error('EasyOrders products fetch failed:', upstream.status, errText.slice(0, 200));
        res.status(upstream.status === 401 || upstream.status === 403 ? 502 : upstream.status).json({
          connected: false,
          storeUrl,
          products: [],
          message:
            upstream.status === 401 || upstream.status === 403
              ? 'EasyOrders rejected the API key. Check that it is valid and includes products:read permission.'
              : 'Could not load products from EasyOrders right now.',
        });
        return;
      }

      const payload = (await upstream.json()) as
        | RawEasyOrdersProduct[]
        | { data?: RawEasyOrdersProduct[] };

      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

      const products = list.map((item, idx) => mapEasyOrdersProduct(item, idx));
      res.json({
        connected: true,
        storeUrl,
        products,
      });
    } catch (err) {
      console.error('EasyOrders products proxy error:', err instanceof Error ? err.message : err);
      res.status(502).json({
        connected: false,
        storeUrl,
        products: [],
        message: 'Network error while connecting to EasyOrders.',
      });
    }
  });

  // 3. Submit Order to EasyOrders
  app.post('/api/easyorders/orders', async (req: Request, res: Response) => {
    const apiKey = getApiKey();
    const storeUrl = getSafeStoreUrl();

    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
    const address = typeof body.address === 'string' ? body.address.trim().slice(0, 240) : '';
    const government = typeof body.city === 'string' ? body.city.trim().slice(0, 100) : '';
    const postalCode = typeof body.postalCode === 'string' ? body.postalCode.trim().slice(0, 24) : '';
    const paymentMethod = body.paymentMethod === 'card' ? 'card' : 'cod';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!fullName || !phone || !address || !government) {
      res.status(400).json({
        error: 'Please provide your full name, phone number, address, and city/governorate.',
      });
      return;
    }

    if (rawItems.length === 0 || rawItems.length > 30) {
      res.status(400).json({ error: 'Your bag must contain between 1 and 30 line items.' });
      return;
    }

    const sanitizedItems = rawItems
      .map((item: unknown) => {
        if (!item || typeof item !== 'object') return null;
        const entry = item as Record<string, unknown>;
        const quantity = Math.floor(Number(entry.quantity));
        const price = Number(entry.price);
        if (!Number.isFinite(quantity) || quantity < 1 || quantity > 20) return null;
        if (!Number.isFinite(price) || price < 0 || price > 1000000) return null;

        return {
          product_id: typeof entry.easyOrdersId === 'string' && entry.easyOrdersId ? entry.easyOrdersId : undefined,
          variant_id: typeof entry.variantId === 'string' && entry.variantId ? entry.variantId : undefined,
          name: typeof entry.name === 'string' ? entry.name.trim().slice(0, 160) : 'Item',
          price,
          quantity,
          color: typeof entry.color === 'string' ? entry.color.trim().slice(0, 60) : '',
          size: typeof entry.size === 'string' ? entry.size.trim().slice(0, 40) : '',
        };
      })
      .filter((x: unknown): x is NonNullable<typeof x> => x !== null);

    if (sanitizedItems.length === 0) {
      res.status(400).json({ error: 'Invalid cart items provided.' });
      return;
    }

    const cost = sanitizedItems.reduce((sum: number, i: { price: number; quantity: number }) => sum + i.price * i.quantity, 0);
    const shippingCost = Number.isFinite(Number(body.shippingCost))
      ? Math.max(0, Number(body.shippingCost))
      : 0;

    if (!apiKey) {
      res.json({
        synced: false,
        storeUrl,
        currency: 'EGP',
        whatsappNumber: '201154344176',
        orderNumber: `FG-${Math.floor(1000 + Math.random() * 9000)}`,
        message: 'Order recorded locally. Configure EASY_ORDERS_API_KEY in Secrets to sync directly with EasyOrders.',
      });
      return;
    }

    const easyOrdersPayload = {
      full_name: fullName,
      phone,
      government,
      address: postalCode ? `${address} (${postalCode})` : address,
      payment_method: paymentMethod,
      cost,
      shipping_cost: shippingCost,
      total_cost: cost + shippingCost,
      cart_items: sanitizedItems.map((i: { product_id?: string; variant_id?: string; price: number; quantity: number }) => ({
        product_id: i.product_id,
        variant_id: i.variant_id,
        price: i.price,
        quantity: i.quantity,
      })),
    };

    try {
      const upstream = await fetch(`${EASY_ORDERS_API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Api-Key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(easyOrdersPayload),
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        const errBody = await upstream.text();
        console.error('EasyOrders create order response:', upstream.status, errBody.slice(0, 240));
        res.status(502).json({
          synced: false,
          storeUrl,
          error:
            upstream.status === 401 || upstream.status === 403
              ? 'Your EasyOrders API key does not have permission to create orders (enable orders:create).'
              : 'Could not push this order to EasyOrders automatically. Please verify your EasyOrders store configuration.',
        });
        return;
      }

      const data = (await upstream.json()) as {
        id?: string;
        short_id?: number | string;
        status?: string;
      };

      res.json({
        synced: true,
        storeUrl,
        currency: 'EGP',
        whatsappNumber: '201154344176',
        orderId: data.id,
        orderNumber: data.short_id ? `EO-${data.short_id}` : String(data.id || `FG-${Date.now()}`),
        status: data.status || 'pending',
      });
    } catch (err) {
      console.error('EasyOrders order proxy error:', err instanceof Error ? err.message : err);
      res.status(502).json({
        synced: false,
        storeUrl,
        error: 'Network error while sending order to EasyOrders.',
      });
    }
  });

  // 4. Lookup Order Status by EasyOrders Short ID or UUID
  app.get('/api/easyorders/orders/:ref', async (req: Request, res: Response) => {
    const apiKey = getApiKey();
    const rawRef = String(req.params.ref || '').trim().replace(/^EO-/i, '');

    if (!/^[a-zA-Z0-9-]{1,64}$/.test(rawRef)) {
      res.status(400).json({ error: 'Please enter a valid EasyOrders order number.' });
      return;
    }

    if (!apiKey) {
      res.status(503).json({
        error: 'EasyOrders order tracking is not connected yet. Add EASY_ORDERS_API_KEY in server secrets.',
      });
      return;
    }

    const isNumericShortId = /^\d+$/.test(rawRef);
    const endpoint = isNumericShortId
      ? `${EASY_ORDERS_API_BASE}/orders/short/${encodeURIComponent(rawRef)}`
      : `${EASY_ORDERS_API_BASE}/orders/${encodeURIComponent(rawRef)}`;

    try {
      const upstream = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'Api-Key': apiKey,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (upstream.status === 404) {
        res.status(404).json({ error: `Order #${rawRef} was not found.` });
        return;
      }

      if (!upstream.ok) {
        res.status(502).json({ error: 'Unable to fetch order status from EasyOrders right now.' });
        return;
      }

      const data = (await upstream.json()) as {
        id?: string;
        short_id?: number | string;
        status?: string;
        total_cost?: number;
        shipping_cost?: number;
        government?: string;
        payment_method?: string;
        created_at?: string;
      };

      // Return only safe non-PII status summary (do not leak phone/address publicly)
      res.json({
        orderNumber: data.short_id ? `EO-${data.short_id}` : rawRef,
        status: data.status || 'pending',
        totalCost: data.total_cost,
        shippingCost: data.shipping_cost,
        government: data.government,
        paymentMethod: data.payment_method,
        createdAt: data.created_at,
      });
    } catch (err) {
      console.error('EasyOrders lookup error:', err instanceof Error ? err.message : err);
      res.status(502).json({ error: 'Network error contacting EasyOrders.' });
    }
  });

  // 5. Webhook receiver for EasyOrders order-created & order-status-update events
  app.post('/api/easyorders/webhook', (req: Request, res: Response) => {
    const webhookSecret = process.env.EASY_ORDERS_WEBHOOK_SECRET?.trim();
    if (webhookSecret) {
      const provided = String(
        req.headers['x-webhook-secret'] ||
          req.headers['x-easyorders-secret'] ||
          req.headers['secret'] ||
          ''
      );
      if (!provided || !safeEqualStrings(provided, webhookSecret)) {
        res.status(401).json({ error: 'Invalid webhook secret.' });
        return;
      }
    }

    const payload = req.body ?? {};
    const orderId = String(payload.id || payload.order_id || '').slice(0, 64);
    const status = String(payload.status || payload.new_status || 'updated').slice(0, 40);

    if (orderId) {
      recentWebhookEvents.unshift({
        orderId,
        shortId: payload.short_id,
        status,
        updatedAt: new Date().toISOString(),
      });
      if (recentWebhookEvents.length > 50) {
        recentWebhookEvents.pop();
      }
    }

    res.json({ received: true });
  });

  // Mount Vite middleware in development, static dist/ in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App not built yet.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FG Denim Wear server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

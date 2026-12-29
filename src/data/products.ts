export type ProductCategory = 'Hoodies' | 'Jeans' | 'Sweatpants';

export interface ProductColor {
  name: string;
  nameAr: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  nameAr: string;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  shortNote: string;
  shortNoteAr: string;
  description: string;
  descriptionAr: string;
  fabric: string;
  fabricAr: string;
  fit: string;
  fitAr: string;
  care: string;
  careAr: string;
  image: string;
  frontImage: string;
  backImage: string;
  imagePosition?: string;
  gallery: string[];
  colors: ProductColor[];
  sizes: string[];
  sizeGuideKey: 'hoodie' | 'pants';
  tag?: string;
  tagAr?: string;
  easyOrdersId?: string;
  slug?: string;
  inStock?: boolean;
  variants?: Array<{
    id: string;
    price: number;
    quantity?: number;
    sku?: string;
    variationProps?: Array<{
      variation_prop?: string;
      variation?: string;
      value?: string;
    }>;
  }>;
}

export const STORE_PHONE_DISPLAY = '01154344176';
export const STORE_WHATSAPP_NUMBER = '201154344176';
export const CURRENCY_CODE = 'EGP';

export function formatPrice(amount: number, locale: 'en' | 'ar'): string {
  const formatted = Number(amount || 0).toLocaleString('en-US', {
    maximumFractionDigits: 2,
  });
  return locale === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
}

export const ASSETS = {
  // Flagship 2027 FG Denim Wear metallic logo emblem for the Hero stage
  heroLogo2027: '/src/assets/images/fg_logo_2027_hero_1798566679772.jpg',
  // Showroom editorial backdrop
  catalogueBanner: '/src/assets/images/fg_countdown_editorial_wide_1798564860334.jpg',

  // Graphic Hoodies — Standalone 4K Front & Back
  hoodieCharcoalFront: '/src/assets/images/fg_hoodie_charcoal_front_1798565568173.jpg',
  hoodieCharcoalBack: '/src/assets/images/fg_hoodie_charcoal_back_1798565566857.jpg',
  hoodieGreenFront: '/src/assets/images/fg_hoodie_green_front_1798565567138.jpg',
  hoodieGreenBack: '/src/assets/images/fg_hoodie_green_back_1798565566445.jpg',
  hoodieBlackFront: '/src/assets/images/fg_hoodie_black_front_v2_1798565584234.jpg',
  hoodieBlackBack: '/src/assets/images/fg_hoodie_black_back_1798565568065.jpg',

  // Baggy Jeans — Standalone 4K Front & Back
  baggyBlackFront: '/src/assets/images/fg_baggy_black_1798565549346.jpg',
  baggyBlackBack: '/src/assets/images/fg_baggy_black_back_1798565584685.jpg',
  baggyDarkBlueFront: '/src/assets/images/fg_baggy_dark_blue_1798565550901.jpg',
  baggyDarkBlueBack: '/src/assets/images/fg_baggy_dark_blue_back_1798565584676.jpg',
  // User's exact clean standalone Light Sky Blue Baggy Jeans photo + matching Back
  baggyLightBlueFront: '/assets/aistudio/ccb33e29-9b1e-4d07-b1ce-c03ebe023ab0_4fc8d4df.jpg',
  baggyLightBlueBack: '/src/assets/images/fg_baggy_light_blue_back_1798565585164.jpg',
  baggyGreyFront: '/src/assets/images/fg_baggy_grey_1798565550278.jpg',
  baggyGreyBack: '/src/assets/images/fg_baggy_grey_back_1798565585903.jpg',

  // Wide-Leg Sweatpants — Standalone 4K Front & Back
  sweatpantsBlackFront: '/src/assets/images/fg_sweatpants_black_1798565550107.jpg',
  sweatpantsBlackBack: '/src/assets/images/fg_sweatpants_black_back_1798565585516.jpg',
  sweatpantsGreyFront: '/src/assets/images/fg_sweatpants_grey_1798565550726.jpg',
  sweatpantsGreyBack: '/src/assets/images/fg_sweatpants_grey_back_1798565602385.jpg',
} as const;

export interface HeroStyleSlide {
  id: string;
  frontSrc: string;
  backSrc: string;
  labelEn: string;
  labelAr: string;
  subEn: string;
  subAr: string;
  targetProductId: string;
}

export const HERO_STYLE_SLIDES: HeroStyleSlide[] = [
  {
    id: 'hero-hoodie-black',
    frontSrc: ASSETS.hoodieBlackFront,
    backSrc: ASSETS.hoodieBlackBack,
    labelEn: 'FG Denim Wear.',
    labelAr: 'FG Denim Wear.',
    subEn: 'Oversized Hoodie · Black',
    subAr: 'هودي أوفرسايز · أسود',
    targetProductId: 'hoodie-black',
  },
  {
    id: 'hero-baggy-light',
    frontSrc: ASSETS.baggyLightBlueFront,
    backSrc: ASSETS.baggyLightBlueBack,
    labelEn: 'Baggy Denim.',
    labelAr: 'جينز باجي.',
    subEn: 'Sky Blue Wash · Wide Leg',
    subAr: 'أزرق ثلجي · قصة واسعة',
    targetProductId: 'baggy-jeans-light-blue',
  },
  {
    id: 'hero-hoodie-green',
    frontSrc: ASSETS.hoodieGreenFront,
    backSrc: ASSETS.hoodieGreenBack,
    labelEn: 'Forest Heavyweight.',
    labelAr: 'هودي زيتي غامق.',
    subEn: 'Front & Back Print',
    subAr: 'طباعة وش وظهر',
    targetProductId: 'hoodie-green',
  },
  {
    id: 'hero-sweatpants-grey',
    frontSrc: ASSETS.sweatpantsGreyFront,
    backSrc: ASSETS.sweatpantsGreyBack,
    labelEn: 'Wide Fleece.',
    labelAr: 'سويت بانتس واسع.',
    subEn: 'Heather Grey Open Hem',
    subAr: 'رمادي هيذر تقيل',
    targetProductId: 'sweatpants-grey',
  },
];

export interface SizeFitEntry {
  size: string;
  labelEn: string;
  labelAr: string;
  weightEn: string;
  weightAr: string;
  heightEn: string;
  heightAr: string;
  waistEn?: string;
  waistAr?: string;
}

// EXACT numbers synced verbatim with the user's attached Gemini Fit Guide screenshots!
export const SIZE_FIT_GUIDE: Record<'hoodie' | 'pants', SizeFitEntry[]> = {
  hoodie: [
    {
      size: 'M',
      labelEn: 'M',
      labelAr: 'M',
      weightEn: '55 – 65 kg',
      weightAr: '55 – 65 كجم',
      heightEn: '160 – 170 cm',
      heightAr: '160 – 170 سم',
    },
    {
      size: 'L',
      labelEn: 'L',
      labelAr: 'L',
      weightEn: '65 – 75 kg',
      weightAr: '65 – 75 كجم',
      heightEn: '168 – 175 cm',
      heightAr: '168 – 175 سم',
    },
    {
      size: 'XL',
      labelEn: 'XL',
      labelAr: 'XL',
      weightEn: '75 – 88 kg',
      weightAr: '75 – 88 كجم',
      heightEn: '174 – 183 cm',
      heightAr: '174 – 183 سم',
    },
    {
      size: '2XL',
      labelEn: '2XL',
      labelAr: '2XL',
      weightEn: '88 – 105 kg',
      weightAr: '88 – 105 كجم',
      heightEn: '180 – 192 cm',
      heightAr: '180 – 192 سم',
    },
  ],
  pants: [
    {
      size: 'M',
      labelEn: 'M (Waist 28–30)',
      labelAr: 'M (وسط 28–30)',
      weightEn: '55 – 65 kg',
      weightAr: '55 – 65 كجم',
      heightEn: '162 – 170 cm',
      heightAr: '162 – 170 سم',
      waistEn: '28 – 30',
      waistAr: '28 – 30',
    },
    {
      size: 'L',
      labelEn: 'L (Waist 30–32)',
      labelAr: 'L (وسط 30–32)',
      weightEn: '65 – 75 kg',
      weightAr: '65 – 75 كجم',
      heightEn: '168 – 175 cm',
      heightAr: '168 – 175 سم',
      waistEn: '30 – 32',
      waistAr: '30 – 32',
    },
    {
      size: 'XL',
      labelEn: 'XL (Waist 32–34)',
      labelAr: 'XL (وسط 32–34)',
      weightEn: '75 – 88 kg',
      weightAr: '75 – 88 كجم',
      heightEn: '174 – 183 cm',
      heightAr: '174 – 183 سم',
      waistEn: '32 – 34',
      waistAr: '32 – 34',
    },
    {
      size: '2XL',
      labelEn: '2XL (Waist 34–36)',
      labelAr: '2XL (وسط 34–36)',
      weightEn: '88 – 105 kg',
      weightAr: '88 – 105 كجم',
      heightEn: '180 – 190 cm',
      heightAr: '180 – 190 سم',
      waistEn: '34 – 36',
      waistAr: '34 – 36',
    },
  ],
};

export function getSizeFitSummary(
  guideKey: Product['sizeGuideKey'] | undefined,
  size: string,
  locale: 'en' | 'ar'
): string {
  const list = SIZE_FIT_GUIDE[guideKey ?? 'hoodie'];
  const match = list.find((entry) => entry.size.toLowerCase() === size.toLowerCase());
  if (!match) return '';
  if (locale === 'ar') {
    return match.waistAr
      ? `مقاس ${match.size} (وسط ${match.waistAr}): ${match.weightAr} · طول ${match.heightAr}`
      : `مقاس ${match.size}: ${match.weightAr} · طول ${match.heightAr}`;
  }
  return match.waistEn
    ? `${match.size} (Waist ${match.waistEn}): ${match.weightEn} · ${match.heightEn}`
    : `${match.size}: ${match.weightEn} · ${match.heightEn}`;
}

export const PRODUCTS: Product[] = [
  // ---- 1. GRAPHIC HOODIES (Standalone Front + Back each) ----
  {
    id: 'hoodie-charcoal',
    sku: 'FG-HD-01',
    name: 'Charcoal Oversized Hoodie',
    nameAr: 'هودي أوفرسايز فحمي رمادي',
    category: 'Hoodies',
    sizeGuideKey: 'hoodie',
    price: 950,
    shortNote: 'Front & Back Print · Heavy Fleece',
    shortNoteAr: 'طباعة وش وظهر · ميلتون تقيل',
    description:
      'Heavyweight charcoal pullover hoodie featuring "ENERGY MATCHES INTENTION / STAY FOCUSED, LET GO" printed on the chest and "OVERCOME YOUR GREATEST FEARS" boldly across the back.',
    descriptionAr:
      'هودي أوفرسايز ميلتون تقيل باللون الرمادي الفحمي، طباعة أمامية "ENERGY MATCHES INTENTION" وطباعة خلفية كبيرة "OVERCOME YOUR GREATEST FEARS".',
    fabric: '100% Heavyweight Brushed Cotton Fleece (450gsm)',
    fabricAr: 'قطن ميلتون مبطن تقيل 450 جم',
    fit: 'Oversized drop-shoulder boxy silhouette',
    fitAr: 'قصة أوفرسايز واسعة بأكتاف ساقطة',
    care: 'Wash cold inside out to keep print sharp',
    careAr: 'غسيل بارد مقلوب على الظهر للحفاظ على الطباعة',
    image: ASSETS.hoodieCharcoalFront,
    frontImage: ASSETS.hoodieCharcoalFront,
    backImage: ASSETS.hoodieCharcoalBack,
    gallery: [ASSETS.hoodieCharcoalFront, ASSETS.hoodieCharcoalBack],
    colors: [{ name: 'Charcoal Grey', nameAr: 'رمادي فحمي', hex: '#4B4E54' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Front + Back',
    tagAr: 'وش وظهر',
  },
  {
    id: 'hoodie-green',
    sku: 'FG-HD-02',
    name: 'Forest Green Oversized Hoodie',
    nameAr: 'هودي أوفرسايز أخضر غامق',
    category: 'Hoodies',
    sizeGuideKey: 'hoodie',
    price: 950,
    shortNote: 'Front & Back Print · Heavy Fleece',
    shortNoteAr: 'طباعة وش وظهر · ميلتون تقيل',
    description:
      'Deep emerald-forest oversized hoodie with clean white "ENERGY MATCHES INTENTION" front typography and "OVERCOME YOUR GREATEST FEARS" printed across the back.',
    descriptionAr:
      'هودي أوفرسايز بلون أخضر غامق مميز وطباعة بيضاء واضحة على الوش والظهر بخامة ميلتون مبطنة دافية.',
    fabric: '100% Heavyweight Brushed Cotton Fleece (450gsm)',
    fabricAr: 'قطن ميلتون مبطن تقيل 450 جم',
    fit: 'Oversized drop-shoulder boxy silhouette',
    fitAr: 'قصة أوفرسايز واسعة بأكتاف ساقطة',
    care: 'Wash cold inside out with dark colors',
    careAr: 'غسيل بارد مقلوب مع الألوان الغامقة',
    image: ASSETS.hoodieGreenFront,
    frontImage: ASSETS.hoodieGreenFront,
    backImage: ASSETS.hoodieGreenBack,
    gallery: [ASSETS.hoodieGreenFront, ASSETS.hoodieGreenBack],
    colors: [{ name: 'Forest Green', nameAr: 'أخضر زيتي غامق', hex: '#184A42' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Front + Back',
    tagAr: 'وش وظهر',
  },
  {
    id: 'hoodie-black',
    sku: 'FG-HD-03',
    name: 'Jet Black Oversized Hoodie',
    nameAr: 'هودي أوفرسايز أسود',
    category: 'Hoodies',
    sizeGuideKey: 'hoodie',
    price: 950,
    shortNote: 'Front & Back Print · Clean Hood',
    shortNoteAr: 'طباعة وش وظهر · كابيشو بدون رباط',
    description:
      'Signature matte jet-black oversized pullover with crisp "ENERGY MATCHES INTENTION / STAY FOCUSED, LET GO" chest graphic and bold "OVERCOME YOUR GREATEST FEARS" back print.',
    descriptionAr:
      'هودي أسود مطفي أوفرسايز بتصميم نضيف بدون رباط، طباعة وش وظهر دقيقة جداً وجودة تقيلة.',
    fabric: '100% Heavyweight Brushed Cotton Fleece (450gsm)',
    fabricAr: 'قطن ميلتون مبطن تقيل 450 جم',
    fit: 'Oversized drop-shoulder boxy silhouette',
    fitAr: 'قصة أوفرسايز واسعة بأكتاف ساقطة',
    care: 'Wash cold inside out to preserve print crispness',
    careAr: 'غسيل بارد مقلوب للحفاظ على السواد والطباعة',
    image: ASSETS.hoodieBlackFront,
    frontImage: ASSETS.hoodieBlackFront,
    backImage: ASSETS.hoodieBlackBack,
    gallery: [ASSETS.hoodieBlackFront, ASSETS.hoodieBlackBack],
    colors: [{ name: 'Jet Black', nameAr: 'أسود مطفي', hex: '#121315' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Best Seller',
    tagAr: 'الأكثر طلباً',
  },

  // ---- 2. BAGGY DENIM JEANS (4 Standalone Colors, Front + Back each) ----
  {
    id: 'baggy-jeans-black',
    sku: 'FG-JN-01',
    name: 'Black Wash Baggy Jeans',
    nameAr: 'بنطلون جينز باجي أسود',
    category: 'Jeans',
    sizeGuideKey: 'pants',
    price: 1150,
    shortNote: 'Wide Stacked Leg · Heavy Denim',
    shortNoteAr: 'قصة باجي واسعة · جينز تقيل',
    description:
      'Washed charcoal-black wide-leg baggy jeans cut to stack effortlessly over sneakers with clean 5-pocket construction.',
    descriptionAr:
      'بنطلون جينز باجي أسود مغسول برجل واسعة مريحة جداً في اللبس، بخامة دينيم تقيلة وتفصيل ٥ جيوب.',
    fabric: '100% Heavyweight Cotton Denim (13.5oz)',
    fabricAr: 'قطن دينيم تقيل 13.5oz',
    fit: 'Relaxed baggy wide-leg fit (Front Rise roomy)',
    fitAr: 'قصة باجي مريحة جداً عند الحجر والرجل',
    care: 'Machine wash cold inside out with darks',
    careAr: 'غسيل بارد مقلوب مع الغوامق',
    image: ASSETS.baggyBlackFront,
    frontImage: ASSETS.baggyBlackFront,
    backImage: ASSETS.baggyBlackBack,
    gallery: [ASSETS.baggyBlackFront, ASSETS.baggyBlackBack],
    colors: [{ name: 'Washed Black', nameAr: 'أسود مغسول', hex: '#232428' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Front + Back',
    tagAr: 'وش وظهر',
  },
  {
    id: 'baggy-jeans-dark-blue',
    sku: 'FG-JN-02',
    name: 'Dark Indigo Vintage Baggy Jeans',
    nameAr: 'بنطلون جينز باجي أزرق غامق',
    category: 'Jeans',
    sizeGuideKey: 'pants',
    price: 1150,
    shortNote: 'Vintage Wash · Wide Baggy Cut',
    shortNoteAr: 'غسلة فينتدج · قصة باجي',
    description:
      'Deep indigo vintage-faded baggy denim with authentic thigh whiskering and durable contrast stitching.',
    descriptionAr:
      'جينز باجي أزرق غامق بغسلة فينتدج كلاسيك وخياطة متينة، بيليق مع الهوديز والسنيكرز بسهولة.',
    fabric: '100% Heavyweight Cotton Denim (13.5oz)',
    fabricAr: 'قطن دينيم تقيل 13.5oz',
    fit: 'Relaxed baggy wide-leg fit',
    fitAr: 'قصة باجي مريحة وواسعة',
    care: 'Machine wash cold inside out',
    careAr: 'غسيل بارد مقلوب',
    image: ASSETS.baggyDarkBlueFront,
    frontImage: ASSETS.baggyDarkBlueFront,
    backImage: ASSETS.baggyDarkBlueBack,
    gallery: [ASSETS.baggyDarkBlueFront, ASSETS.baggyDarkBlueBack],
    colors: [{ name: 'Dark Vintage Blue', nameAr: 'أزرق غامق فينتدج', hex: '#243A57' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Front + Back',
    tagAr: 'وش وظهر',
  },
  {
    id: 'baggy-jeans-light-blue',
    sku: 'FG-JN-03',
    name: 'Sky Blue Washed Baggy Jeans',
    nameAr: 'بنطلون جينز باجي أزرق ثلجي',
    category: 'Jeans',
    sizeGuideKey: 'pants',
    price: 1150,
    shortNote: 'Ice Blue Wash · Loose Stacked Fit',
    shortNoteAr: 'لون ثلجي فاتح · باجي مريح',
    description:
      'Classic light sky-blue wide-leg baggy jeans stone-washed for a soft, crisp everyday drape.',
    descriptionAr:
      'جينز باجي أزرق ثلجي فاتح بخامة ناعمة وثابتة، من أكتر الألوان طلباً مع الهودي الأسود والأخضر.',
    fabric: '100% Heavyweight Cotton Denim (13oz)',
    fabricAr: 'قطن دينيم تقيل 13oz',
    fit: 'Relaxed baggy wide-leg fit',
    fitAr: 'قصة باجي واسعة مريحة',
    care: 'Machine wash cold with light colors',
    careAr: 'غسيل بارد مع الألوان الفاتحة',
    image: ASSETS.baggyLightBlueFront,
    frontImage: ASSETS.baggyLightBlueFront,
    backImage: ASSETS.baggyLightBlueBack,
    gallery: [ASSETS.baggyLightBlueFront, ASSETS.baggyLightBlueBack],
    colors: [{ name: 'Light Sky Blue', nameAr: 'أزرق ثلجي', hex: '#7FA5C9' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Trending',
    tagAr: 'ترند',
  },
  {
    id: 'baggy-jeans-grey',
    sku: 'FG-JN-04',
    name: 'Stone Grey Baggy Jeans',
    nameAr: 'بنطلون جينز باجي رمادي',
    category: 'Jeans',
    sizeGuideKey: 'pants',
    price: 1150,
    shortNote: 'Washed Slate · Wide Silhouette',
    shortNoteAr: 'رمادي مغسول · واسع مريح',
    description:
      'Clean washed stone-grey baggy jeans with balanced weight, relaxed hip room, and wide straight hems.',
    descriptionAr:
      'بنطلون جينز باجي باللون الرمادي المغسول، قصة عصرية واسعة بتثبت شكلها فوق الكوتشي.',
    fabric: '100% Heavyweight Cotton Denim (13.5oz)',
    fabricAr: 'قطن دينيم تقيل 13.5oz',
    fit: 'Relaxed baggy wide-leg fit',
    fitAr: 'قصة باجي واسعة ومريحة',
    care: 'Machine wash cold inside out',
    careAr: 'غسيل بارد مقلوب',
    image: ASSETS.baggyGreyFront,
    frontImage: ASSETS.baggyGreyFront,
    backImage: ASSETS.baggyGreyBack,
    gallery: [ASSETS.baggyGreyFront, ASSETS.baggyGreyBack],
    colors: [{ name: 'Stone Grey', nameAr: 'رمادي مغسول', hex: '#8A8D91' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Front + Back',
    tagAr: 'وش وظهر',
  },

  // ---- 3. WIDE-LEG SWEATPANTS (2 Standalone Colors, Front + Back each) ----
  {
    id: 'sweatpants-black',
    sku: 'FG-SP-01',
    name: 'Black Wide-Leg Sweatpants',
    nameAr: 'سويت بانتس واسع أسود',
    category: 'Sweatpants',
    sizeGuideKey: 'pants',
    price: 750,
    shortNote: 'Heavy Fleece · Open Hem · Pintuck Seam',
    shortNoteAr: 'ميلتون تقيل · رجل مفتوحة · كسرة أمامية',
    description:
      'Relaxed jet-black wide-leg sweatpants with crisp center seam lines, metal-tipped drawstrings, and open hems.',
    descriptionAr:
      'سويت بانتس أسود تقيل برجل واسعة مفتوحة من تحت ورباط بأطراف معدنية وخياطة أمامية أنيقة.',
    fabric: '100% Heavyweight Cotton Fleece (420gsm)',
    fabricAr: 'قطن ميلتون تقيل 420 جم',
    fit: 'Baggy wide open-hem fit',
    fitAr: 'واسع مريح برجل مفتوحة',
    care: 'Machine wash cold, dry flat',
    careAr: 'غسيل بارد وتنشيف مفرود',
    image: ASSETS.sweatpantsBlackFront,
    frontImage: ASSETS.sweatpantsBlackFront,
    backImage: ASSETS.sweatpantsBlackBack,
    gallery: [ASSETS.sweatpantsBlackFront, ASSETS.sweatpantsBlackBack],
    colors: [{ name: 'Jet Black', nameAr: 'أسود', hex: '#141517' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Front + Back',
    tagAr: 'وش وظهر',
  },
  {
    id: 'sweatpants-grey',
    sku: 'FG-SP-02',
    name: 'Heather Grey Wide Sweatpants',
    nameAr: 'سويت بانتس واسع رمادي فاتح',
    category: 'Sweatpants',
    sizeGuideKey: 'pants',
    price: 750,
    shortNote: 'Melange Fleece · Drawstring Waist',
    shortNoteAr: 'ميلتون رمادي · وسط استيك ورباط',
    description:
      'Thick heather light-grey open-hem sweatpants designed for effortless streetwear layering and all-day comfort.',
    descriptionAr:
      'سويت بانتس رمادي فاتح هيذر بخامة تقيلة ومريحة جداً للخروج اليومي واللبس مع الهودي.',
    fabric: '100% Heavyweight Cotton Fleece (420gsm)',
    fabricAr: 'قطن ميلتون تقيل 420 جم',
    fit: 'Baggy wide open-hem fit',
    fitAr: 'واسع مريح برجل مفتوحة',
    care: 'Machine wash cold, line dry',
    careAr: 'غسيل بارد وتنشيف في الظل',
    image: ASSETS.sweatpantsGreyFront,
    frontImage: ASSETS.sweatpantsGreyFront,
    backImage: ASSETS.sweatpantsGreyBack,
    gallery: [ASSETS.sweatpantsGreyFront, ASSETS.sweatpantsGreyBack],
    colors: [{ name: 'Heather Grey', nameAr: 'رمادي هيذر', hex: '#A8ACB0' }],
    sizes: ['M', 'L', 'XL', '2XL'],
    tag: 'Front + Back',
    tagAr: 'وش وظهر',
  },
];

export const FREE_SHIPPING_THRESHOLD = 2000;
export const FLAT_SHIPPING_FEE = 60;

export const INFO_CONTENT: Record<
  'shipping' | 'sizing' | 'privacy',
  {
    title: string;
    titleAr: string;
    subtitle: string;
    subtitleAr: string;
    sections: Array<{ heading: string; headingAr: string; body: string; bodyAr: string }>;
  }
> = {
  shipping: {
    title: 'Shipping & Returns',
    titleAr: 'الشحن والاستبدال',
    subtitle: 'Fast dispatch and hassle-free 30-day size swaps.',
    subtitleAr: 'شحن سريع واستبدال مجاني للمقاس خلال ٣٠ يوم.',
    sections: [
      {
        heading: 'Dispatch & Delivery',
        headingAr: 'موعد التوصيل',
        body: 'In-stock FG Denim Wear orders ship within 1 business day. Standard shipping is 60 EGP, or free on orders over 2,000 EGP. Cash on Delivery is available. Order help on WhatsApp: 01154344176.',
        bodyAr: 'يتم شحن الطلبات خلال يوم عمل واحد. سعر الشحن 60 ج.م أو مجاني للطلبات فوق 2,000 ج.م مع إتاحة الدفع عند الاستلام. للتواصل والطلبات على واتساب: 01154344176.',
      },
      {
        heading: '30-Day Free Exchanges',
        headingAr: 'استبدال المقاس',
        body: 'Unworn garments with original tags may be exchanged for another size within 30 days of delivery.',
        bodyAr: 'ممكن تبديل المقاس مجاناً خلال ٣٠ يوم بشرط وجود التيكيت وحالة القطعة الأصلية.',
      },
    ],
  },
  sizing: {
    title: 'Exact Size Guide (M – 2XL)',
    titleAr: 'جدول المقاسات بالوزن والطول (M – 2XL)',
    subtitle: 'Synced directly to FG Denim Wear hoodie & baggy pants sizing.',
    subtitleAr: 'مطابق تماماً لمقاسات الهوديز والبناطيل الباجي والسويت بانتس.',
    sections: [
      {
        heading: 'Hoodies (M – 2XL)',
        headingAr: 'الهوديز (M – 2XL)',
        body: 'M: 55–65 kg (160–170 cm) · L: 65–75 kg (168–175 cm) · XL: 75–88 kg (174–183 cm) · 2XL: 88–105 kg (180–192 cm).',
        bodyAr: 'M: 55–65 كجم (160–170 سم) · L: 65–75 كجم (168–175 سم) · XL: 75–88 كجم (174–183 سم) · 2XL: 88–105 كجم (180–192 سم).',
      },
      {
        heading: 'Baggy Jeans & Sweatpants (M – 2XL)',
        headingAr: 'البناطيل الباجي والسويت بانتس (M – 2XL)',
        body: 'M (28–30): 55–65 kg (162–170 cm) · L (30–32): 65–75 kg (168–175 cm) · XL (32–34): 75–88 kg (174–183 cm) · 2XL (34–36): 88–105 kg (180–190 cm).',
        bodyAr: 'M (وسط 28–30): 55–65 كجم · L (وسط 30–32): 65–75 كجم · XL (وسط 32–34): 75–88 كجم · 2XL (وسط 34–36): 88–105 كجم.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    titleAr: 'سياسة الخصوصية',
    subtitle: 'Your delivery information stays private.',
    subtitleAr: 'بياناتك محفوظة وتستخدم فقط لتوصيل الطلب.',
    sections: [
      {
        heading: 'Order Handling',
        headingAr: 'حماية البيانات',
        body: 'Contact details are used exclusively to dispatch your parcel and send status updates. No payment card numbers are stored on this storefront.',
        bodyAr: 'تستخدم بيانات التواصل لتأكيد وشحن الطلب فقط، ولا نقوم بتخزين أي بيانات بطاقات بنكية هنا.',
      },
    ],
  },
};

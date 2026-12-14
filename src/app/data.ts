export type CategoryId =
  | "all"
  | "electronics"
  | "fashion"
  | "home"
  | "beauty"
  | "sports";

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, "all">;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewsCount: number;
  stock: number;
  badge?: string;
  shortDesc: string;
  description: string;
  images: string[];
  colors: string[];
  specs: { label: string; value: string }[];
}

export interface CategoryItem {
  id: CategoryId;
  label: string;
  description: string;
}

export interface WilayaShipping {
  code: string;
  name: string;
  homePrice: number;
  deskPrice: number;
  etaDays: string;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  phone: string;
  wilayaCode: string;
  wilayaName: string;
  deliveryType: "home" | "desk";
  address: string;
  itemsCount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  status: "قيد التأكيد" | "قيد التجهيز" | "في الطريق" | "تم التسليم";
  createdAt: string;
}

export const CATEGORIES: CategoryItem[] = [
  { id: "all", label: "الكل", description: "تصفح جميع منتجات المتجر" },
  {
    id: "electronics",
    label: "إلكترونيات",
    description: "سماعات، ساعات ذكية، وإكسسوارات تقنية",
  },
  {
    id: "fashion",
    label: "أزياء وموضة",
    description: "إطلالات يومية وعصرية بجودة عالية",
  },
  {
    id: "home",
    label: "المنزل والمعيشة",
    description: "أدوات تنظيم وإضاءة وديكور حديث",
  },
  {
    id: "beauty",
    label: "عناية وجمال",
    description: "منتجات عناية شخصية يومية مختارة",
  },
  {
    id: "sports",
    label: "رياضة ولياقة",
    description: "مستلزمات التمرين والنشاط اليومي",
  },
];

export const ALL_INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "سماعة لاسلكية بعزل ضوضاء ذكي",
    category: "electronics",
    price: 8900,
    oldPrice: 11500,
    rating: 4.9,
    reviewsCount: 142,
    stock: 18,
    badge: "الأكثر مبيعاً",
    shortDesc: "صوت نقي، بطارية تدوم حتى 35 ساعة، وراحة مثالية للاستخدام الطويل.",
    description:
      "سماعة رأس لاسلكية مصممة لتقديم تجربة استماع واضحة في المنزل والمكتب والسفر، مع وسائد مريحة واتصال سريع ومستقر.",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    ],
    colors: ["أسود مطفي", "فضي رمادي", "أزرق داكن"],
    specs: [
      { label: "عمر البطارية", value: "حتى 35 ساعة" },
      { label: "الاتصال", value: "Bluetooth 5.3" },
      { label: "الشحن", value: "USB-C سريع" },
    ],
  },
  {
    id: "prod-2",
    name: "ساعة ذكية رياضية بشاشة AMOLED",
    category: "electronics",
    price: 7400,
    oldPrice: 9200,
    rating: 4.8,
    reviewsCount: 96,
    stock: 24,
    badge: "عرض خاص",
    shortDesc: "متابعة النشاط اليومي والإشعارات مع شاشة واضحة ومقاومة للرذاذ.",
    description:
      "ساعة ذكية خفيفة الوزن تساعدك على تتبع الخطوات، التنبيهات، ومواعيدك اليومية بوضوح عالٍ تحت مختلف الإضاءات.",
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    ],
    colors: ["أسود", "برتقالي رياضي", "أبيض"],
    specs: [
      { label: "الشاشة", value: "AMOLED عالية الوضوح" },
      { label: "المقاومة", value: "مقاومة للرذاذ والعرق" },
      { label: "التوافق", value: "Android و iOS" },
    ],
  },
  {
    id: "prod-3",
    name: "حقيبة ظهر عملية مقاومة للماء",
    category: "fashion",
    price: 5600,
    rating: 4.7,
    reviewsCount: 68,
    stock: 15,
    shortDesc: "تصميم أنيق مع جيب مخصص للابتوب وتوزيع ذكي للجيوب الداخلية.",
    description:
      "حقيبة يومية مناسبة للعمل والدراسة والتنقل، مصنوعة من خامات متينة وخفيفة مع بطانة داخلية لحماية الأجهزة.",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
    ],
    colors: ["كحلي", "أسود", "زيتوني"],
    specs: [
      { label: "سعة اللابتوب", value: "حتى 15.6 بوصة" },
      { label: "الخامة", value: "قماش طارد للماء" },
      { label: "الوزن", value: "680 غرام" },
    ],
  },
];

export const WILAYAS: WilayaShipping[] = [
  { code: "16", name: "الجزائر العاصمة", homePrice: 400, deskPrice: 250, etaDays: "24 - 48 ساعة" },
  { code: "31", name: "وهران", homePrice: 500, deskPrice: 300, etaDays: "24 - 48 ساعة" },
  { code: "25", name: "قسنطينة", homePrice: 550, deskPrice: 350, etaDays: "48 ساعة" },
  { code: "19", name: "سطيف", homePrice: 550, deskPrice: 350, etaDays: "48 ساعة" },
  { code: "14", name: "تيارت", homePrice: 600, deskPrice: 350, etaDays: "48 - 72 ساعة" },
  { code: "30", name: "ورقلة", homePrice: 850, deskPrice: 500, etaDays: "3 - 4 أيام" },
  { code: "01", name: "أدرار", homePrice: 1100, deskPrice: 650, etaDays: "4 - 5 أيام" },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: "ORD-1042",
    customerName: "أمين بن علي",
    phone: "0550123456",
    wilayaCode: "16",
    wilayaName: "الجزائر العاصمة",
    deliveryType: "home",
    address: "باب الزوار، حي 5 جويلية",
    itemsCount: 2,
    subtotal: 16300,
    shippingCost: 400,
    total: 16700,
    status: "قيد التجهيز",
    createdAt: "2026-12-13 18:40",
  },
];

export function formatDZD(amount: number): string {
  return `${amount.toLocaleString("ar-DZ")} د.ج`;
}

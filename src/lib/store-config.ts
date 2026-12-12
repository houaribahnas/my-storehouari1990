export type StoreProductItem = {
  id: string;
  slug: string;
  handle: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  badge?: string;
  image: string;
  colors: string[];
  description: string;
};

export type DeliverySettings = {
  homeDeliveryFee: number;
  pickupDeliveryFee: number;
  freeShippingThreshold: number;
  deliveryNote: string;
  wilayaRates: Record<string, number>;
};

export type TrackingSettings = {
  facebookPixelId: string;
  facebookAccessToken: string;
  tiktokPixelId: string;
  tiktokAccessToken: string;
};

export const STORAGE_KEYS = {
  products: "ecommaps_custom_products_v1",
  delivery: "ecommaps_delivery_settings_v1",
  tracking: "ecommaps_tracking_settings_v1",
  orders: "ecommaps_customer_orders_v1",
} as const;

export const STARTER_DEMO_PRODUCTS: StoreProductItem[] = [
  {
    id: "demo-sneakers-pro",
    slug: "sneakers-air-runner-pro",
    handle: "sneakers-air-runner-pro",
    name: "حذاء الجري الرياضي إير برو",
    price: 7800,
    compareAtPrice: 9900,
    category: "أحذية",
    badge: "الأكثر مبيعاً",
    colors: ["#111827", "#2563EB", "#E11D48", "#F59E0B"],
    description:
      "تصميم خفيف ومريح للارتداء اليومي والتمارين الرياضية مع نعل ممتص للصدمات وتهوية ممتازة.",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "demo-smart-watch-x",
    slug: "smart-watch-chronos-x",
    handle: "smart-watch-chronos-x",
    name: "ساعة ذكية كرونوس X",
    price: 6400,
    compareAtPrice: 8200,
    category: "إلكترونيات",
    badge: "خصم 22%",
    colors: ["#0F172A", "#D97706", "#4F46E5", "#10B981"],
    description:
      "شاشة عالية الوضوح، تتبع النشاط اليومي والإشعارات، مع سوار مريح ومقاومة للرذاذ اليومي.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "demo-studio-headphones",
    slug: "wireless-studio-headphones",
    handle: "wireless-studio-headphones",
    name: "سماعات لاسلكية استوديو ماكس",
    price: 5900,
    compareAtPrice: 7400,
    category: "إكسسوارات",
    badge: "جديد",
    colors: ["#1E293B", "#EC4899", "#0EA5E9", "#64748B"],
    description:
      "صوت نقي وعزل مريح للضوضاء المحيطة مع بطارية تدوم طويلاً ووسائد أذن ناعمة للاستخدام الطويل.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
];

export const DEFAULT_DELIVERY_SETTINGS: DeliverySettings = {
  homeDeliveryFee: 800,
  pickupDeliveryFee: 450,
  freeShippingThreshold: 15000,
  deliveryNote: "التوصيل متاح إلى باب المنزل أو نقطة الاستلام مع الدفع نقداً عند الاستلام.",
  wilayaRates: {
    "16 - الجزائر": 500,
    "31 - وهران": 700,
    "25 - قسنطينة": 750,
    "14 - تيارت": 800,
    "19 - سطيف": 750,
    "09 - البليدة": 550,
  },
};

export const DEFAULT_TRACKING_SETTINGS: TrackingSettings = {
  facebookPixelId: "",
  facebookAccessToken: "",
  tiktokPixelId: "",
  tiktokAccessToken: "",
};

export function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getDeliverySettings(): DeliverySettings {
  if (typeof window === "undefined") return DEFAULT_DELIVERY_SETTINGS;
  try {
    const parsed = safeJsonParse<Partial<DeliverySettings>>(
      window.localStorage.getItem(STORAGE_KEYS.delivery),
      {}
    );
    return {
      homeDeliveryFee:
        typeof parsed.homeDeliveryFee === "number" && parsed.homeDeliveryFee >= 0
          ? parsed.homeDeliveryFee
          : DEFAULT_DELIVERY_SETTINGS.homeDeliveryFee,
      pickupDeliveryFee:
        typeof parsed.pickupDeliveryFee === "number" && parsed.pickupDeliveryFee >= 0
          ? parsed.pickupDeliveryFee
          : DEFAULT_DELIVERY_SETTINGS.pickupDeliveryFee,
      freeShippingThreshold:
        typeof parsed.freeShippingThreshold === "number" && parsed.freeShippingThreshold >= 0
          ? parsed.freeShippingThreshold
          : DEFAULT_DELIVERY_SETTINGS.freeShippingThreshold,
      deliveryNote:
        typeof parsed.deliveryNote === "string" && parsed.deliveryNote.trim()
          ? parsed.deliveryNote
          : DEFAULT_DELIVERY_SETTINGS.deliveryNote,
      wilayaRates:
        parsed.wilayaRates && typeof parsed.wilayaRates === "object"
          ? parsed.wilayaRates
          : DEFAULT_DELIVERY_SETTINGS.wilayaRates,
    };
  } catch {
    return DEFAULT_DELIVERY_SETTINGS;
  }
}

export function saveDeliverySettings(settings: DeliverySettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.delivery, JSON.stringify(settings));
  } catch {
    // تجاهل أخطاء التخزين
  }
}

export function getTrackingSettings(): TrackingSettings {
  if (typeof window === "undefined") return DEFAULT_TRACKING_SETTINGS;
  try {
    const parsed = safeJsonParse<Partial<TrackingSettings>>(
      window.localStorage.getItem(STORAGE_KEYS.tracking),
      {}
    );
    return {
      facebookPixelId: String(parsed.facebookPixelId ?? "").trim(),
      facebookAccessToken: String(parsed.facebookAccessToken ?? "").trim(),
      tiktokPixelId: String(parsed.tiktokPixelId ?? "").trim(),
      tiktokAccessToken: String(parsed.tiktokAccessToken ?? "").trim(),
    };
  } catch {
    return DEFAULT_TRACKING_SETTINGS;
  }
}

export function saveTrackingSettings(settings: TrackingSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.tracking,
      JSON.stringify({
        facebookPixelId: settings.facebookPixelId.trim(),
        facebookAccessToken: settings.facebookAccessToken.trim(),
        tiktokPixelId: settings.tiktokPixelId.trim(),
        tiktokAccessToken: settings.tiktokAccessToken.trim(),
      })
    );
  } catch {
    // تجاهل أخطاء التخزين
  }
}

export function getCustomProducts(): StoreProductItem[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = safeJsonParse<unknown>(
      window.localStorage.getItem(STORAGE_KEYS.products),
      []
    );
    return Array.isArray(parsed) ? (parsed as StoreProductItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomProducts(items: StoreProductItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(items));
  } catch {
    // تجاهل أخطاء التخزين
  }
}

export function trackAdEvent(
  eventName: "ViewContent" | "InitiateCheckout" | "Purchase",
  payload: { contentId: string; contentName: string; value: number; currency?: string }
): void {
  if (typeof window === "undefined") return;
  try {
    const tracking = getTrackingSettings();
    const win = window as unknown as {
      fbq?: (...args: unknown[]) => void;
      ttq?: {
        track?: (event: string, data?: Record<string, unknown>) => void;
      };
    };

    if (tracking.facebookPixelId && typeof win.fbq === "function") {
      win.fbq("track", eventName, {
        content_ids: [payload.contentId],
        content_name: payload.contentName,
        value: payload.value,
        currency: payload.currency || "DZD",
      });
    }

    if (tracking.tiktokPixelId && win.ttq && typeof win.ttq.track === "function") {
      const ttEvent =
        eventName === "ViewContent"
          ? "ViewContent"
          : eventName === "InitiateCheckout"
            ? "InitiateCheckout"
            : "CompletePayment";
      win.ttq.track(ttEvent, {
        content_id: payload.contentId,
        content_name: payload.contentName,
        value: payload.value,
        currency: payload.currency || "DZD",
      });
    }
  } catch {
    // تجاهل أخطاء التتبع
  }
}

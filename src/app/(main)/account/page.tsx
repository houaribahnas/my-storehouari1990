"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type ProductItem = {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  badge: string;
  image: string;
  colors: string[];
  description: string;
};

type BrandConfig = {
  storeName: string;
  logoUrl: string;
  tagline: string;
};

type DeliveryConfig = {
  homeFee: number;
  pickupFee: number;
  wilayaRates: Record<string, number>;
};

type TrackingConfig = {
  fbPixel: string;
  fbToken: string;
  ttPixel: string;
  ttToken: string;
};

type OrderItem = {
  id: string;
  createdAt: string;
  productName: string;
  color: string;
  quantity: number;
  deliveryType: "home" | "pickup";
  wilaya: string;
  total: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
};

const KEYS = {
  brand: "single_page_store_brand_v1",
  products: "single_page_store_products_v1",
  delivery: "single_page_store_delivery_v1",
  tracking: "single_page_store_tracking_v1",
  orders: "single_page_store_orders_v1",
} as const;

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: "prod-1",
    name: "حذاء الجري الرياضي إير برو",
    price: 7800,
    compareAtPrice: 9900,
    category: "أحذية",
    badge: "الأكثر مبيعاً",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    colors: ["#111827", "#2563EB", "#E11D48"],
    description: "حذاء مريح وخفيف للاستخدام اليومي والرياضة مع نعل مرن وتهوية ممتازة.",
  },
  {
    id: "prod-2",
    name: "ساعة ذكية كرونوس X",
    price: 6400,
    compareAtPrice: 8200,
    category: "إلكترونيات",
    badge: "خصم",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    colors: ["#0F172A", "#D97706", "#10B981"],
    description: "شاشة واضحة وتصميم عملي يناسب الإطلالة اليومية والعمل.",
  },
  {
    id: "prod-3",
    name: "سماعات لاسلكية استوديو ماكس",
    price: 5900,
    compareAtPrice: 7400,
    category: "إكسسوارات",
    badge: "جديد",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    colors: ["#1E293B", "#EC4899", "#0EA5E9"],
    description: "صوت نقي ووسائد مريحة للاستماع الطويل دون إجهاد.",
  },
];

const INITIAL_BRAND: BrandConfig = {
  storeName: "متجري",
  logoUrl: "",
  tagline: "منتجات مختارة مع التوصيل والدفع عند الاستلام.",
};

const INITIAL_DELIVERY: DeliveryConfig = {
  homeFee: 800,
  pickupFee: 450,
  wilayaRates: {
    "16 - الجزائر": 500,
    "31 - وهران": 700,
    "25 - قسنطينة": 750,
    "14 - تيارت": 800,
  },
};

const INITIAL_TRACKING: TrackingConfig = {
  fbPixel: "",
  fbToken: "",
  ttPixel: "",
  ttToken: "",
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // تجاهل
  }
}

export default function SinglePageStore() {
  const [brand, setBrand] = useState<BrandConfig>(INITIAL_BRAND);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [delivery, setDelivery] = useState<DeliveryConfig>(INITIAL_DELIVERY);
  const [tracking, setTracking] = useState<TrackingConfig>(INITIAL_TRACKING);
  const [orders, setOrders] = useState<OrderItem[]>([]);

  const [viewMode, setViewMode] = useState<"store" | "admin">("store");
  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");
  const [searchText, setSearchText] = useState<string>("");
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});

  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [qty, setQty] = useState<number>(1);
  const [deliveryType, setDeliveryType] = useState<"home" | "pickup">("home");
  const [wilaya, setWilaya] = useState<string>("16 - الجزائر");
  const [custName, setCustName] = useState<string>("");
  const [custPhone, setCustPhone] = useState<string>("");
  const [custAddress, setCustAddress] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // حقول إضافة منتج سريع
  const [pName, setPName] = useState<string>("");
  const [pPrice, setPPrice] = useState<string>("");
  const [pCompare, setPCompare] = useState<string>("");
  const [pCat, setPCat] = useState<string>("إلكترونيات");
  const [pImage, setPImage] = useState<string>("");
  const [pDesc, setPDesc] = useState<string>("");

  // حقول ولاية جديدة
  const [wName, setWName] = useState<string>("");
  const [wFee, setWFee] = useState<string>("");

  const [notice, setNotice] = useState<string>("");

  useEffect(() => {
    setBrand(readStorage(KEYS.brand, INITIAL_BRAND));
    const savedProducts = readStorage<ProductItem[]>(KEYS.products, INITIAL_PRODUCTS);
    setProducts(Array.isArray(savedProducts) && savedProducts.length > 0 ? savedProducts : INITIAL_PRODUCTS);
    setDelivery(readStorage(KEYS.delivery, INITIAL_DELIVERY));
    setTracking(readStorage(KEYS.tracking, INITIAL_TRACKING));
    const savedOrders = readStorage<OrderItem[]>(KEYS.orders, []);
    setOrders(Array.isArray(savedOrders) ? savedOrders : []);
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(["الكل"]);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return products.filter((p) => {
      const okCat = selectedCategory === "الكل" || p.category === selectedCategory;
      if (!okCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, searchText]);

  const activeProduct = useMemo(
    () => products.find((p) => p.id === activeProductId) ?? null,
    [products, activeProductId]
  );

  const shippingCost = useMemo(() => {
    if (!activeProduct) return 0;
    if (deliveryType === "pickup") return delivery.pickupFee;
    return typeof delivery.wilayaRates[wilaya] === "number"
      ? delivery.wilayaRates[wilaya]
      : delivery.homeFee;
  }, [activeProduct, deliveryType, delivery, wilaya]);

  const grandTotal = (activeProduct ? activeProduct.price * qty : 0) + shippingCost;

  function handleSaveBrand(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: BrandConfig = {
      storeName: brand.storeName.trim() || "متجري",
      logoUrl: brand.logoUrl.trim(),
      tagline: brand.tagline.trim() || INITIAL_BRAND.tagline,
    };
    setBrand(next);
    writeStorage(KEYS.brand, next);
    setNotice("تم حفظ اسم المتجر واللوغو.");
  }

  function handleAddProduct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const priceVal = Number(pPrice);
    if (!pName.trim() || !Number.isFinite(priceVal) || priceVal <= 0) {
      setNotice("أدخل اسم المنتج وسعراً صحيحاً أكبر من 0.");
      return;
    }

    const compareVal = pCompare.trim() ? Number(pCompare) : undefined;
    const item: ProductItem = {
      id: `p-${Date.now()}`,
      name: pName.trim(),
      price: priceVal,
      compareAtPrice:
        compareVal !== undefined && Number.isFinite(compareVal) && compareVal > priceVal
          ? compareVal
          : undefined,
      category: pCat.trim() || "عام",
      badge: "جديد",
      image: pImage.trim(),
      colors: ["#111827", "#2563EB", "#E11D48"],
      description: pDesc.trim() || "منتج متوفر للطلب المباشر والدفع عند الاستلام.",
    };

    const nextList = [item, ...products];
    setProducts(nextList);
    writeStorage(KEYS.products, nextList);
    setSelectedCategory("الكل");
    setPName("");
    setPPrice("");
    setPCompare("");
    setPImage("");
    setPDesc("");
    setNotice(`تمت إضافة "${item.name}" وظهر مباشرة في الصفحة.`);
  }

  function handleDeleteProduct(id: string) {
    const nextList = products.filter((p) => p.id !== id);
    setProducts(nextList);
    writeStorage(KEYS.products, nextList);
    if (activeProductId === id) setActiveProductId(null);
    setNotice("تم حذف المنتج.");
  }

  function handleAddWilaya() {
    const cleanName = wName.trim();
    const cleanFee = Number(wFee);
    if (!cleanName || !Number.isFinite(cleanFee) || cleanFee < 0) {
      setNotice("أدخل اسم الولاية وسعر التوصيل.");
      return;
    }
    const nextDelivery: DeliveryConfig = {
      ...delivery,
      wilayaRates: { ...delivery.wilayaRates, [cleanName]: cleanFee },
    };
    setDelivery(nextDelivery);
    writeStorage(KEYS.delivery, nextDelivery);
    setWName("");
    setWFee("");
    setNotice(`تمت إضافة ولاية "${cleanName}".`);
  }

  function handleSaveDelivery(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    writeStorage(KEYS.delivery, delivery);
    setNotice("تم حفظ إعدادات التوصيل.");
  }

  function handleSaveTracking(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    writeStorage(KEYS.tracking, tracking);
    setNotice("تم حفظ بيكسلات وتوكنات فيسبوك وتيك توك.");
  }

  function handleCreateOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeProduct) return;
    if (!custName.trim() || !custPhone.trim()) {
      setNotice("أدخل الاسم الكامل ورقم الهاتف لتأكيد الطلب.");
      return;
    }

    const newOrder: OrderItem = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleString("ar-DZ"),
      productName: activeProduct.name,
      color: selectedColors[activeProduct.id] || activeProduct.colors[0] || "#111827",
      quantity: qty,
      deliveryType,
      wilaya,
      total: grandTotal,
      customerName: custName.trim(),
      customerPhone: custPhone.trim(),
      customerAddress: custAddress.trim(),
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    writeStorage(KEYS.orders, nextOrders);

    setCustName("");
    setCustPhone("");
    setCustAddress("");
    setQty(1);
    setNotice(`تم تسجيل طلبك رقم ${newOrder.id} بنجاح — المجموع: ${grandTotal.toLocaleString("ar-DZ")} د.ج.`);
  }

  async function handleCopyShareLink() {
    if (!activeProduct) return;
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}?product=${encodeURIComponent(activeProduct.id)}`
        : `?product=${encodeURIComponent(activeProduct.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {brand.logoUrl ? (
              <img
                src={brand.logoUrl}
                alt={brand.storeName}
                className="h-10 w-10 rounded-xl object-contain border border-slate-200 bg-white p-1"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#673DE6] font-black text-white">
                {brand.storeName.slice(0, 1)}
              </span>
            )}
            <div>
              <p className="font-black text-base sm:text-lg text-slate-900">{brand.storeName}</p>
              <p className="text-[11px] text-slate-500">{brand.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setViewMode("store");
                setActiveProductId(null);
              }}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-black transition ${
                viewMode === "store"
                  ? "bg-[#673DE6] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              المتجر ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("admin")}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-black transition ${
                viewMode === "admin"
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              الإدارة ({orders.length})
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 space-y-6">
        {notice && (
          <div className="flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs sm:text-sm font-bold text-indigo-950">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice("")} className="text-xs underline">
              إغلاق
            </button>
          </div>
        )}

        {viewMode === "store" && activeProduct && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <button
                type="button"
                onClick={() => setActiveProductId(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-black text-slate-800 hover:bg-slate-200"
              >
                ← العودة إلى المنتجات
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="rounded-xl bg-[#673DE6] px-4 py-2 text-xs font-black text-white hover:bg-[#552EC7]"
              >
                {copiedLink ? "تم نسخ الرابط ✓" : "نسخ رابط المنتج"}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-slate-100">
                  {activeProduct.image ? (
                    <img
                      src={activeProduct.image}
                      alt={activeProduct.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
                      صورة المنتج
                    </div>
                  )}
                </div>
                <h1 className="text-2xl font-black">{activeProduct.name}</h1>
                <p className="text-sm text-slate-600 leading-relaxed">{activeProduct.description}</p>
              </div>

              <form onSubmit={handleCreateOrder} className="lg:col-span-6 space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <h2 className="text-lg font-black">طلب المنتج — الدفع عند الاستلام</h2>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">اللون:</span>
                  <div className="flex items-center gap-2">
                    {activeProduct.colors.map((c) => {
                      const chosen = (selectedColors[activeProduct.id] || activeProduct.colors[0]) === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setSelectedColors((prev) => ({ ...prev, [activeProduct.id]: c }))}
                          style={{ backgroundColor: c }}
                          className={`h-6 w-6 rounded-full border ${
                            chosen ? "ring-2 ring-[#673DE6] ring-offset-2 border-white" : "border-black/20"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">الكمية</label>
                    <input
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">التوصيل</label>
                    <select
                      value={deliveryType}
                      onChange={(e) => setDeliveryType(e.target.value as "home" | "pickup")}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="home">للمنزل</option>
                      <option value="pickup">للمكتب</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">الولاية</label>
                    <select
                      value={wilaya}
                      onChange={(e) => setWilaya(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      {Object.keys(delivery.wilayaRates).map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="الاسم الكامل *"
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="رقم الهاتف *"
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>

                <input
                  type="text"
                  value={custAddress}
                  onChange={(e) => setCustAddress(e.target.value)}
                  placeholder="العنوان / البلدية"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                />

                <div className="rounded-xl bg-white p-3.5 border border-slate-200 space-y-1 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span>سعر المنتجات:</span>
                    <span className="font-bold">{(activeProduct.price * qty).toLocaleString("ar-DZ")} د.ج</span>
                  </div>
                  <div className="flex justify-between">
                    <span>التوصيل:</span>
                    <span className="font-bold">{shippingCost.toLocaleString("ar-DZ")} د.ج</span>
                  </div>
                  <div className="flex justify-between border-t pt-1.5 font-black text-base">
                    <span>المجموع:</span>
                    <span>{grandTotal.toLocaleString("ar-DZ")} د.ج</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#673DE6] py-3 text-sm font-black text-white hover:bg-[#552EC7]"
                >
                  تأكيد الطلب الآن
                </button>
              </form>
            </div>
          </div>
        )}

        {viewMode === "store" && !activeProduct && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-[#1D1E2C] to-[#46279C] p-7 md:p-10 text-white space-y-4">
              <h1 className="text-2xl sm:text-4xl font-black">{brand.storeName}</h1>
              <p className="text-sm text-slate-200 max-w-2xl">{brand.tagline}</p>
            </section>

            <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                      selectedCategory === cat
                        ? "bg-[#673DE6] text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="ابحث عن منتج..."
                className="h-10 w-full sm:w-60 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((p) => {
                const activeColor = selectedColors[p.id] || p.colors[0];
                return (
                  <article
                    key={p.id}
                    className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xs"
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full bg-slate-100">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                            بدون صورة
                          </div>
                        )}
                        <span className="absolute top-3 right-3 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold text-white">
                          {p.badge}
                        </span>
                      </div>
                      <div className="p-5 space-y-2">
                        <span className="text-[11px] font-bold text-[#673DE6]">{p.category}</span>
                        <h2 className="text-lg font-black text-slate-900">{p.name}</h2>
                        <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">الألوان:</span>
                        <div className="flex items-center gap-1.5">
                          {p.colors.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setSelectedColors((prev) => ({ ...prev, [p.id]: c }))}
                              style={{ backgroundColor: c }}
                              className={`h-5 w-5 rounded-full border ${
                                activeColor === c ? "ring-2 ring-[#673DE6] ring-offset-2 border-white" : "border-black/15"
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t pt-3">
                        <div>
                          <span className="font-black text-base">{p.price.toLocaleString("ar-DZ")} د.ج</span>
                          {p.compareAtPrice && (
                            <span className="mr-2 text-xs line-through text-slate-400">
                              {p.compareAtPrice.toLocaleString("ar-DZ")} د.ج
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveProductId(p.id)}
                          className="rounded-xl bg-[#673DE6] px-4 py-2 text-xs font-black text-white hover:bg-[#552EC7]"
                        >
                          اطلب الآن
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {viewMode === "admin" && (
          <div className="space-y-8">
            <form onSubmit={handleSaveBrand} className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-black">إعدادات المتجر واللوغو</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={brand.storeName}
                  onChange={(e) => setBrand({ ...brand, storeName: e.target.value })}
                  placeholder="اسم المتجر"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="url"
                  value={brand.logoUrl}
                  onChange={(e) => setBrand({ ...brand, logoUrl: e.target.value })}
                  placeholder="رابط صورة اللوغو (https://...)"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="text"
                  value={brand.tagline}
                  onChange={(e) => setBrand({ ...brand, tagline: e.target.value })}
                  placeholder="وصف قصير للمتجر"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
              </div>
              <button type="submit" className="rounded-xl bg-[#673DE6] px-5 py-2.5 text-xs font-black text-white">
                حفظ المتجر واللوغو
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleAddProduct} className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
                <h2 className="text-lg font-black">إضافة منتج جديد</h2>
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="اسم المنتج *"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    required
                    min={1}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="السعر *"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    value={pCompare}
                    onChange={(e) => setPCompare(e.target.value)}
                    placeholder="قبل الخصم"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={pCat}
                  onChange={(e) => setPCat(e.target.value)}
                  placeholder="القسم"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="url"
                  value={pImage}
                  onChange={(e) => setPImage(e.target.value)}
                  placeholder="رابط الصورة (https://...)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <textarea
                  rows={2}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="الوصف"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
                />
                <button type="submit" className="w-full rounded-xl bg-[#673DE6] py-2.5 text-sm font-black text-white">
                  إضافة المنتج
                </button>
              </form>

              <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
                <h2 className="text-lg font-black">المنتجات الحالية ({products.length})</h2>
                <div className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                      <div>
                        <p className="font-bold">{p.name}</p>
                        <p className="text-xs text-slate-500">
                          {p.price.toLocaleString("ar-DZ")} د.ج • {p.category}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveDelivery} className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-black">التوصيل والولايات</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="number"
                  min={0}
                  value={delivery.homeFee}
                  onChange={(e) => setDelivery({ ...delivery, homeFee: Number(e.target.value) || 0 })}
                  placeholder="سعر التوصيل للمنزل"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  value={delivery.pickupFee}
                  onChange={(e) => setDelivery({ ...delivery, pickupFee: Number(e.target.value) || 0 })}
                  placeholder="سعر التوصيل للمكتب"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={wName}
                  onChange={(e) => setWName(e.target.value)}
                  placeholder="اسم الولاية (مثال: 06 - بجاية)"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  value={wFee}
                  onChange={(e) => setWFee(e.target.value)}
                  placeholder="سعر الولاية"
                  className="h-10 w-36 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddWilaya}
                  className="h-10 rounded-xl bg-slate-900 px-4 text-xs font-black text-white"
                >
                  + إضافة ولاية
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(delivery.wilayaRates).map(([name, fee]) => (
                  <span key={name} className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold">
                    {name}: {Number(fee).toLocaleString("ar-DZ")} د.ج
                  </span>
                ))}
              </div>
              <button type="submit" className="rounded-xl bg-[#673DE6] px-5 py-2.5 text-xs font-black text-white">
                حفظ التوصيل
              </button>
            </form>

            <form onSubmit={handleSaveTracking} className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-black">بيكسلات وتوكنات فيسبوك وتيك توك</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <input
                    type="text"
                    value={tracking.fbPixel}
                    onChange={(e) => setTracking({ ...tracking, fbPixel: e.target.value })}
                    placeholder="Facebook Pixel ID"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={tracking.fbToken}
                    onChange={(e) => setTracking({ ...tracking, fbToken: e.target.value })}
                    placeholder="Facebook Access Token"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={tracking.ttPixel}
                    onChange={(e) => setTracking({ ...tracking, ttPixel: e.target.value })}
                    placeholder="TikTok Pixel ID"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={tracking.ttToken}
                    onChange={(e) => setTracking({ ...tracking, ttToken: e.target.value })}
                    placeholder="TikTok Access Token"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                </div>
              </div>
              <button type="submit" className="rounded-xl bg-[#673DE6] px-5 py-2.5 text-xs font-black text-white">
                حفظ البيكسلات والتوكنات
              </button>
            </form>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-lg font-black">الطلبات الواردة ({orders.length})</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-slate-500">لا توجد طلبات حتى الآن.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {orders.map((o) => (
                    <div key={o.id} className="py-3 flex flex-wrap justify-between gap-2 text-xs sm:text-sm">
                      <div>
                        <p className="font-black">
                          {o.id} — {o.productName} × {o.quantity}
                        </p>
                        <p className="text-slate-500">
                          {o.customerName} ({o.customerPhone}) • {o.wilaya} ({o.deliveryType === "home" ? "منزل" : "مكتب"})
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-black text-emerald-700">{o.total.toLocaleString("ar-DZ")} د.ج</p>
                        <p className="text-[11px] text-slate-400">{o.createdAt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

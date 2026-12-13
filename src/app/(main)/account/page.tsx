"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

type StoreProduct = {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  category: string;
  tag: string;
  image: string;
  colors: string[];
  description: string;
};

type BrandInfo = {
  name: string;
  logo: string;
  subtitle: string;
};

type ShippingInfo = {
  homePrice: number;
  officePrice: number;
  regions: Record<string, number>;
};

type PixelsInfo = {
  fbId: string;
  fbToken: string;
  ttId: string;
  ttToken: string;
};

type CustomerOrder = {
  id: string;
  date: string;
  product: string;
  color: string;
  qty: number;
  shippingMethod: "home" | "office";
  region: string;
  total: number;
  customer: string;
  phone: string;
  address: string;
};

const STORAGE = {
  brand: "ready_store_brand_v1",
  products: "ready_store_products_v1",
  shipping: "ready_store_shipping_v1",
  pixels: "ready_store_pixels_v1",
  orders: "ready_store_orders_v1",
} as const;

const STARTER_PRODUCTS: StoreProduct[] = [
  {
    id: "item-1",
    name: "حذاء رياضي خفيف إير ماكس",
    price: 7800,
    oldPrice: 9800,
    category: "أحذية",
    tag: "الأكثر طلباً",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    colors: ["#111827", "#2563EB", "#E11D48"],
    description: "تصميم مريح وخفيف للمشي والتمارين اليومية مع نعل مرن وتهوية ممتازة.",
  },
  {
    id: "item-2",
    name: "ساعة ذكية برو الترا",
    price: 6400,
    oldPrice: 8200,
    category: "إلكترونيات",
    tag: "عرض خاص",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    colors: ["#0F172A", "#D97706", "#10B981"],
    description: "شاشة واضحة وتصميم أنيق يناسب الاستخدام اليومي والعمل.",
  },
  {
    id: "item-3",
    name: "سماعة رأس لاسلكية استوديو",
    price: 5900,
    oldPrice: 7400,
    category: "إكسسوارات",
    tag: "جديد",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    colors: ["#1E293B", "#EC4899", "#0EA5E9"],
    description: "صوت نقي ووسائد مريحة للاستماع لساعات دون إزعاج.",
  },
];

const DEFAULT_BRAND: BrandInfo = {
  name: "متجر القمة",
  logo: "",
  subtitle: "تشكيلة مختارة بعناية مع التوصيل والدفع عند الاستلام.",
};

const DEFAULT_SHIPPING: ShippingInfo = {
  homePrice: 800,
  officePrice: 450,
  regions: {
    "16 - الجزائر": 500,
    "31 - وهران": 700,
    "25 - قسنطينة": 750,
    "14 - تيارت": 800,
  },
};

const DEFAULT_PIXELS: PixelsInfo = {
  fbId: "",
  fbToken: "",
  ttId: "",
  ttToken: "",
};

function loadSaved<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveData<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // تجاهل أخطاء التخزين
  }
}

export default function ReadyStorePage() {
  const [brand, setBrand] = useState<BrandInfo>(DEFAULT_BRAND);
  const [products, setProducts] = useState<StoreProduct[]>(STARTER_PRODUCTS);
  const [shipping, setShipping] = useState<ShippingInfo>(DEFAULT_SHIPPING);
  const [pixels, setPixels] = useState<PixelsInfo>(DEFAULT_PIXELS);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);

  const [tab, setTab] = useState<"shop" | "admin">("shop");
  const [activeCategory, setActiveCategory] = useState<string>("الكل");
  const [search, setSearch] = useState<string>("");
  const [pickedColors, setPickedColors] = useState<Record<string, string>>({});

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [qty, setQty] = useState<number>(1);
  const [shippingMethod, setShippingMethod] = useState<"home" | "office">("home");
  const [region, setRegion] = useState<string>("16 - الجزائر");
  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  // نموذج إضافة منتج
  const [title, setTitle] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [oldPrice, setOldPrice] = useState<string>("");
  const [category, setCategory] = useState<string>("إلكترونيات");
  const [image, setImage] = useState<string>("");
  const [desc, setDesc] = useState<string>("");

  // نموذج إضافة منطقة توصيل
  const [regionName, setRegionName] = useState<string>("");
  const [regionFee, setRegionFee] = useState<string>("");

  const [toast, setToast] = useState<string>("");

  useEffect(() => {
    setBrand(loadSaved(STORAGE.brand, DEFAULT_BRAND));
    const savedProds = loadSaved<StoreProduct[]>(STORAGE.products, STARTER_PRODUCTS);
    setProducts(Array.isArray(savedProds) && savedProds.length > 0 ? savedProds : STARTER_PRODUCTS);
    setShipping(loadSaved(STORAGE.shipping, DEFAULT_SHIPPING));
    setPixels(loadSaved(STORAGE.pixels, DEFAULT_PIXELS));
    const savedOrders = loadSaved<CustomerOrder[]>(STORAGE.orders, []);
    setOrders(Array.isArray(savedOrders) ? savedOrders : []);
  }, []);

  const categories = useMemo(() => {
    const list = new Set<string>(["الكل"]);
    products.forEach((p) => {
      if (p.category) list.add(p.category);
    });
    return Array.from(list);
  }, [products]);

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const okCat = activeCategory === "الكل" || p.category === activeCategory;
      if (!okCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, activeCategory, search]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId]
  );

  const deliveryFee = useMemo(() => {
    if (!selectedProduct) return 0;
    if (shippingMethod === "office") return shipping.officePrice;
    return typeof shipping.regions[region] === "number"
      ? shipping.regions[region]
      : shipping.homePrice;
  }, [selectedProduct, shippingMethod, shipping, region]);

  const totalPrice = (selectedProduct ? selectedProduct.price * qty : 0) + deliveryFee;

  function handleSaveBrand(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextBrand: BrandInfo = {
      name: brand.name.trim() || DEFAULT_BRAND.name,
      logo: brand.logo.trim(),
      subtitle: brand.subtitle.trim() || DEFAULT_BRAND.subtitle,
    };
    setBrand(nextBrand);
    saveData(STORAGE.brand, nextBrand);
    setToast("تم حفظ اسم المتجر واللوغو بنجاح.");
  }

  function handleAddProduct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!title.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setToast("أدخل اسم المنتج وسعراً صحيحاً أكبر من 0.");
      return;
    }

    const numericOld = oldPrice.trim() ? Number(oldPrice) : undefined;
    const item: StoreProduct = {
      id: `prod-${Date.now()}`,
      name: title.trim(),
      price: numericPrice,
      oldPrice:
        numericOld !== undefined && Number.isFinite(numericOld) && numericOld > numericPrice
          ? numericOld
          : undefined,
      category: category.trim() || "عام",
      tag: "جديد",
      image: image.trim(),
      colors: ["#111827", "#2563EB", "#E11D48"],
      description: desc.trim() || "منتج متوفر للطلب المباشر والدفع عند الاستلام.",
    };

    const next = [item, ...products];
    setProducts(next);
    saveData(STORAGE.products, next);
    setActiveCategory("الكل");
    setTitle("");
    setPrice("");
    setOldPrice("");
    setImage("");
    setDesc("");
    setToast(`تمت إضافة "${item.name}" وظهر مباشرة في المتجر.`);
  }

  function handleDeleteProduct(id: string) {
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    saveData(STORAGE.products, next);
    if (selectedId === id) setSelectedId(null);
    setToast("تم حذف المنتج.");
  }

  function handleAddRegion() {
    const cleanName = regionName.trim();
    const cleanFee = Number(regionFee);
    if (!cleanName || !Number.isFinite(cleanFee) || cleanFee < 0) {
      setToast("أدخل اسم المنطقة وسعر التوصيل.");
      return;
    }
    const nextShipping: ShippingInfo = {
      ...shipping,
      regions: { ...shipping.regions, [cleanName]: cleanFee },
    };
    setShipping(nextShipping);
    saveData(STORAGE.shipping, nextShipping);
    setRegionName("");
    setRegionFee("");
    setToast(`تمت إضافة منطقة "${cleanName}".`);
  }

  function handleSaveShipping(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    saveData(STORAGE.shipping, shipping);
    setToast("تم حفظ إعدادات التوصيل.");
  }

  function handleSavePixels(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    saveData(STORAGE.pixels, pixels);
    setToast("تم حفظ بيكسلات وتوكنات الإعلانات.");
  }

  function handlePlaceOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedProduct) return;
    if (!fullName.trim() || !phone.trim()) {
      setToast("أدخل الاسم ورقم الهاتف لتأكيد الطلب.");
      return;
    }

    const order: CustomerOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleString("ar-DZ"),
      product: selectedProduct.name,
      color: pickedColors[selectedProduct.id] || selectedProduct.colors[0] || "#111827",
      qty,
      shippingMethod,
      region,
      total: totalPrice,
      customer: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
    };

    const nextOrders = [order, ...orders];
    setOrders(nextOrders);
    saveData(STORAGE.orders, nextOrders);
    setFullName("");
    setPhone("");
    setAddress("");
    setQty(1);
    setToast(`تم تأكيد طلبك رقم ${order.id} — المجموع: ${totalPrice.toLocaleString("ar-DZ")} د.ج.`);
  }

  async function handleCopyUrl() {
    if (!selectedProduct) return;
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}?item=${encodeURIComponent(selectedProduct.id)}`
        : `?item=${encodeURIComponent(selectedProduct.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#F7F8FC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {brand.logo ? (
              <img
                src={brand.logo}
                alt={brand.name}
                className="h-10 w-10 rounded-xl object-contain border border-slate-200 bg-white p-1"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#673DE6] font-black text-white">
                {brand.name.slice(0, 1)}
              </span>
            )}
            <div>
              <p className="font-black text-base sm:text-lg text-slate-900">{brand.name}</p>
              <p className="text-[11px] text-slate-500">{brand.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTab("shop");
                setSelectedId(null);
              }}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-black transition ${
                tab === "shop"
                  ? "bg-[#673DE6] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              المتجر ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("admin")}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-black transition ${
                tab === "admin"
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
        {toast && (
          <div className="flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs sm:text-sm font-bold text-indigo-950">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast("")} className="text-xs underline">
              إغلاق
            </button>
          </div>
        )}

        {tab === "shop" && selectedProduct && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-black text-slate-800 hover:bg-slate-200"
              >
                ← العودة للمنتجات
              </button>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="rounded-xl bg-[#673DE6] px-4 py-2 text-xs font-black text-white hover:bg-[#552EC7]"
              >
                {copied ? "تم نسخ الرابط ✓" : "نسخ رابط المنتج"}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-slate-100">
                  {selectedProduct.image ? (
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
                      صورة المنتج
                    </div>
                  )}
                </div>
                <h1 className="text-2xl font-black">{selectedProduct.name}</h1>
                <p className="text-sm text-slate-600 leading-relaxed">{selectedProduct.description}</p>
              </div>

              <form
                onSubmit={handlePlaceOrder}
                className="lg:col-span-6 space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <h2 className="text-lg font-black">طلب المنتج — الدفع عند الاستلام</h2>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">اللون:</span>
                  <div className="flex items-center gap-2">
                    {selectedProduct.colors.map((c) => {
                      const active =
                        (pickedColors[selectedProduct.id] || selectedProduct.colors[0]) === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() =>
                            setPickedColors((prev) => ({ ...prev, [selectedProduct.id]: c }))
                          }
                          style={{ backgroundColor: c }}
                          className={`h-6 w-6 rounded-full border ${
                            active ? "ring-2 ring-[#673DE6] ring-offset-2 border-white" : "border-black/20"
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
                      value={shippingMethod}
                      onChange={(e) => setShippingMethod(e.target.value as "home" | "office")}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="home">للمنزل</option>
                      <option value="office">للمكتب</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">الولاية</label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      {Object.keys(shipping.regions).map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="الاسم الكامل *"
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="رقم الهاتف *"
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  />
                </div>

                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="العنوان / البلدية"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                />

                <div className="rounded-xl bg-white p-3.5 border border-slate-200 space-y-1 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span>سعر المنتجات:</span>
                    <span className="font-bold">
                      {(selectedProduct.price * qty).toLocaleString("ar-DZ")} د.ج
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>التوصيل:</span>
                    <span className="font-bold">{deliveryFee.toLocaleString("ar-DZ")} د.ج</span>
                  </div>
                  <div className="flex justify-between border-t pt-1.5 font-black text-base">
                    <span>المجموع:</span>
                    <span>{totalPrice.toLocaleString("ar-DZ")} د.ج</span>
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

        {tab === "shop" && !selectedProduct && (
          <>
            <section className="rounded-3xl bg-gradient-to-br from-[#1D1E2C] to-[#46279C] p-7 md:p-10 text-white space-y-3">
              <h1 className="text-2xl sm:text-4xl font-black">{brand.name}</h1>
              <p className="text-sm text-slate-200 max-w-2xl">{brand.subtitle}</p>
            </section>

            <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                      activeCategory === cat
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
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن منتج..."
                className="h-10 w-full sm:w-60 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              />
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleProducts.map((p) => {
                const activeColor = pickedColors[p.id] || p.colors[0];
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
                          {p.tag}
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
                              onClick={() => setPickedColors((prev) => ({ ...prev, [p.id]: c }))}
                              style={{ backgroundColor: c }}
                              className={`h-5 w-5 rounded-full border ${
                                activeColor === c
                                  ? "ring-2 ring-[#673DE6] ring-offset-2 border-white"
                                  : "border-black/15"
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t pt-3">
                        <div>
                          <span className="font-black text-base">
                            {p.price.toLocaleString("ar-DZ")} د.ج
                          </span>
                          {p.oldPrice && (
                            <span className="mr-2 text-xs line-through text-slate-400">
                              {p.oldPrice.toLocaleString("ar-DZ")} د.ج
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedId(p.id)}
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

        {tab === "admin" && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveBrand}
              className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <h2 className="text-lg font-black">إعدادات المتجر واللوغو</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={brand.name}
                  onChange={(e) => setBrand({ ...brand, name: e.target.value })}
                  placeholder="اسم المتجر"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="url"
                  value={brand.logo}
                  onChange={(e) => setBrand({ ...brand, logo: e.target.value })}
                  placeholder="رابط صورة اللوغو (https://...)"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="text"
                  value={brand.subtitle}
                  onChange={(e) => setBrand({ ...brand, subtitle: e.target.value })}
                  placeholder="وصف قصير للمتجر"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#673DE6] px-5 py-2.5 text-xs font-black text-white"
              >
                حفظ المتجر واللوغو
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleAddProduct}
                className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 space-y-3"
              >
                <h2 className="text-lg font-black">إضافة منتج جديد</h2>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="اسم المنتج *"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="السعر *"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    value={oldPrice}
                    onChange={(e) => setOldPrice(e.target.value)}
                    placeholder="قبل الخصم"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="القسم"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="رابط الصورة (https://...)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <textarea
                  rows={2}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="الوصف"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#673DE6] py-2.5 text-sm font-black text-white"
                >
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

            <form
              onSubmit={handleSaveShipping}
              className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <h2 className="text-lg font-black">التوصيل والولايات</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="number"
                  min={0}
                  value={shipping.homePrice}
                  onChange={(e) =>
                    setShipping({ ...shipping, homePrice: Number(e.target.value) || 0 })
                  }
                  placeholder="سعر التوصيل للمنزل"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  value={shipping.officePrice}
                  onChange={(e) =>
                    setShipping({ ...shipping, officePrice: Number(e.target.value) || 0 })
                  }
                  placeholder="سعر التوصيل للمكتب"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={regionName}
                  onChange={(e) => setRegionName(e.target.value)}
                  placeholder="اسم الولاية (مثال: 06 - بجاية)"
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  value={regionFee}
                  onChange={(e) => setRegionFee(e.target.value)}
                  placeholder="سعر الولاية"
                  className="h-10 w-36 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddRegion}
                  className="h-10 rounded-xl bg-slate-900 px-4 text-xs font-black text-white"
                >
                  + إضافة ولاية
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(shipping.regions).map(([name, fee]) => (
                  <span key={name} className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold">
                    {name}: {Number(fee).toLocaleString("ar-DZ")} د.ج
                  </span>
                ))}
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#673DE6] px-5 py-2.5 text-xs font-black text-white"
              >
                حفظ التوصيل
              </button>
            </form>

            <form
              onSubmit={handleSavePixels}
              className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <h2 className="text-lg font-black">بيكسلات وتوكنات فيسبوك وتيك توك</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <input
                    type="text"
                    value={pixels.fbId}
                    onChange={(e) => setPixels({ ...pixels, fbId: e.target.value })}
                    placeholder="Facebook Pixel ID"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={pixels.fbToken}
                    onChange={(e) => setPixels({ ...pixels, fbToken: e.target.value })}
                    placeholder="Facebook Access Token"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={pixels.ttId}
                    onChange={(e) => setPixels({ ...pixels, ttId: e.target.value })}
                    placeholder="TikTok Pixel ID"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={pixels.ttToken}
                    onChange={(e) => setPixels({ ...pixels, ttToken: e.target.value })}
                    placeholder="TikTok Access Token"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#673DE6] px-5 py-2.5 text-xs font-black text-white"
              >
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
                    <div
                      key={o.id}
                      className="py-3 flex flex-wrap justify-between gap-2 text-xs sm:text-sm"
                    >
                      <div>
                        <p className="font-black">
                          {o.id} — {o.product} × {o.qty}
                        </p>
                        <p className="text-slate-500">
                          {o.customer} ({o.phone}) • {o.region} (
                          {o.shippingMethod === "home" ? "منزل" : "مكتب"})
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="font-black text-emerald-700">
                          {o.total.toLocaleString("ar-DZ")} د.ج
                        </p>
                        <p className="text-[11px] text-slate-400">{o.date}</p>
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

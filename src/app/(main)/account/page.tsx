"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getProducts } from "@/app/actions/products";
import {
  getCustomProducts,
  STARTER_DEMO_PRODUCTS,
  type StoreProductItem,
} from "@/lib/store-config";

type RawProductRecord = {
  id?: string | number;
  _id?: string | number;
  slug?: string;
  handle?: string;
  name?: string;
  title?: string;
  price?: number | string;
  compareAtPrice?: number | string;
  description?: string;
  category?: string;
  badge?: string;
  image?: string;
  images?: Array<string | { url?: string; src?: string }>;
  colors?: string[];
  variants?: Array<{ price?: number | string }>;
};

function normalizeRemoteProducts(raw: unknown): StoreProductItem[] {
  let list: RawProductRecord[] = [];
  if (Array.isArray(raw)) {
    list = raw.filter((item): item is RawProductRecord => Boolean(item && typeof item === "object"));
  } else if (raw && typeof raw === "object") {
    const obj = raw as { data?: unknown; products?: unknown; items?: unknown };
    const candidate = obj.data ?? obj.products ?? obj.items;
    if (Array.isArray(candidate)) {
      list = candidate.filter(
        (item): item is RawProductRecord => Boolean(item && typeof item === "object")
      );
    }
  }

  return list.map((item, idx) => {
    const slugOrId = String(item.slug ?? item.handle ?? item.id ?? item._id ?? `item-${idx}`);
    const priceNum = Number(item.price ?? item.variants?.[0]?.price ?? 0);
    const compareNum = item.compareAtPrice !== undefined ? Number(item.compareAtPrice) : undefined;

    let imageUrl = typeof item.image === "string" ? item.image.trim() : "";
    if (!imageUrl && Array.isArray(item.images) && item.images.length > 0) {
      const first = item.images[0];
      if (typeof first === "string") imageUrl = first.trim();
      else if (first && typeof first === "object") {
        imageUrl = String(first.url ?? first.src ?? "").trim();
      }
    }

    return {
      id: String(item.id ?? item._id ?? slugOrId),
      slug: slugOrId,
      handle: String(item.handle ?? slugOrId),
      name: String(item.name ?? item.title ?? `منتج ${idx + 1}`),
      price: Number.isFinite(priceNum) && priceNum >= 0 ? priceNum : 0,
      compareAtPrice:
        compareNum !== undefined && Number.isFinite(compareNum) ? compareNum : undefined,
      category:
        typeof item.category === "string" && item.category.trim() ? item.category.trim() : "مختارات",
      badge: typeof item.badge === "string" && item.badge.trim() ? item.badge.trim() : "مميز",
      image: imageUrl,
      colors:
        Array.isArray(item.colors) && item.colors.length > 0
          ? item.colors
          : ["#111827", "#4F46E5", "#0D9488"],
      description: typeof item.description === "string" ? item.description : "",
    };
  });
}

export default function StorefrontPage() {
  const [products, setProducts] = useState<StoreProductItem[]>(STARTER_DEMO_PRODUCTS);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("الكل");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;

    async function loadStore() {
      setLoading(true);
      const customList = getCustomProducts();
      let remoteList: StoreProductItem[] = [];

      try {
        const res = await getProducts();
        remoteList = normalizeRemoteProducts(res);
      } catch {
        remoteList = [];
      }

      if (!active) return;

      const combined = [...customList, ...remoteList, ...STARTER_DEMO_PRODUCTS];
      const seen = new Set<string>();
      const unique: StoreProductItem[] = [];

      for (const item of combined) {
        const key = String(item.slug || item.handle || item.id);
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(item);
        }
      }

      setProducts(unique);
      setLoading(false);
    }

    loadStore();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(["الكل"]);
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const matchesCat = selectedCategory === "الكل" || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, searchQuery, selectedCategory, sortBy]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF9F7] text-slate-900">
      <div className="bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-medium">
            ✨ شحن سريع والدفع نقداً عند الاستلام • تشكيلة مختارة بجودة عالية
          </span>
          <a href="#catalog" className="font-semibold text-amber-300 hover:underline">
            تصفح المنتجات ←
          </a>
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-stone-200/80 bg-white">
        <div className="pointer-events-none absolute -top-28 right-10 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 text-right">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-900">
                <span>عروض الموسم الجديدة</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-[1.18]">
                اكتشف منتجات مختارة بعناية تلائم أسلوبك اليومي
              </h1>

              <p className="max-w-2xl text-base text-slate-600 leading-relaxed">
                تصفح أحدث المنتجات المتوفرة، اختر اللون المناسب لك، وافتح صفحة المنتج المستقلة لإتمام طلبك بسهولة تامة مع الدفع عند الاستلام.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#catalog"
                  className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-600"
                >
                  تسوق الآن
                </a>
                <a
                  href="#catalog"
                  onClick={() => setSelectedCategory("أحذية")}
                  className="inline-flex items-center justify-center rounded-2xl border border-stone-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-stone-50"
                >
                  الأكثر مبيعاً
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-stone-200 bg-gradient-to-br from-stone-900 via-slate-900 to-indigo-950 p-6 text-white shadow-xl space-y-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-amber-400/20 px-3 py-1 font-bold text-amber-300">
                    متجر رسمي
                  </span>
                  <span className="text-stone-300">{products.length} منتج متاح</span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-2xl font-extrabold">تجربة شراء سريعة وموثوقة</h2>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    كل منتج يمتلك صفحة مستقلة ورابطاً مباشراً خاصاً به، مع متابعة فورية للتوصيل والدفع عند الاستلام.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1 text-center">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-sm font-black text-amber-300">سريع</p>
                    <p className="text-[11px] text-stone-200 mt-0.5">توصيل مضمون</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-sm font-black text-emerald-300">COD</p>
                    <p className="text-[11px] text-stone-200 mt-0.5">عند الاستلام</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-sm font-black text-rose-300">آمن</p>
                    <p className="text-[11px] text-stone-200 mt-0.5">طلب مباشر</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "bg-stone-100 text-slate-700 hover:bg-stone-200"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن منتج..."
              className="h-10 w-full sm:w-60 rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-sm outline-none focus:border-slate-900 focus:bg-white"
            />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")
              }
              aria-label="ترتيب المنتجات"
              className="h-10 rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-sm font-medium outline-none focus:border-slate-900 focus:bg-white"
            >
              <option value="featured">الترتيب المميز</option>
              <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
              <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-96 rounded-3xl border border-stone-200 bg-white p-4 animate-pulse space-y-4"
              >
                <div className="h-56 rounded-2xl bg-stone-100" />
                <div className="h-4 w-2/3 rounded bg-stone-100" />
                <div className="h-4 w-1/2 rounded bg-stone-100" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center space-y-3">
            <p className="font-bold text-base">لا توجد منتجات مطابقة حالياً</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("الكل");
              }}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white"
            >
              عرض كل المنتجات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product, index) => {
              const slugParam = encodeURIComponent(
                product.slug || product.handle || product.id || index
              );
              const activeColor = selectedColors[product.id] ?? product.colors[0];
              const productHref = activeColor
                ? `/product/${slugParam}?color=${encodeURIComponent(activeColor)}`
                : `/product/${slugParam}`;

              const hasDiscount =
                typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;

              return (
                <article
                  key={`${product.id}-${index}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-2xs transition duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link
                    href={productHref}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-stone-400">
                        بدون صورة
                      </div>
                    )}

                    <span className="absolute top-3.5 right-3.5 rounded-full bg-slate-900/90 px-3 py-1 text-[11px] font-bold text-white">
                      {product.badge || "مميز"}
                    </span>
                    <span className="absolute top-3.5 left-3.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-slate-700 shadow-2xs">
                      {product.category}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4 text-right">
                    <div className="space-y-1.5">
                      <Link href={productHref}>
                        <h3 className="font-extrabold text-lg text-slate-900 line-clamp-1 transition-colors group-hover:text-indigo-600">
                          {product.name}
                        </h3>
                      </Link>
                      {product.description && (
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-semibold text-slate-500">الألوان:</span>
                      <div className="flex items-center gap-1.5">
                        {product.colors.map((hex) => {
                          const selected = activeColor === hex;
                          return (
                            <button
                              key={hex}
                              type="button"
                              aria-label={`اللون ${hex}`}
                              onClick={() =>
                                setSelectedColors((prev) => ({ ...prev, [product.id]: hex }))
                              }
                              style={{ backgroundColor: hex }}
                              className={`h-5 w-5 rounded-full border transition ${
                                selected
                                  ? "scale-110 ring-2 ring-slate-900 ring-offset-2 border-white"
                                  : "border-black/15 opacity-80 hover:opacity-100"
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3.5 border-t border-stone-100">
                      <div className="flex items-baseline gap-2">
                        <span className="font-black text-base text-slate-900">
                          {product.price.toLocaleString("ar-DZ")} د.ج
                        </span>
                        {hasDiscount && (
                          <span className="text-xs line-through text-stone-400">
                            {product.compareAtPrice?.toLocaleString("ar-DZ")} د.ج
                          </span>
                        )}
                      </div>

                      <Link
                        href={productHref}
                        className="inline-flex items-center rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-600"
                      >
                        صفحة المنتج ←
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getProduct, getProducts } from "@/app/actions/products";
import {
  getCustomProducts,
  getDeliverySettings,
  STARTER_DEMO_PRODUCTS,
  STORAGE_KEYS,
  trackAdEvent,
  type DeliverySettings,
  type StoreProductItem,
} from "@/lib/store-config";

function decodeSafe(val: string): string {
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

function mapUnknownToProduct(raw: unknown, fallbackHandle: string): StoreProductItem | null {
  if (!raw || typeof raw !== "object") return null;
  const rec = raw as Record<string, unknown>;
  const name = String(rec.name ?? rec.title ?? "").trim();
  const slug = String(rec.slug ?? rec.handle ?? rec.id ?? rec._id ?? fallbackHandle).trim();
  const priceNum = Number(
    rec.price ??
      (Array.isArray(rec.variants) && rec.variants[0] && typeof rec.variants[0] === "object"
        ? (rec.variants[0] as { price?: unknown }).price
        : 0) ??
      0
  );

  let image = typeof rec.image === "string" ? rec.image.trim() : "";
  if (!image && Array.isArray(rec.images) && rec.images.length > 0) {
    const first = rec.images[0];
    if (typeof first === "string") image = first.trim();
    else if (first && typeof first === "object") {
      image = String(
        (first as { url?: unknown; src?: unknown }).url ??
          (first as { src?: unknown }).src ??
          ""
      ).trim();
    }
  }

  return {
    id: String(rec.id ?? rec._id ?? slug),
    slug,
    handle: String(rec.handle ?? slug),
    name: name || decodeSafe(fallbackHandle),
    price: Number.isFinite(priceNum) && priceNum >= 0 ? priceNum : 0,
    compareAtPrice:
      rec.compareAtPrice !== undefined && Number.isFinite(Number(rec.compareAtPrice))
        ? Number(rec.compareAtPrice)
        : undefined,
    category: typeof rec.category === "string" && rec.category ? rec.category : "منتجات",
    badge: typeof rec.badge === "string" && rec.badge ? rec.badge : "متوفر",
    image,
    colors:
      Array.isArray(rec.colors) && rec.colors.length > 0
        ? rec.colors.map(String)
        : ["#111827", "#2563EB", "#E11D48"],
    description: typeof rec.description === "string" ? rec.description : "",
  };
}

export default function StandaloneProductPage() {
  const params = useParams<{ handle: string }>();
  const rawHandle = params?.handle ?? "";
  const decodedHandle = decodeSafe(rawHandle);

  const [product, setProduct] = useState<StoreProductItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [delivery, setDelivery] = useState<DeliverySettings>(getDeliverySettings);

  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [deliveryMethod, setDeliveryMethod] = useState<"home" | "pickup">("home");
  const [selectedWilaya, setSelectedWilaya] = useState<string>("16 - الجزائر");

  const [customerName, setCustomerName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [customerAddress, setCustomerAddress] = useState<string>("");
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [orderSuccess, setOrderSuccess] = useState<string>("");

  const wilayaOptions = useMemo(() => {
    const keys = Object.keys(delivery.wilayaRates || {});
    return keys.length > 0 ? keys : ["16 - الجزائر", "31 - وهران", "25 - قسنطينة"];
  }, [delivery.wilayaRates]);

  useEffect(() => {
    setDelivery(getDeliverySettings());
  }, []);

  useEffect(() => {
    let active = true;

    async function resolveProductPage() {
      setLoading(true);
      const target = decodedHandle.trim().toLowerCase();

      const allLocal = [...getCustomProducts(), ...STARTER_DEMO_PRODUCTS];
      let found: StoreProductItem | null =
        allLocal.find(
          (p) =>
            p.slug.toLowerCase() === target ||
            p.handle.toLowerCase() === target ||
            String(p.id).toLowerCase() === target
        ) ?? null;

      if (!found) {
        try {
          const direct = await getProduct(decodedHandle);
          const mapped = mapUnknownToProduct(direct, decodedHandle);
          if (mapped && mapped.name) {
            found = mapped;
          }
        } catch {
          // ننتقل للخطة الاحتياطية
        }
      }

      if (!found) {
        try {
          const listRes = await getProducts();
          const arr = Array.isArray(listRes)
            ? listRes
            : Array.isArray((listRes as { data?: unknown[] })?.data)
              ? (listRes as { data: unknown[] }).data
              : [];
          for (const entry of arr) {
            const mapped = mapUnknownToProduct(entry, decodedHandle);
            if (
              mapped &&
              [mapped.slug, mapped.handle, String(mapped.id)].some(
                (k) => k.toLowerCase() === target
              )
            ) {
              found = mapped;
              break;
            }
          }
        } catch {
          // لا يوجد
        }
      }

      if (!active) return;
      setProduct(found);
      if (found) {
        let initialColor = found.colors[0] || "#111827";
        try {
          const sp = new URLSearchParams(window.location.search);
          const c = sp.get("color");
          if (c) initialColor = c;
        } catch {
          // تجاهل
        }
        setSelectedColor(initialColor);
        trackAdEvent("ViewContent", {
          contentId: found.id,
          contentName: found.name,
          value: found.price,
        });
      }
      setLoading(false);
    }

    resolveProductPage();
    return () => {
      active = false;
    };
  }, [decodedHandle]);

  const shareableUrl = useMemo(() => {
    const path = `/product/${encodeURIComponent(product?.slug || decodedHandle)}`;
    if (typeof window === "undefined") return path;
    const base = window.location.origin;
    return selectedColor
      ? `${base}${path}?color=${encodeURIComponent(selectedColor)}`
      : `${base}${path}`;
  }, [product, decodedHandle, selectedColor]);

  const shippingFee = useMemo(() => {
    if (!product) return 0;
    const subtotal = product.price * quantity;
    if (delivery.freeShippingThreshold > 0 && subtotal >= delivery.freeShippingThreshold) {
      return 0;
    }
    if (deliveryMethod === "pickup") {
      return delivery.pickupDeliveryFee;
    }
    const wilayaFee = delivery.wilayaRates?.[selectedWilaya];
    return typeof wilayaFee === "number" ? wilayaFee : delivery.homeDeliveryFee;
  }, [product, quantity, delivery, deliveryMethod, selectedWilaya]);

  const totalAmount = (product ? product.price * quantity : 0) + shippingFee;

  async function handleCopyAdUrl() {
    try {
      await navigator.clipboard.writeText(shareableUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      setCopiedUrl(false);
    }
  }

  function handleSubmitOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!product) return;

    if (!customerName.trim() || !customerPhone.trim()) {
      setOrderSuccess("يرجى إدخال الاسم الكامل ورقم الهاتف لتأكيد الطلب.");
      return;
    }

    const orderRecord = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      color: selectedColor,
      quantity,
      deliveryMethod,
      wilaya: selectedWilaya,
      shippingFee,
      totalAmount,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      status: "جديد",
    };

    try {
      const existingRaw = window.localStorage.getItem(STORAGE_KEYS.orders);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const nextList = Array.isArray(existing) ? [orderRecord, ...existing] : [orderRecord];
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(nextList));
    } catch {
      // تجاهل
    }

    trackAdEvent("InitiateCheckout", {
      contentId: product.id,
      contentName: product.name,
      value: totalAmount,
    });
    trackAdEvent("Purchase", {
      contentId: product.id,
      contentName: product.name,
      value: totalAmount,
    });

    setOrderSuccess(
      `تم تسجيل طلبك رقم (${orderRecord.id}) بنجاح! المجموع الإجمالي: ${totalAmount.toLocaleString("ar-DZ")} د.ج (الدفع عند الاستلام).`
    );
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
  }

  if (loading) {
    return (
      <div dir="rtl" className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-96 rounded-3xl border bg-stone-100 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div dir="rtl" className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-black">المنتج غير متوفر حالياً</h1>
        <p className="text-sm text-slate-600">
          تأكد من صحة رابط المنتج أو عد إلى واجهة المتجر لتصفح المنتجات المتاحة.
        </p>
        <Link
          href="/"
          className="inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white"
        >
          العودة إلى المتجر ←
        </Link>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF9F7] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Link href="/" className="hover:text-slate-900">
              المتجر
            </Link>
            <span>/</span>
            <span>{product.category}</span>
            <span>/</span>
            <span className="text-slate-900 font-bold">{product.name}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareableUrl}
              aria-label="رابط المنتج المباشر للإعلانات"
              className="h-9 w-full sm:w-72 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs text-slate-700"
            />
            <button
              type="button"
              onClick={handleCopyAdUrl}
              className="h-9 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white transition hover:bg-indigo-700"
            >
              {copiedUrl ? "تم نسخ الرابط ✓" : "نسخ رابط الإعلان URL"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 rounded-3xl border border-stone-200 bg-white p-6 space-y-5 shadow-2xs">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-stone-100">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm text-stone-400">
                  صورة المنتج
                </div>
              )}
              <span className="absolute top-3.5 right-3.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                {product.badge || "مميز"}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-600">{product.category}</span>
                <span className="text-xs font-semibold text-emerald-700">متوفر للطلب</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{product.name}</h1>
              <div className="flex items-baseline gap-3 pt-1">
                <span className="text-2xl font-black text-slate-900">
                  {product.price.toLocaleString("ar-DZ")} د.ج
                </span>
                {typeof product.compareAtPrice === "number" &&
                  product.compareAtPrice > product.price && (
                    <span className="text-sm line-through text-stone-400">
                      {product.compareAtPrice.toLocaleString("ar-DZ")} د.ج
                    </span>
                  )}
              </div>
              {product.description && (
                <p className="pt-2 text-sm text-slate-600 leading-relaxed">
                  {product.description}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs text-slate-600 leading-relaxed">
              {delivery.deliveryNote}
            </div>
          </div>

          <form
            onSubmit={handleSubmitOrder}
            className="lg:col-span-6 rounded-3xl border border-stone-200 bg-white p-6 space-y-5 shadow-2xs"
          >
            <div className="border-b pb-4">
              <h2 className="text-xl font-black text-slate-900">أطلب الآن — الدفع عند الاستلام</h2>
              <p className="text-xs text-slate-500 mt-1">
                أدخل معلوماتك وسنتواصل معك لتأكيد وشحن طلبك مباشرة.
              </p>
            </div>

            {orderSuccess && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
                {orderSuccess}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">اللون المختار</label>
                <div className="flex items-center gap-2 pt-1">
                  {product.colors.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setSelectedColor(hex)}
                      style={{ backgroundColor: hex }}
                      aria-label={`اختيار اللون ${hex}`}
                      className={`h-7 w-7 rounded-full border transition ${
                        selectedColor === hex
                          ? "scale-110 ring-2 ring-slate-900 ring-offset-2 border-white"
                          : "border-black/15 opacity-75"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">الكمية</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="h-10 w-10 rounded-xl border font-bold hover:bg-stone-50"
                  >
                    -
                  </button>
                  <span className="min-w-10 text-center font-black">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="h-10 w-10 rounded-xl border font-bold hover:bg-stone-50"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">طريقة التوصيل</label>
                <select
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value as "home" | "pickup")}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-medium outline-none focus:border-slate-900"
                >
                  <option value="home">توصيل إلى المنزل</option>
                  <option value="pickup">استلام من المكتب / نقطة التوصيل</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">الولاية</label>
                <select
                  value={selectedWilaya}
                  onChange={(e) => setSelectedWilaya(e.target.value)}
                  className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-medium outline-none focus:border-slate-900"
                >
                  {wilayaOptions.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">الاسم الكامل *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم واللقب"
                  className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">رقم الهاتف *</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="05 / 06 / 07..."
                  className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm outline-none focus:border-slate-900 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">العنوان أو البلدية</label>
              <input
                type="text"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="الحي / الشارع / نقطة قريبة"
                className="h-10 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm outline-none focus:border-slate-900 focus:bg-white"
              />
            </div>

            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">سعر المنتجات ({quantity}):</span>
                <span className="font-bold">
                  {(product.price * quantity).toLocaleString("ar-DZ")} د.ج
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">رسوم التوصيل:</span>
                <span className="font-bold">
                  {shippingFee === 0 ? "مجاني" : `${shippingFee.toLocaleString("ar-DZ")} د.ج`}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-black text-slate-900">
                <span>المجموع المطلوب:</span>
                <span>{totalAmount.toLocaleString("ar-DZ")} د.ج</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-slate-900 py-3.5 text-sm font-black text-white shadow-sm transition hover:bg-indigo-600"
            >
              تأكيد الطلب الآن
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

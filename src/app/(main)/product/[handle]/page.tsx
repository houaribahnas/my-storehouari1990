"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

type AdminProduct = {
  id: string;
  slug: string;
  handle: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
};

const CUSTOM_PRODUCTS_STORAGE_KEY = "ecommaps_custom_products_v1";

function toSafeSlug(text: string): string {
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || `product-${Date.now()}`;
}

export default function StoreAdminPage() {
  const [items, setItems] = useState<AdminProduct[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("عام");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CUSTOM_PRODUCTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      setItems([]);
    }
  }, []);

  function persistItems(nextItems: AdminProduct[]) {
    setItems(nextItems);
    try {
      window.localStorage.setItem(CUSTOM_PRODUCTS_STORAGE_KEY, JSON.stringify(nextItems));
    } catch {
      // تجاهل أخطاء التخزين المحلي إن وجدت
    }
  }

  function handleAddProduct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);

    if (!trimmedName || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setStatusMessage("يرجى إدخال اسم صحيح للمنتج وسعر أكبر من 0.");
      return;
    }

    const baseSlug = toSafeSlug(trimmedName);
    const uniqueSuffix = Math.floor(100 + Math.random() * 900);
    const slug = `${baseSlug}-${uniqueSuffix}`;

    const newProduct: AdminProduct = {
      id: `custom-${Date.now()}-${uniqueSuffix}`,
      slug,
      handle: slug,
      name: trimmedName,
      price: numericPrice,
      category: category.trim() || "عام",
      image: image.trim(),
      description: description.trim(),
    };

    const updated = [newProduct, ...items];
    persistItems(updated);

    setName("");
    setPrice("");
    setImage("");
    setDescription("");
    setStatusMessage(`تمت إضافة "${trimmedName}" بنجاح وسيظهر في المتجر فوراً.`);
  }

  function handleDeleteProduct(id: string) {
    const updated = items.filter((item) => item.id !== id);
    persistItems(updated);
    setStatusMessage("تم حذف المنتج من قائمة الإدارة.");
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(items, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "store-products.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-3xl font-extrabold">لوحة إدارة المتجر</h1>
            <p className="text-sm text-muted-foreground mt-1">
              إدارة المنتجات وإضافتها لتظهر في واجهة المتجر الرئيسية.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button
                type="button"
                onClick={handleExportJson}
                className="rounded-xl border px-4 py-2.5 text-xs font-semibold hover:bg-muted"
              >
                تصدير JSON
              </button>
            )}
            <Link
              href="/"
              className="rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
            >
              العودة للمتجر ←
            </Link>
          </div>
        </div>

        {statusMessage && (
          <div className="rounded-xl border bg-muted/60 px-4 py-3 text-sm font-medium">
            {statusMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* نموذج إضافة منتج */}
          <form
            onSubmit={handleAddProduct}
            className="lg:col-span-5 rounded-2xl border bg-card p-6 space-y-4 shadow-xs"
          >
            <h2 className="text-lg font-bold">إضافة منتج جديد</h2>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">اسم المنتج *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: حذاء رياضي عصري"
                className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold">السعر (د.ج) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  step="any"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="4500"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold">الفئة</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="أحذية / إلكترونيات"
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">رابط الصورة (اختياري)</label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="h-10 w-full rounded-xl border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">وصف مختصر</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="اكتب وصفاً مختصراً للمنتج..."
                className="w-full rounded-xl border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90"
            >
              إضافة المنتج للمتجر
            </button>
          </form>

          {/* قائمة المنتجات المضافة */}
          <div className="lg:col-span-7 rounded-2xl border bg-card p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">المنتجات المضافة من الإدارة</h2>
              <span className="text-xs text-muted-foreground">{items.length} منتج</span>
            </div>

            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                لا توجد منتجات مضافة يدوياً بعد. استخدم النموذج لإضافة أول منتج.
              </div>
            ) : (
              <div className="divide-y">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                            صورة
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.category} • {item.price.toLocaleString("ar-DZ")} د.ج
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/product/${encodeURIComponent(item.slug)}`}
                        className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                      >
                        معاينة
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(item.id)}
                        className="rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

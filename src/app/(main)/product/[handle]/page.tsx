import Link from "next/link";
import { getProducts } from "@/app/actions/products";

type LooseProduct = {
  id?: string | number;
  _id?: string | number;
  slug?: string;
  handle?: string;
  name?: string;
  title?: string;
  price?: number | string;
  description?: string;
  image?: string;
  images?: Array<string | { url?: string; src?: string }>;
  variants?: Array<{ price?: number | string }>;
};

function extractList(raw: unknown): LooseProduct[] {
  if (Array.isArray(raw)) {
    return raw.filter((item): item is LooseProduct => Boolean(item && typeof item === "object"));
  }
  if (raw && typeof raw === "object") {
    const obj = raw as { data?: unknown; products?: unknown; items?: unknown };
    const candidate = obj.data ?? obj.products ?? obj.items;
    if (Array.isArray(candidate)) {
      return candidate.filter(
        (item): item is LooseProduct => Boolean(item && typeof item === "object")
      );
    }
  }
  return [];
}

function getProductHref(item: LooseProduct, index: number): string {
  const key = item.slug ?? item.handle ?? item.id ?? item._id ?? index;
  return `/product/${encodeURIComponent(String(key))}`;
}

function getProductImage(item: LooseProduct): string {
  if (typeof item.image === "string" && item.image.length > 0) {
    return item.image;
  }
  if (Array.isArray(item.images) && item.images.length > 0) {
    const first = item.images[0];
    if (typeof first === "string" && first.length > 0) return first;
    if (first && typeof first === "object") {
      const url = first.url ?? first.src;
      if (typeof url === "string" && url.length > 0) return url;
    }
  }
  return "";
}

function getProductPrice(item: LooseProduct): number {
  const raw = item.price ?? item.variants?.[0]?.price ?? 0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
}

export default async function StoreHomePage() {
  let products: LooseProduct[] = [];

  try {
    const res = await getProducts();
    products = extractList(res);
  } catch {
    products = [];
  }

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="rounded-2xl border bg-muted/40 p-8 md:p-12 text-right space-y-4">
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            عروض المتجر
          </span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            تخفيضات أسبوعية مذهلة!
          </h1>
          <p className="max-w-2xl text-muted-foreground leading-relaxed">
            اكتشف أحدث المنتجات المتوفرة في المتجر مع توصيل سريع والدفع عند الاستلام لمختلف الولايات.
          </p>
          <div className="pt-2">
            <a
              href="#products-catalog"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              تصفح المنتجات
            </a>
          </div>
        </div>
      </section>

      <section id="products-catalog" className="mx-auto max-w-7xl px-4 pb-16 space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <h2 className="text-2xl font-bold">المنتجات المتوفرة</h2>
          <span className="text-sm text-muted-foreground">{products.length} منتج</span>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
            لا توجد منتجات معروضة حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((item, index) => {
              const title = String(item.name ?? item.title ?? `منتج ${index + 1}`);
              const price = getProductPrice(item);
              const imageUrl = getProductImage(item);
              const href = getProductHref(item, index);
              const reactKey = String(item.id ?? item._id ?? item.slug ?? item.handle ?? index);

              return (
                <Link
                  key={reactKey}
                  href={href}
                  className="group flex flex-col overflow-hidden rounded-xl border bg-card transition hover:shadow-md"
                >
                  <div className="aspect-square w-full overflow-hidden bg-muted">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                        بدون صورة
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 space-y-3 text-right">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-base line-clamp-1 group-hover:text-primary transition-colors">
                        {title}
                      </h3>
                      {typeof item.description === "string" && item.description.length > 0 && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="font-bold text-sm">
                        {price.toLocaleString("ar-DZ")} د.ج
                      </span>
                      <span className="text-xs font-medium text-primary">
                        عرض المنتج ←
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

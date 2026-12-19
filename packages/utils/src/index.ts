export function formatTzs(value: number, locale = "en-TZ"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "TZS",
    maximumFractionDigits: 0
  }).format(value);
}

export const FREE_DELIVERY_THRESHOLD_TZS = 200000;

export function formatDate(date: string | Date, locale = "en-TZ"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(typeof date === "string" ? new Date(date) : date);
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export type CatalogFilters = {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  size?: string;
  material?: string;
  inStock?: boolean;
  sale?: boolean;
  newArrival?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "best_sellers" | "name";
  page?: number;
};

const catalogSorts = new Set<CatalogFilters["sort"]>([
  "newest",
  "price_asc",
  "price_desc",
  "best_sellers",
  "name"
]);

export function parseCatalogFilters(params: URLSearchParams): CatalogFilters {
  const minValue = params.get("min");
  const maxValue = params.get("max");
  const minPrice = minValue === null || minValue === "" ? Number.NaN : Number(minValue);
  const maxPrice = maxValue === null || maxValue === "" ? Number.NaN : Number(maxValue);
  const page = Number(params.get("page"));
  const sortValue = params.get("sort") as CatalogFilters["sort"];
  return {
    ...(params.get("category") ? { category: params.get("category") ?? undefined } : {}),
    ...(Number.isFinite(minPrice) && minPrice >= 0 ? { minPrice } : {}),
    ...(Number.isFinite(maxPrice) && maxPrice >= 0 ? { maxPrice } : {}),
    ...(params.get("color") ? { color: params.get("color") ?? undefined } : {}),
    ...(params.get("size") ? { size: params.get("size") ?? undefined } : {}),
    ...(params.get("material") ? { material: params.get("material") ?? undefined } : {}),
    ...(params.get("stock") === "1" ? { inStock: true } : {}),
    ...(params.get("sale") === "1" ? { sale: true } : {}),
    ...(params.get("new") === "1" ? { newArrival: true } : {}),
    ...(catalogSorts.has(sortValue) ? { sort: sortValue } : {}),
    ...(Number.isInteger(page) && page > 1 ? { page } : {})
  };
}

export function catalogFiltersToQuery(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice !== undefined) params.set("min", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("max", String(filters.maxPrice));
  if (filters.color) params.set("color", filters.color);
  if (filters.size) params.set("size", filters.size);
  if (filters.material) params.set("material", filters.material);
  if (filters.inStock) params.set("stock", "1");
  if (filters.sale) params.set("sale", "1");
  if (filters.newArrival) params.set("new", "1");
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

export function sanitizeSearchQuery(query: string): string {
  return query
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .replace(/--+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

export function calculateDiscountPercent(price: number, compareAt: number | null): number {
  if (!compareAt || compareAt <= price || price < 0) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export type CartLineInput = { variantId: string; quantity: number };

export function mergeCartLines(...carts: CartLineInput[][]): CartLineInput[] {
  const merged = new Map<string, number>();
  for (const cart of carts) {
    for (const line of cart) {
      merged.set(line.variantId, (merged.get(line.variantId) ?? 0) + line.quantity);
    }
  }
  return [...merged].map(([variantId, quantity]) => ({ variantId, quantity }));
}

export function validateStockQuantity(quantity: number, stock: number): boolean {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= stock;
}

export function calculateCartSubtotal(lines: Array<{ price: number; quantity: number }>): number {
  return lines.reduce((total, line) => total + line.price * line.quantity, 0);
}

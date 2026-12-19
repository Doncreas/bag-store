import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import type { Database } from "@blush/db";
import type { CatalogFilters } from "@blush/utils";

export type CatalogProduct = Database["public"]["Tables"]["products"]["Row"] & {
  product_images: Array<{ url: string; alt_text?: string | null; sort_order?: number }>;
  product_variants?: Array<{
    id: string;
    color_name: string | null;
    color_hex: string | null;
    size: string | null;
    stock_quantity: number;
  }>;
};

const PAGE_SIZE = 12;

async function queryCatalogProducts(filters: CatalogFilters, collectionSlug?: string, searchQuery?: string) {
  const supabase = createPublicClient();
  if (!supabase) return { products: [] as CatalogProduct[], count: 0, page: filters.page ?? 1 };

  let collectionIds: string[] | undefined;
  let searchIds: string[] | undefined;
  if (searchQuery !== undefined) {
    if (!searchQuery.trim()) return { products: [] as CatalogProduct[], count: 0, page: filters.page ?? 1 };
    const { data: searchResults, error } = await supabase.rpc("search_products", {
      search_query: searchQuery,
      result_limit: 40
    });
    if (error) throw error;
    searchIds = ((searchResults ?? []) as unknown as Array<{ id: string }>).map((item) => item.id);
    if (searchIds.length === 0) return { products: [] as CatalogProduct[], count: 0, page: filters.page ?? 1 };
  }
  if (collectionSlug) {
    const { data: collection, error: collectionError } = await supabase
      .from("collections")
      .select("id")
      .eq("slug", collectionSlug)
      .eq("is_active", true)
      .maybeSingle();
    if (collectionError) throw collectionError;
    if (!collection) return { products: [] as CatalogProduct[], count: 0, page: filters.page ?? 1 };
    const { data: links, error: linksError } = await supabase
      .from("product_collections")
      .select("product_id")
      .eq("collection_id", collection.id);
    if (linksError) throw linksError;
    collectionIds = ((links ?? []) as unknown as Array<{ product_id: string }>).map((link) => link.product_id);
    if (collectionIds.length === 0) return { products: [] as CatalogProduct[], count: 0, page: filters.page ?? 1 };
  }

  let query = supabase
    .from("products")
    .select("*,product_images(url,alt_text,sort_order),product_variants(id,color_name,color_hex,size,stock_quantity)", { count: "exact" })
    .eq("status", "active");

  if (collectionIds) query = query.in("id", collectionIds);
  if (searchIds) query = query.in("id", searchIds);
  if (filters.category) {
    const { data: category, error } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", filters.category)
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw error;
    if (!category) return { products: [] as CatalogProduct[], count: 0, page: filters.page ?? 1 };
    query = query.eq("category_id", category.id);
  }
  if (filters.minPrice !== undefined) query = query.gte("base_price_tzs", filters.minPrice);
  if (filters.maxPrice !== undefined) query = query.lte("base_price_tzs", filters.maxPrice);
  if (filters.sale) query = query.not("compare_at_price_tzs", "is", null);
  if (filters.newArrival) query = query.eq("is_new_arrival", true);
  if (filters.material) query = query.eq("material", filters.material);

  if (filters.color || filters.size || filters.inStock) {
    let variants = supabase.from("product_variants").select("product_id");
    if (filters.color) variants = variants.eq("color_name", filters.color);
    if (filters.size) variants = variants.eq("size", filters.size);
    if (filters.inStock) variants = variants.gt("stock_quantity", 0);
    const { data: matchingVariants, error } = await variants;
    if (error) throw error;
    const productIds = [...new Set(((matchingVariants ?? []) as unknown as Array<{ product_id: string }>).map((variant) => variant.product_id))];
    if (productIds.length === 0) return { products: [] as CatalogProduct[], count: 0, page: filters.page ?? 1 };
    query = query.in("id", productIds);
  }

  switch (filters.sort) {
    case "price_asc":
      query = query.order("base_price_tzs", { ascending: true });
      break;
    case "price_desc":
      query = query.order("base_price_tzs", { ascending: false });
      break;
    case "best_sellers":
      query = query.order("is_best_seller", { ascending: false }).order("created_at", { ascending: false });
      break;
    case "name":
      query = query.order("name", { ascending: true });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const page = filters.page ?? 1;
  const { data, error, count } = await query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (error) throw error;
  const rows = (data ?? []) as unknown as CatalogProduct[];
  const products: CatalogProduct[] = rows.map((product) => ({
    ...product,
    product_images: [...(product.product_images ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    product_variants: product.product_variants ?? []
  }));
  return { products, count: count ?? 0, page };
}

export const getCatalogProducts = unstable_cache(queryCatalogProducts, ["catalog-products-v1"], {
  revalidate: 60,
  tags: ["catalog"]
});

async function queryCatalogFacets() {
  const supabase = createPublicClient();
  if (!supabase) return { colors: [] as Array<{ name: string; hex: string | null }>, sizes: [] as string[], materials: [] as string[] };
  const [variantsResult, productsResult] = await Promise.all([
    supabase.from("product_variants").select("color_name,color_hex,size").limit(200),
    supabase.from("products").select("material").eq("status", "active").limit(200)
  ]);
  if (variantsResult.error) throw variantsResult.error;
  if (productsResult.error) throw productsResult.error;
  const variants = (variantsResult.data ?? []) as unknown as Array<{ color_name: string | null; color_hex: string | null; size: string | null }>;
  const products = (productsResult.data ?? []) as unknown as Array<{ material: string | null }>;
  return {
    colors: [...new Map(variants.filter((row) => row.color_name).map((row) => [row.color_name as string, { name: row.color_name as string, hex: row.color_hex }])).values()].sort((a, b) => a.name.localeCompare(b.name)),
    sizes: [...new Set(variants.map((row) => row.size).filter((value): value is string => Boolean(value)))].sort(),
    materials: [...new Set(products.map((row) => row.material).filter((value): value is string => Boolean(value)))].sort()
  };
}

export const getCatalogFacets = unstable_cache(queryCatalogFacets, ["catalog-facets-v1"], {
  revalidate: 300,
  tags: ["catalog"]
});

export async function searchCatalog(queryText: string, limit = 8): Promise<CatalogProduct[]> {
  const supabase = createPublicClient();
  if (!supabase || !queryText.trim()) return [];
  const { data, error } = await supabase.rpc("search_products", { search_query: queryText, result_limit: limit });
  if (error) throw error;
  if (!data?.length) return [];
  const ids = (data as unknown as Array<{ id: string }>).map((item) => item.id);
  const { data: records, error: productsError } = await supabase
    .from("products")
    .select("*,product_images(url,alt_text,sort_order),product_variants(id,color_name,color_hex,size,stock_quantity)")
    .in("id", ids);
  if (productsError) throw productsError;
  const order = new Map<string, number>(ids.map((id, index) => [id, index]));
  const rows = (records ?? []) as unknown as CatalogProduct[];
  return rows
    .map((product) => ({
      ...product,
      product_images: [...(product.product_images ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
      product_variants: product.product_variants ?? []
    }))
    .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

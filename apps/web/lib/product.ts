import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import type { Database } from "@blush/db";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];

export type ProductImage = {
  id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  variant_id: string | null;
};

export type ProductVariant = {
  id: string;
  color_name: string | null;
  color_hex: string | null;
  size: string | null;
  price_tzs: number | null;
  stock_quantity: number;
  low_stock_threshold: number;
};

export type ProductDetail = ProductRow & {
  product_images: ProductImage[];
  product_variants: ProductVariant[];
};

async function queryProductBySlug(slug: string): Promise<ProductDetail | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data: row, error } = await supabase.from("products").select("*").eq("slug", slug).eq("status", "active").maybeSingle();
  if (error) throw error;
  if (!row) return null;

  const [{ data: images, error: imagesError }, { data: variants, error: variantsError }] = await Promise.all([
    supabase.from("product_images").select("id,url,alt_text,sort_order,variant_id").eq("product_id", row.id).order("sort_order"),
    supabase.from("product_variants").select("id,color_name,color_hex,size,price_tzs,stock_quantity,low_stock_threshold").eq("product_id", row.id).order("created_at")
  ]);
  if (imagesError) throw imagesError;
  if (variantsError) throw variantsError;

  return {
    ...(row as ProductRow),
    product_images: (images ?? []) as ProductImage[],
    product_variants: (variants ?? []) as ProductVariant[]
  };
}

export const getProductBySlug = unstable_cache(queryProductBySlug, ["product-detail-v1"], {
  revalidate: 60,
  tags: ["catalog"]
});

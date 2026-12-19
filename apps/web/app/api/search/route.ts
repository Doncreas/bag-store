import { NextResponse } from "next/server";
import { z } from "zod";
import { searchCatalog } from "@/lib/catalog";
import { createPublicClient } from "@/lib/supabase/server";
import { sanitizeSearchQuery } from "@blush/utils";

const querySchema = z.object({ q: z.string().max(160).optional() });

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return NextResponse.json({ products: [], categories: [] }, { status: 400 });
  const query = sanitizeSearchQuery(parsed.data.q ?? "");
  if (!query) return NextResponse.json({ products: [], categories: [] });

  const supabase = createPublicClient();
  if (!supabase) return NextResponse.json({ products: [], categories: [] });
  const [{ data: allCategories, error: categoryError }, products] = await Promise.all([
    supabase.from("categories").select("name,name_sw,slug").eq("is_active", true).limit(20),
    searchCatalog(query, 6)
  ]);
  if (categoryError) throw categoryError;
  const normalized = query.toLocaleLowerCase();
  const categories = ((allCategories ?? []) as Array<{ name: string; name_sw: string | null; slug: string }>)
    .filter((category) => category.name.toLocaleLowerCase().includes(normalized) || category.name_sw?.toLocaleLowerCase().includes(normalized))
    .slice(0, 4);
  return NextResponse.json({
    products: products.map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      name_sw: product.name_sw,
      price: product.base_price_tzs,
      image: product.product_images[0]?.url ?? null
    })),
    categories
  });
}

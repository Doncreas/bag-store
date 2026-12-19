import { NextResponse } from "next/server";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";

const slugsSchema = z.array(z.string().min(1).max(120)).max(10);

export async function GET(request: Request) {
  const slugs = slugsSchema.safeParse(new URL(request.url).searchParams.get("slugs")?.split(",") ?? []);
  if (!slugs.success) return NextResponse.json({ products: [] }, { status: 400 });
  if (slugs.data.length === 0) return NextResponse.json({ products: [] });
  const client = createPublicClient();
  if (!client) return NextResponse.json({ products: [] });
  const { data, error } = await client.from("products")
    .select("id,name,name_sw,slug,base_price_tzs,compare_at_price_tzs,is_new_arrival,is_best_seller,product_images(url)")
    .eq("status", "active")
    .in("slug", slugs.data);
  if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  return NextResponse.json({ products: data ?? [] });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const quickAddSchema = z.object({ productId: z.string().uuid() }).strict();
const guestSessionSchema = z.string().uuid();

export async function POST(request: Request) {
  const parsed = quickAddSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid product." }, { status: 400 });
  const guestSession = guestSessionSchema.safeParse(request.headers.get("x-guest-session"));
  const client = createClient(guestSession.success ? { "x-guest-session": guestSession.data } : {});
  if (!client) return NextResponse.json({ message: "Cart service is unavailable." }, { status: 503 });
  const { data, error } = await client.from("product_variants")
    .select("id,price_tzs,stock_quantity,products!inner(status,base_price_tzs)")
    .eq("product_id", parsed.data.productId)
    .eq("products.status", "active")
    .gt("stock_quantity", 0)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ message: "This bag is currently out of stock." }, { status: 409 });
  const variant = data as unknown as { id: string; price_tzs: number | null; products: { base_price_tzs: number } };
  return NextResponse.json({ variantId: variant.id, price: variant.price_tzs ?? variant.products.base_price_tzs });
}

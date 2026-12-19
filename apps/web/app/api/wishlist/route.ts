import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient, getOptionalUser } from "@/lib/supabase/server";

const wishlistSchema = z.object({ productIds: z.array(z.string().uuid()).max(200) }).strict();

export async function GET(request: Request) {
  const client = createClient();
  if (!client) return NextResponse.json({ productIds: [], products: [] });
  let user: Awaited<ReturnType<typeof getOptionalUser>>;
  try {
    user = await getOptionalUser(client);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not verify account.";
    return NextResponse.json({ message }, { status: 401 });
  }
  const ids = new URL(request.url).searchParams.get("ids")?.split(",").filter(Boolean) ?? [];
  let productIds = ids;
  if (user) {
    const { data, error } = await client.from("wishlists").select("product_id").eq("user_id", user.id);
    if (error) return NextResponse.json({ message: error.message }, { status: 400 });
    productIds = ((data ?? []) as Array<{ product_id: string }>).map((item) => item.product_id);
  }
  if (productIds.length === 0) return NextResponse.json({ productIds: [], products: [] });
  const { data: products, error } = await client.from("products")
    .select("*,product_images(url,alt_text,sort_order),product_variants(id,color_name,color_hex,size,price_tzs,stock_quantity)")
    .eq("status", "active")
    .in("id", productIds);
  if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  const records = (products ?? []) as Array<{ id: string; [key: string]: unknown }>;
  return NextResponse.json({ productIds, products: records });
}

export async function POST(request: Request) {
  const parsed = wishlistSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid wishlist." }, { status: 400 });
  const client = createClient();
  if (!client) return NextResponse.json({ message: "Wishlist service is unavailable." }, { status: 503 });
  let user: Awaited<ReturnType<typeof getOptionalUser>>;
  try {
    user = await getOptionalUser(client);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not verify account.";
    return NextResponse.json({ message }, { status: 401 });
  }
  if (!user) return NextResponse.json({ productIds: parsed.data.productIds });
  if (parsed.data.productIds.length > 0) {
    const rows = parsed.data.productIds.map((product_id) => ({ user_id: user.id, product_id }));
    const { error } = await client.from("wishlists").upsert(rows, { onConflict: "user_id,product_id", ignoreDuplicates: true });
    if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  }
  return NextResponse.json({ productIds: parsed.data.productIds });
}

export async function DELETE(request: Request) {
  const parsed = z.object({ productId: z.string().uuid() }).strict().safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid wishlist item." }, { status: 400 });
  const client = createClient();
  if (!client) return NextResponse.json({ message: "Wishlist service is unavailable." }, { status: 503 });
  let user: Awaited<ReturnType<typeof getOptionalUser>>;
  try {
    user = await getOptionalUser(client);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not verify account.";
    return NextResponse.json({ message }, { status: 401 });
  }
  if (user) {
    const { error } = await client.from("wishlists").delete().eq("user_id", user.id).eq("product_id", parsed.data.productId);
    if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  }
  return NextResponse.json({ removed: parsed.data.productId });
}

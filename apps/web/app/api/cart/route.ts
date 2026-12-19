import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient, getOptionalUser } from "@/lib/supabase/server";

const guestSessionSchema = z.string().uuid();
const cartMutationSchema = z.object({
  action: z.enum(["add", "set", "remove"]),
  variantId: z.string().uuid(),
  quantity: z.number().int().positive().max(100).optional(),
  expectedPrice: z.number().int().nonnegative().optional()
}).strict().refine((value) => value.action === "remove" || value.quantity !== undefined);

type CartRow = {
  id: string;
  quantity: number;
  variant_id: string;
  product_variants: {
    color_name: string | null;
    size: string | null;
    price_tzs: number | null;
    stock_quantity: number;
    products: {
      id: string;
      name: string;
      name_sw: string | null;
      slug: string;
      base_price_tzs: number;
      product_images: Array<{ url: string; alt_text: string | null; sort_order: number }>;
    };
  };
};

async function getOwnerCart(client: NonNullable<ReturnType<typeof createClient>>, guestSession: string | null) {
  const user = await getOptionalUser(client);

  if (!user && !guestSession) return { cartId: null, userId: null };
  let lookup = client.from("carts").select("id");
  lookup = user ? lookup.eq("user_id", user.id) : lookup.eq("guest_session_id", guestSession as string);
  const { data: cart, error } = await lookup.maybeSingle();
  if (error) throw error;
  return { cartId: cart?.id ?? null, userId: user?.id ?? null };
}

async function createOwnerCart(client: NonNullable<ReturnType<typeof createClient>>, userId: string | null, guestSession: string | null) {
  const result = userId
    ? await client.from("carts").insert({ user_id: userId }).select("id").single()
    : guestSession
      ? await client.from("carts").insert({ guest_session_id: guestSession }).select("id").single()
      : { data: null, error: new Error("Cart owner is required.") };
  const { data, error } = result;
  if (error) throw error;
  return data.id as string;
}

async function readCart(client: NonNullable<ReturnType<typeof createClient>>, cartId: string | null) {
  if (!cartId) return { items: [], subtotal: 0, itemCount: 0 };
  const { data, error } = await client.from("cart_items")
    .select("id,quantity,variant_id,product_variants!inner(color_name,size,price_tzs,stock_quantity,products!inner(id,name,name_sw,slug,base_price_tzs,product_images(url,alt_text,sort_order)))")
    .eq("cart_id", cartId);
  if (error) throw error;
  const rows = (data ?? []) as unknown as CartRow[];
  const items = rows.map((line) => ({
    id: line.id,
    variantId: line.variant_id,
    quantity: line.quantity,
    name: line.product_variants.products.name,
    nameSw: line.product_variants.products.name_sw,
    slug: line.product_variants.products.slug,
    color: line.product_variants.color_name,
    size: line.product_variants.size,
    image: [...line.product_variants.products.product_images].sort((a, b) => a.sort_order - b.sort_order)[0]?.url ?? null,
    unitPrice: line.product_variants.price_tzs ?? line.product_variants.products.base_price_tzs,
    stock: line.product_variants.stock_quantity
  }));
  return {
    items,
    subtotal: items.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
    itemCount: items.reduce((total, item) => total + item.quantity, 0)
  };
}

function getGuestSession(request: Request) {
  const raw = request.headers.get("x-guest-session");
  return raw ? guestSessionSchema.parse(raw) : null;
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return fallback;
}

export async function GET(request: Request) {
  try {
    const guestSession = getGuestSession(request);
    const client = createClient(guestSession ? { "x-guest-session": guestSession } : {});
    if (!client) return NextResponse.json({ items: [], subtotal: 0, itemCount: 0 });
    const owner = await getOwnerCart(client, guestSession);
    return NextResponse.json(await readCart(client, owner.cartId));
  } catch (error) {
    const message = getErrorMessage(error, "Could not load cart.");
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  const parsed = cartMutationSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid cart change." }, { status: 400 });
  try {
    const guestSession = getGuestSession(request);
    const client = createClient(guestSession ? { "x-guest-session": guestSession } : {});
    if (!client) return NextResponse.json({ message: "Cart service is unavailable." }, { status: 503 });
    const { cartId: existingCartId, userId } = await getOwnerCart(client, guestSession);
    if (!userId && !guestSession) return NextResponse.json({ message: "A cart session is required." }, { status: 400 });
    const cartId = existingCartId ?? await createOwnerCart(client, userId, guestSession);
    const input = parsed.data;

    if (input.action === "remove") {
      const { error } = await client.from("cart_items").delete().eq("cart_id", cartId).eq("variant_id", input.variantId);
      if (error) throw error;
      return NextResponse.json(await readCart(client, cartId));
    }

    const { data: variant, error: variantError } = await client.from("product_variants")
      .select("id,price_tzs,stock_quantity,products!inner(status,base_price_tzs)")
      .eq("id", input.variantId)
      .eq("products.status", "active")
      .maybeSingle();
    if (variantError) throw variantError;
    if (!variant) return NextResponse.json({ message: "This bag is no longer available." }, { status: 404 });
    const variantData = variant as unknown as { price_tzs: number | null; stock_quantity: number; products: { base_price_tzs: number } };
    const unitPrice = variantData.price_tzs ?? variantData.products.base_price_tzs;
    if (input.expectedPrice !== undefined && input.expectedPrice !== unitPrice) {
      return NextResponse.json({ message: "The price changed. Review the updated price before adding this bag." }, { status: 409 });
    }
    const { data: existingLine, error: lineError } = await client.from("cart_items").select("quantity")
      .eq("cart_id", cartId).eq("variant_id", input.variantId).maybeSingle();
    if (lineError) throw lineError;
    const quantity = input.action === "add" ? (existingLine?.quantity ?? 0) + (input.quantity ?? 0) : input.quantity ?? 0;
    if (quantity > variantData.stock_quantity) {
      return NextResponse.json({ message: `Only ${variantData.stock_quantity} available.` }, { status: 409 });
    }
    const { error: saveError } = await client.from("cart_items").upsert(
      { cart_id: cartId, variant_id: input.variantId, quantity },
      { onConflict: "cart_id,variant_id" }
    );
    if (saveError) throw saveError;
    return NextResponse.json(await readCart(client, cartId));
  } catch (error) {
    const message = getErrorMessage(error, "Could not update cart.");
    return NextResponse.json({ message }, { status: 400 });
  }
}

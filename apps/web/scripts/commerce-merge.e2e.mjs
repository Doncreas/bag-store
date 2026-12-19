import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes, randomUUID } from "node:crypto";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const envFile = resolve(scriptDirectory, "..", ".env.local");
const envText = await readFile(envFile, "utf8");

for (const line of envText.split(/\r?\n/)) {
  const separator = line.indexOf("=");
  if (separator <= 0 || line.trimStart().startsWith("#")) continue;
  const key = line.slice(0, separator).trim();
  let value = line.slice(separator + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  process.env[key] ??= value;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const baseUrl = process.env.PHASE2_E2E_BASE_URL ?? "http://localhost:3000";

if (!supabaseUrl || !anonKey || !serviceRoleKey) {
  throw new Error("Set Supabase URL, anon key, and service-role key in apps/web/.env.local.");
}

let serviceRoleClaims;
try {
  const tokenParts = serviceRoleKey.split(".");
  if (tokenParts.length !== 3) throw new Error("Invalid JWT");
  serviceRoleClaims = JSON.parse(Buffer.from(tokenParts[1], "base64url").toString("utf8"));
} catch {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY must be the project's service_role JWT.");
}
const projectRef = new URL(supabaseUrl).hostname.split(".")[0];
if (serviceRoleClaims.role !== "service_role" || serviceRoleClaims.ref !== projectRef) {
  throw new Error("SUPABASE_SERVICE_ROLE_KEY must belong to this project and have the service_role claim.");
}

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});
const guestSession = randomUUID();
const email = `phase2-commerce-${randomUUID()}@example.invalid`;
const password = randomBytes(32).toString("base64url");
let userId;
let productId;
let variantId;
let summary;

const cookieJar = new Map();
const authClient = createServerClient(supabaseUrl, anonKey, {
  auth: { autoRefreshToken: false, persistSession: true, detectSessionInUrl: false },
  cookies: {
    getAll: () => [...cookieJar.entries()].map(([name, value]) => ({ name, value })),
    setAll: (cookiesToSet) => {
      for (const { name, value } of cookiesToSet) cookieJar.set(name, value);
    }
  }
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function callApi(path, { method = "GET", body, authenticated = false } = {}) {
  const headers = { "x-guest-session": guestSession };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (authenticated) {
    const cookie = [...cookieJar.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
    assert(cookie.length > 0, "Authenticated Supabase cookies were not created.");
    headers.cookie = cookie;
  }
  const response = await fetch(new URL(path, baseUrl), {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }
  return { status: response.status, payload };
}

try {
  const { data: variants, error: variantError } = await admin
    .from("product_variants")
    .select("id,product_id,price_tzs,stock_quantity,products!inner(status,base_price_tzs)")
    .eq("products.status", "active")
    .gte("stock_quantity", 5)
    .order("stock_quantity", { ascending: false })
    .limit(1);
  if (variantError) throw variantError;
  const variant = variants?.[0];
  assert(variant, "No active product variant with enough stock was found.");
  variantId = variant.id;
  productId = variant.product_id;
  const unitPrice = variant.price_tzs ?? variant.products.base_price_tzs;
  const stock = variant.stock_quantity;

  const { data: createdUser, error: createUserError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { purpose: "phase-2-commerce-merge-test" }
  });
  if (createUserError) throw createUserError;
  assert(createdUser.user, "Supabase did not return the test user.");
  userId = createdUser.user.id;

  const guestWishlist = await callApi("/api/wishlist", {
    method: "POST",
    body: { productIds: [productId] }
  });
  assert(guestWishlist.status === 200, "Guest wishlist API did not accept the saved product.");
  assert(guestWishlist.payload.productIds?.includes(productId), "Guest wishlist did not retain the product ID.");

  const guestCart = await callApi("/api/cart", {
    method: "POST",
    body: { action: "add", variantId, quantity: 2, expectedPrice: unitPrice }
  });
  assert(guestCart.status === 200, `Guest cart add failed: ${guestCart.payload.message ?? guestCart.status}`);
  assert(guestCart.payload.itemCount === 2, "Guest cart did not contain the requested quantity.");

  const { data: signedIn, error: signInError } = await authClient.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  assert(signedIn.user?.id === userId, "Sign-in returned the wrong test user.");

  const userCart = await callApi("/api/cart", {
    method: "POST",
    authenticated: true,
    body: { action: "set", variantId, quantity: stock - 1, expectedPrice: unitPrice }
  });
  assert(userCart.status === 200, `Authenticated cart setup failed: ${userCart.payload.message ?? userCart.status}`);

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const wishlistMerge = await callApi("/api/wishlist", {
      method: "POST",
      authenticated: true,
      body: { productIds: guestWishlist.payload.productIds }
    });
    assert(wishlistMerge.status === 200, "Authenticated wishlist merge request failed.");
  }
  const mergedWishlist = await callApi("/api/wishlist", { authenticated: true });
  assert(mergedWishlist.status === 200, "Could not read the authenticated wishlist.");
  assert(
    mergedWishlist.payload.productIds?.filter((id) => id === productId).length === 1,
    "Guest wishlist merge did not produce exactly one saved product."
  );

  const merge = await callApi("/api/cart/merge", { method: "POST", authenticated: true });
  assert(merge.status === 200, `Guest cart merge failed: ${merge.payload.message ?? merge.status}`);
  const mergedCart = await callApi("/api/cart", { authenticated: true });
  assert(mergedCart.status === 200, "Could not read the merged authenticated cart.");
  const mergedLines = mergedCart.payload.items?.filter((item) => item.variantId === variantId) ?? [];
  assert(mergedLines.length === 1, "Cart merge created duplicate lines for the variant.");
  assert(mergedLines[0].quantity === stock, "Cart merge did not cap the combined quantity at available stock.");
  assert(mergedLines[0].unitPrice === unitPrice, "Merged cart did not use the current database price.");

  const repeatedMerge = await callApi("/api/cart/merge", { method: "POST", authenticated: true });
  assert(repeatedMerge.status === 200, "A repeated cart merge was not idempotent.");
  const repeatedCart = await callApi("/api/cart", { authenticated: true });
  assert(
    repeatedCart.payload.items?.filter((item) => item.variantId === variantId).length === 1
      && repeatedCart.payload.items.find((item) => item.variantId === variantId)?.quantity === stock,
    "Repeated merge changed or duplicated the merged cart line."
  );

  const tamperedPrice = await callApi("/api/cart", {
    method: "POST",
    authenticated: true,
    body: { action: "set", variantId, quantity: 1, expectedPrice: unitPrice + 1 }
  });
  assert(tamperedPrice.status === 409, "Cart accepted a client-tampered price.");
  const overStock = await callApi("/api/cart", {
    method: "POST",
    authenticated: true,
    body: { action: "set", variantId, quantity: stock + 1 }
  });
  assert(overStock.status === 409, "Cart accepted a quantity above available stock.");

  summary = {
    guestWishlistMergedOnce: true,
    guestCartMergedWithoutDuplicates: true,
    mergedQuantityCappedAtStock: stock,
    mergedUnitPriceFromDatabase: unitPrice,
    repeatedMergeIdempotent: true,
    tamperedPriceRejected: true,
    overStockQuantityRejected: true
  };
} finally {
  const { data: guestCart, error: guestLookupError } = await admin
    .from("carts")
    .select("id")
    .eq("guest_session_id", guestSession)
    .maybeSingle();
  if (guestLookupError) throw guestLookupError;
  if (guestCart) {
    const { error } = await admin.from("carts").delete().eq("id", guestCart.id);
    if (error) throw error;
  }
  if (userId) {
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) throw error;
  }
}

console.log(JSON.stringify({ passed: true, testUserDeleted: true, ...summary }, null, 2));

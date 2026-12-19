import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient, getOptionalUser } from "@/lib/supabase/server";

const sessionSchema = z.string().uuid();

export async function POST(request: Request) {
  const guestSession = sessionSchema.safeParse(request.headers.get("x-guest-session"));
  if (!guestSession.success) return NextResponse.json({ message: "A valid guest cart session is required." }, { status: 400 });
  const client = createClient({ "x-guest-session": guestSession.data });
  if (!client) return NextResponse.json({ message: "Cart service is unavailable." }, { status: 503 });
  let user: Awaited<ReturnType<typeof getOptionalUser>>;
  try {
    user = await getOptionalUser(client);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not verify account.";
    return NextResponse.json({ message }, { status: 401 });
  }
  if (!user) return NextResponse.json({ message: "Sign in before merging your cart." }, { status: 401 });
  const { error: mergeError } = await client.rpc("merge_guest_cart", { guest_session: guestSession.data });
  if (mergeError) return NextResponse.json({ message: mergeError.message }, { status: 400 });
  return NextResponse.json({ merged: true });
}

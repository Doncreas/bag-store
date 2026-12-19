"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getGuestSession } from "@/lib/cart-store";
import { createClient } from "@/lib/supabase/client";

type WishlistState = {
  productIds: string[];
  error: string | null;
  toggle: (productId: string) => Promise<boolean>;
  remove: (productId: string) => Promise<void>;
  sync: () => Promise<void>;
};

async function saveWishlist(productIds: string[]) {
  const session = getGuestSession();
  const response = await fetch("/api/wishlist", {
    method: "POST",
    headers: { "content-type": "application/json", ...(session ? { "x-guest-session": session } : {}) },
    body: JSON.stringify({ productIds })
  });
  if (!response.ok) {
    const result = await response.json() as { message?: string };
    throw new Error(result.message ?? "Could not save wishlist.");
  }
}

export const useWishlistStore = create<WishlistState>()(persist((set, get) => ({
  productIds: [],
  error: null,
  toggle: async (productId) => {
    const current = get().productIds;
    const next = current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId];
    set({ productIds: next, error: null });
    try {
      if (current.includes(productId)) {
        const session = getGuestSession();
        const response = await fetch("/api/wishlist", {
          method: "DELETE",
          headers: { "content-type": "application/json", ...(session ? { "x-guest-session": session } : {}) },
          body: JSON.stringify({ productId })
        });
        if (!response.ok) throw new Error("Could not remove wishlist item.");
      } else {
        await saveWishlist([productId]);
      }
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not update wishlist." });
      return false;
    }
    return true;
  },
  remove: async (productId) => {
    const next = get().productIds.filter((id) => id !== productId);
    set({ productIds: next, error: null });
    try {
      const session = getGuestSession();
      const response = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "content-type": "application/json", ...(session ? { "x-guest-session": session } : {}) },
        body: JSON.stringify({ productId })
      });
      if (!response.ok) throw new Error("Could not remove wishlist item.");
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not remove wishlist item." });
    }
  },
  sync: async () => {
    set({ error: null });
    const client = createClient();
    if (!client) return;
    const { data, error } = await client.auth.getSession();
    if (error) {
      set({ error: error.message });
      return;
    }
    if (!data.session?.user) return;
    try {
      await saveWishlist(get().productIds);
      const response = await fetch("/api/wishlist");
      if (!response.ok) throw new Error("Could not load account wishlist.");
      const result = await response.json() as { productIds: string[] };
      set({ productIds: [...new Set([...get().productIds, ...result.productIds])], error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not sync account wishlist." });
    }
  }
}), {
  name: "blush-wishlist",
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({ productIds: state.productIds }),
  merge: (persisted, current) => {
    const saved = persisted as { productIds?: unknown };
    const productIds = Array.isArray(saved.productIds) && saved.productIds.every((id) => typeof id === "string")
      ? saved.productIds as string[]
      : [];
    return { ...current, productIds };
  }
}));

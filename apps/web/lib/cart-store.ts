"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createClient } from "@/lib/supabase/client";

export type CartItem = {
  id: string;
  variantId: string;
  quantity: number;
  name: string;
  nameSw: string | null;
  slug: string;
  color: string | null;
  size: string | null;
  image: string | null;
  unitPrice: number;
  stock: number;
};

type CartSnapshot = { items: CartItem[]; subtotal: number; itemCount: number };
type CartState = CartSnapshot & {
  drawerOpen: boolean;
  busy: boolean;
  error: string | null;
  sync: () => Promise<void>;
  add: (variantId: string, quantity: number, expectedPrice?: number) => Promise<boolean>;
  setQuantity: (variantId: string, quantity: number) => Promise<boolean>;
  remove: (variantId: string) => Promise<boolean>;
  setError: (message: string) => void;
  open: () => void;
  close: () => void;
  clearError: () => void;
};

const emptyCart: CartSnapshot = { items: [], subtotal: 0, itemCount: 0 };

export function getGuestSession() {
  if (typeof window === "undefined") return null;
  const key = "blush-guest-session";
  let value = localStorage.getItem(key);
  if (!value) {
    value = crypto.randomUUID();
    localStorage.setItem(key, value);
  }
  return value;
}

async function requestCart(body?: Record<string, string | number>) {
  const session = getGuestSession();
  const response = await fetch("/api/cart", {
    method: body ? "POST" : "GET",
    headers: {
      ...(session ? { "x-guest-session": session } : {}),
      ...(body ? { "content-type": "application/json" } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const result = await response.json() as CartSnapshot & { message?: string };
  if (!response.ok) throw new Error(result.message ?? "Cart request failed.");
  return result;
}

export const useCartStore = create<CartState>()(persist((set) => ({
  ...emptyCart,
  drawerOpen: false,
  busy: false,
  error: null,
  sync: async () => {
    try {
      const session = getGuestSession();
      const client = createClient();
      const { data: sessionData, error: userError } = client ? await client.auth.getSession() : { data: { session: null }, error: null };
      if (userError) throw userError;
      if (sessionData.session?.user && session) {
        const response = await fetch("/api/cart/merge", { method: "POST", headers: { "x-guest-session": session } });
        if (!response.ok) {
          const result = await response.json() as { message?: string };
          throw new Error(result.message ?? "Could not merge guest cart.");
        }
      }
      const cart = await requestCart();
      set({ ...cart, error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "Could not load cart." });
    }
  },
  add: async (variantId, quantity, expectedPrice) => {
    set({ busy: true, error: null });
    try {
      const cart = await requestCart({ action: "add", variantId, quantity, ...(expectedPrice !== undefined ? { expectedPrice } : {}) });
      set({ ...cart, busy: false, drawerOpen: true });
      return true;
    } catch (error) {
      set({ busy: false, error: error instanceof Error ? error.message : "Could not add item." });
      return false;
    }
  },
  setQuantity: async (variantId, quantity) => {
    set({ busy: true, error: null });
    try {
      const cart = await requestCart({ action: "set", variantId, quantity });
      set({ ...cart, busy: false });
      return true;
    } catch (error) {
      set({ busy: false, error: error instanceof Error ? error.message : "Could not update quantity." });
      return false;
    }
  },
  remove: async (variantId) => {
    set({ busy: true, error: null });
    try {
      const cart = await requestCart({ action: "remove", variantId });
      set({ ...cart, busy: false });
      return true;
    } catch (error) {
      set({ busy: false, error: error instanceof Error ? error.message : "Could not remove item." });
      return false;
    }
  },
  setError: (message) => set({ error: message }),
  open: () => set({ drawerOpen: true }),
  close: () => set({ drawerOpen: false }),
  clearError: () => set({ error: null })
}), {
  name: "blush-cart",
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({ items: state.items, subtotal: state.subtotal, itemCount: state.itemCount })
}));

"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatTzs } from "@blush/utils";
import { useWishlistStore } from "@/lib/wishlist-store";
import { getGuestSession, useCartStore } from "@/lib/cart-store";

export type Product = {
  id:string;
  name:string;
  name_sw:string|null;
  slug:string;
  base_price_tzs:number;
  compare_at_price_tzs:number|null;
  is_new_arrival:boolean;
  is_best_seller:boolean;
  product_images:{ url:string }[];
};

export function ProductCard({ product, locale, priority = false }: { product:Product; locale:"en"|"sw"; priority?: boolean }) {
  const t = useTranslations("status");
  const commerce = useTranslations("commerce");
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const wishlistError = useWishlistStore((state) => state.error);
  const addToCart = useCartStore((state) => state.add);
  const setCartError = useCartStore((state) => state.setError);
  const image = product.product_images?.[0]?.url;
  const hover = product.product_images?.[1]?.url ?? image;
  const name = locale==="sw" && product.name_sw ? product.name_sw : product.name;
  async function quickAdd() {
    try {
      const session = getGuestSession();
      const response = await fetch("/api/cart/quick-add", {
        method: "POST",
        headers: { "content-type": "application/json", ...(session ? { "x-guest-session": session } : {}) },
        body: JSON.stringify({ productId: product.id })
      });
      const result = await response.json() as { variantId?: string; price?: number; message?: string };
      if (!response.ok || !result.variantId) throw new Error(commerce("quickAddFailed"));
      await addToCart(result.variantId, 1, result.price);
    } catch (error) {
      setCartError(error instanceof Error ? error.message : commerce("quickAddFailed"));
    }
  }
  return (
    <article className="product-card">
      <div className="product-image-wrapper">
        <Link className="product-image" href={`/product/${product.slug}`} aria-label={name}>
          {image ? <>
            <Image src={image} alt={name} fill priority={priority} sizes="(max-width:768px) 50vw, (max-width:1280px) 33vw, 25vw" />
            {hover && <Image className="hover-image" alt="" fill sizes="(max-width:768px) 50vw, (max-width:1280px) 33vw, 25vw" src={hover} />}
          </> : <div className="image-fallback" />}
          <div className="product-badges">{product.is_new_arrival && <span>{t("new")}</span>}{product.is_best_seller && <span>{t("bestSeller")}</span>}</div>
        </Link>
        <button type="button" className="wishlist-button" aria-label={wishlistIds.includes(product.id) ? commerce("removeWishlist") : commerce("addWishlist")} aria-pressed={wishlistIds.includes(product.id)} onClick={() => {
          void toggleWishlist(product.id);
        }}>{wishlistIds.includes(product.id) ? "♥" : "♡"}</button>
        {wishlistError && <span className="sr-only" role="status">{wishlistError}</span>}
      </div>
      <div className="product-meta"><div><h3>{name}</h3><p><strong>{formatTzs(product.base_price_tzs)}</strong>{product.compare_at_price_tzs && <del>{formatTzs(product.compare_at_price_tzs)}</del>}</p></div><button type="button" className="quick-add" aria-label={commerce("quickAdd", { name })} onClick={() => void quickAdd()}>+</button></div>
    </article>
  );
}

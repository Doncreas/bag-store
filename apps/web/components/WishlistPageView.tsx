"use client";

import Link from "next/link";
import { useLocale } from "@/app/providers";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { ProductCard, type Product } from "@/components/ProductCard";
import { useWishlistStore } from "@/lib/wishlist-store";
import { useCartStore } from "@/lib/cart-store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

type WishlistProduct = Product & {
  product_variants: Array<{ id: string; stock_quantity: number; price_tzs: number | null }>;
};

export function WishlistPageView() {
  const t = useTranslations("wishlistPage");
  const { locale } = useLocale();
  const productIds = useWishlistStore((state) => state.productIds);
  const remove = useWishlistStore((state) => state.remove);
  const wishlistError = useWishlistStore((state) => state.error);
  const addToCart = useCartStore((state) => state.add);
  const cartError = useCartStore((state) => state.error);
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (productIds.length === 0) {
      setProducts([]);
      return;
    }
    let active = true;
    fetch(`/api/wishlist?ids=${encodeURIComponent(productIds.join(","))}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(t("loadFailed"));
        return await response.json() as { products: WishlistProduct[] };
      })
      .then((result) => {
        if (active) setProducts(result.products);
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : t("loadFailed")));
    return () => { active = false; };
  }, [productIds, t]);

  return (
    <>
    <Navbar/>
    <main className="wishlist-page ui-container">
      <p className="eyebrow">{t("eyebrow")}</p><h1>{t("title")}</h1>
      {error && <p role="alert">{error}</p>}
      {wishlistError && <p role="alert">{wishlistError}</p>}
      {products.length === 0 ? <section className="empty-state"><h2>{t("empty")}</h2><p>{t("emptyText")}</p><Link className="ui-button ui-button-primary" href="/shop">{t("shopBags")}</Link></section> :
        <div className="wishlist-grid">{products.map((product) => {
          const variant = product.product_variants.find((item) => item.stock_quantity > 0);
          return <article className="wishlist-item" key={product.id}>
            <ProductCard product={product} locale={locale}/>
            <div className="wishlist-item-actions"><button type="button" onClick={() => void remove(product.id)}>{t("remove")}</button><button type="button" disabled={!variant} onClick={() => variant && void addToCart(variant.id, 1, variant.price_tzs ?? product.base_price_tzs)}>{variant ? t("moveToBag") : t("soldOut")}</button></div>
          </article>;
        })}</div>}
      {cartError && <p className="wishlist-feedback" role="status">{cartError}</p>}
    </main>
    <Footer/>
    </>
  );
}

"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLocale } from "../app/providers";
import { useCallback, useEffect, useState } from "react";
import { SearchDialog } from "@/components/SearchDialog";
import { CartDrawer } from "@/components/CartDrawer";
import { useCartStore } from "@/lib/cart-store";
import { useWishlistStore } from "@/lib/wishlist-store";
import { createClient } from "@/lib/supabase/client";

export function Navbar() {
  const t = useTranslations("shell");
  const { locale,setLocale } = useLocale();
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const itemCount = useCartStore((state) => state.itemCount);
  const syncCart = useCartStore((state) => state.sync);
  const syncWishlist = useWishlistStore((state) => state.sync);

  useEffect(() => {
    void syncCart();
    void syncWishlist();
    const client = createClient();
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || (event === "TOKEN_REFRESHED" && session)) {
        void syncCart();
        void syncWishlist();
      }
    });
    return () => subscription.unsubscribe();
  }, [syncCart, syncWishlist]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner ui-container">
          <button className="nav-icon nav-mobile" type="button" aria-label={t("menu")}><span /><span /><span /></button>
          <Link className="brand" href="/" aria-label="Blush Luxe home">BLUSH LUXE</Link>
          <nav className="desktop-nav" aria-label="Primary">
            <Link href="/shop">{t("shop")}</Link>
            <Link href="/shop?new=1">{t("newArrivals")}</Link>
          </nav>
          <div className="nav-actions">
            <button type="button" className="nav-icon" aria-label={t("search")} onClick={() => setSearchOpen(true)}>⌕</button>
            <Link href="/wishlist" className="nav-icon" aria-label={t("wishlist")}>♡</Link>
            <Link className="nav-icon" href="/cart" aria-label={`${t("bag")}, ${itemCount}`}>▢<span className="bag-count" aria-live="polite">{itemCount}</span></Link>
            <button type="button" className="language" aria-label={t("language")} onClick={() => setLocale(locale==="en"?"sw":"en")}>{locale==="en"?"SW":"EN"}</button>
          </div>
        </div>
      </header>
      <nav className="mobile-tabs" aria-label="Mobile">
        <Link href="/">⌂<span>{t("home")}</span></Link>
        <Link href="/shop">◫<span>{t("shop")}</span></Link>
        <Link href="/wishlist">♡<span>{t("wishlist")}</span></Link>
        <Link href="/cart">▢<span>{t("bag")}</span>{itemCount > 0 && <span className="mobile-cart-count" aria-live="polite">{itemCount}</span>}</Link>
        <Link href="/login">○<span>{t("account")}</span></Link>
      </nav>
      <SearchDialog open={searchOpen} onClose={closeSearch} />
      <CartDrawer />
    </>
  );
}

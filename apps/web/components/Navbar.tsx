"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLocale } from "../app/providers";

export function Navbar() {
  const t = useTranslations("shell");
  const { locale,setLocale } = useLocale();
  return (
    <>
      <header className="navbar">
        <div className="navbar-inner ui-container">
          <button className="nav-icon nav-mobile" type="button" aria-label={t("menu")}><span /><span /><span /></button>
          <Link className="brand" href="/" aria-label="Blush Luxe home">BLUSH LUXE</Link>
          <nav className="desktop-nav" aria-label="Primary">
            <Link href="/#shop">{t("shop")}</Link>
            <Link href="/#new-arrivals">{t("shop")}</Link>
          </nav>
          <div className="nav-actions">
            <button type="button" className="nav-icon" aria-label={t("search")}>⌕</button>
            <button type="button" className="nav-icon" aria-label={t("wishlist")}>♡</button>
            <Link className="nav-icon" href="/cart" aria-label={t("bag")}>▢<span className="bag-count">0</span></Link>
            <button type="button" className="language" aria-label={t("language")} onClick={() => setLocale(locale==="en"?"sw":"en")}>{locale==="en"?"SW":"EN"}</button>
          </div>
        </div>
      </header>
      <nav className="mobile-tabs" aria-label="Mobile">
        <Link href="/">⌂<span>{t("home")}</span></Link>
        <Link href="/#shop">◫<span>{t("shop")}</span></Link>
        <Link href="/wishlist">♡<span>{t("wishlist")}</span></Link>
        <Link href="/cart">▢<span>{t("bag")}</span></Link>
        <Link href="/login">○<span>{t("account")}</span></Link>
      </nav>
    </>
  );
}

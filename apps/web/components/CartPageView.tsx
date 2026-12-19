"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/app/providers";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { formatTzs, FREE_DELIVERY_THRESHOLD_TZS } from "@blush/utils";
import { useCartStore } from "@/lib/cart-store";
import { ProductCard } from "@/components/ProductCard";
import type { CatalogProduct } from "@/lib/catalog";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export function CartPageView({ recommendations }: { recommendations: CatalogProduct[] }) {
  const t = useTranslations("cart");
  const { locale } = useLocale();
  const { items, subtotal, error, sync, setQuantity, remove } = useCartStore();
  const [coupon, setCoupon] = useState("");
  const [orderNote, setOrderNote] = useState("");
  useEffect(() => {
    void sync();
    setOrderNote(localStorage.getItem("blush-order-note") ?? "");
  }, [sync]);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD_TZS - subtotal);

  return (
    <>
    <Navbar/>
    <main className="cart-page ui-container">
      <p className="eyebrow">{t("eyebrow")}</p><h1>{t("yourBag")}</h1>
      {error && <p role="alert">{error}</p>}
      {items.length === 0 ? <section className="cart-empty"><h2>{t("empty")}</h2><p>{t("emptyText")}</p><Link className="ui-button ui-button-primary" href="/shop">{t("continueShopping")}</Link>
        {recommendations.length > 0 && <div className="cart-recommendations"><h2>{t("recommendations")}</h2><div className="product-grid">{recommendations.map((product) => <ProductCard key={product.id} product={product} locale={locale}/>)}</div></div>}
      </section> : <div className="cart-page-layout">
        <section className="cart-page-lines" aria-label={t("yourBag")}>{items.map((item) => <article className="cart-page-line" key={item.variantId}>
          <Link href={`/product/${item.slug}`} className="cart-page-image">{item.image ? <Image src={item.image} alt="" fill sizes="(max-width: 700px) 25vw, 150px"/> : <span className="cart-line-placeholder"/>}</Link>
          <div className="cart-page-copy"><h2><Link href={`/product/${item.slug}`}>{locale === "sw" && item.nameSw ? item.nameSw : item.name}</Link></h2><p>{[item.color, item.size].filter(Boolean).join(" / ")}</p><p>{formatTzs(item.unitPrice, locale === "sw" ? "sw-TZ" : "en-TZ")}</p>
            <div className="cart-line-actions"><button type="button" aria-label={t("decreaseQuantity")} disabled={item.quantity <= 1} onClick={() => void setQuantity(item.variantId, item.quantity - 1)}>−</button><span>{item.quantity}</span><button type="button" aria-label={t("increaseQuantity")} disabled={item.quantity >= item.stock} onClick={() => void setQuantity(item.variantId, item.quantity + 1)}>+</button><button type="button" className="cart-remove" onClick={() => void remove(item.variantId)}>{t("remove")}</button></div>
          </div>
          <strong>{formatTzs(item.unitPrice * item.quantity, locale === "sw" ? "sw-TZ" : "en-TZ")}</strong>
        </article>)}</section>
        <aside className="cart-summary"><p className="delivery-progress">{remaining ? t("freeDeliveryProgress", { amount: formatTzs(remaining, locale === "sw" ? "sw-TZ" : "en-TZ") }) : t("freeDeliveryUnlocked")}</p><div className="delivery-progress-track" role="progressbar" aria-valuenow={Math.min(100, Math.round(subtotal / FREE_DELIVERY_THRESHOLD_TZS * 100))} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${Math.min(100, subtotal / FREE_DELIVERY_THRESHOLD_TZS * 100)}%` }}/></div>
          <label>{t("coupon")}<div className="coupon-input"><input value={coupon} onChange={(event) => setCoupon(event.target.value)} /><button type="button" disabled={!coupon.trim()}>{t("apply")}</button></div></label><p className="coupon-note">{t("couponPhaseNote")}</p>
          <label>{t("orderNote")}<textarea maxLength={500} value={orderNote} onChange={(event) => {
            setOrderNote(event.target.value);
            localStorage.setItem("blush-order-note", event.target.value);
          }}/></label>
          <p className="cart-subtotal">{t("subtotal")}<strong>{formatTzs(subtotal, locale === "sw" ? "sw-TZ" : "en-TZ")}</strong></p><p className="cart-delivery-note">{t("deliveryCalculatedLater")}</p><Link className="ui-button ui-button-primary checkout-button" href="/checkout">{t("checkout")}</Link>
        </aside>
      </div>}
    </main>
    <Footer/>
    </>
  );
}

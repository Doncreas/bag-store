"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/app/providers";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { formatTzs, FREE_DELIVERY_THRESHOLD_TZS } from "@blush/utils";
import { useCartStore } from "@/lib/cart-store";

export function CartDrawer() {
  const t = useTranslations("cart");
  const { locale } = useLocale();
  const { items, subtotal, drawerOpen, error, close, setQuantity, remove } = useCartStore();
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    drawerRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>("button,a[href],input");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      previousFocus?.focus();
    };
  }, [drawerOpen, close]);

  if (!drawerOpen) return null;
  const progress = Math.min(100, Math.round(subtotal / FREE_DELIVERY_THRESHOLD_TZS * 100));
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD_TZS - subtotal);

  return (
    <div className="cart-drawer-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) close();
    }}>
      <aside ref={drawerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" className="cart-drawer">
        <div className="cart-drawer-heading"><h2 id="cart-drawer-title">{t("yourBag")}</h2><button type="button" aria-label={t("close")} onClick={close}>×</button></div>
        <p className="delivery-progress">{remaining ? t("freeDeliveryProgress", { amount: formatTzs(remaining, locale === "sw" ? "sw-TZ" : "en-TZ") }) : t("freeDeliveryUnlocked")}</p>
        <div className="delivery-progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${progress}%` }} /></div>
        {error && <p role="alert">{error}</p>}
        {items.length ? <div className="cart-drawer-items">{items.map((item) => <article key={item.variantId} className="cart-line">
          {item.image ? <Image src={item.image} alt="" width={72} height={90} sizes="72px" /> : <span className="cart-line-placeholder" />}
          <div className="cart-line-copy"><Link href={`/product/${item.slug}`} onClick={close}>{locale === "sw" && item.nameSw ? item.nameSw : item.name}</Link><small>{[item.color, item.size].filter(Boolean).join(" / ")}</small><strong>{formatTzs(item.unitPrice, locale === "sw" ? "sw-TZ" : "en-TZ")}</strong>
            <div className="cart-line-actions"><button type="button" aria-label={t("decreaseQuantity")} disabled={item.quantity <= 1} onClick={() => void setQuantity(item.variantId, item.quantity - 1)}>−</button><span>{item.quantity}</span><button type="button" aria-label={t("increaseQuantity")} disabled={item.quantity >= item.stock} onClick={() => void setQuantity(item.variantId, item.quantity + 1)}>+</button><button type="button" className="cart-remove" onClick={() => void remove(item.variantId)}>{t("remove")}</button></div>
          </div>
          <strong>{formatTzs(item.unitPrice * item.quantity, locale === "sw" ? "sw-TZ" : "en-TZ")}</strong>
        </article>)}</div> : <p className="cart-empty-message">{t("empty")}</p>}
        <div className="cart-drawer-footer"><p>{t("subtotal")} <strong>{formatTzs(subtotal, locale === "sw" ? "sw-TZ" : "en-TZ")}</strong></p><Link className="ui-button ui-button-primary" href="/cart" onClick={close}>{t("viewCart")}</Link></div>
      </aside>
    </div>
  );
}

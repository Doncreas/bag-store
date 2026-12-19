"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/app/providers";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { formatTzs, calculateDiscountPercent } from "@blush/utils";
import type { ProductDetail } from "@/lib/product";
import type { CatalogProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { useWishlistStore } from "@/lib/wishlist-store";
import { useCartStore } from "@/lib/cart-store";

export function ProductExperience({ product, related, deliveryZones, initialColor, initialSize }: { product: ProductDetail; related: CatalogProduct[]; deliveryZones: Array<{ name: string; regions: string[]; fee_tzs: number; estimated_days: number }>; initialColor?: string; initialSize?: string }) {
  const t = useTranslations("product");
  const { locale } = useLocale();
  const addToCart = useCartStore((state) => state.add);
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const toggleWishlist = useWishlistStore((state) => state.toggle);
  const wishlistError = useWishlistStore((state) => state.error);
  const variants = product.product_variants;
  const colors = [...new Map(variants.filter((variant) => variant.color_name).map((variant) => [variant.color_name, variant])).values()];
  const sizes = [...new Set(variants.map((variant) => variant.size).filter((size): size is string => Boolean(size)))];
  const [selectedColor, setSelectedColor] = useState<string | null>(initialColor && colors.some((variant) => variant.color_name === initialColor) ? initialColor : colors[0]?.color_name ?? null);
  const [selectedSize, setSelectedSize] = useState<string | null>(initialSize && sizes.includes(initialSize) ? initialSize : sizes[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [recentlyViewed, setRecentlyViewed] = useState<CatalogProduct[]>([]);

  const selectedVariant = variants.find((variant) =>
    (!selectedColor || variant.color_name === selectedColor) && (!selectedSize || variant.size === selectedSize)
  ) ?? variants.find((variant) => !selectedColor || variant.color_name === selectedColor) ?? variants[0];
  const gallery = useMemo(() => {
    if (!selectedVariant) return product.product_images;
    const colorVariantIds = variants.filter((variant) => variant.color_name === selectedColor).map((variant) => variant.id);
    const variantImages = product.product_images.filter((image) => image.variant_id && colorVariantIds.includes(image.variant_id));
    return variantImages.length ? variantImages : product.product_images.filter((image) => !image.variant_id).concat(product.product_images.filter((image) => image.variant_id));
  }, [product.product_images, selectedColor, selectedVariant, variants]);
  const activeImage = gallery[imageIndex] ?? gallery[0];
  const availableSizes = variants.filter((variant) => !selectedColor || variant.color_name === selectedColor);
  const stock = selectedVariant?.stock_quantity ?? 0;
  const price = selectedVariant?.price_tzs ?? product.base_price_tzs;
  const name = locale === "sw" && product.name_sw ? product.name_sw : product.name;
  const description = locale === "sw" && product.description_sw ? product.description_sw : product.description;
  const discount = calculateDiscountPercent(price, product.compare_at_price_tzs);
  const stockMessage = stock === 0 ? t("outOfStock") : stock <= (selectedVariant?.low_stock_threshold ?? 3) ? t("onlyLeft", { count: stock }) : t("inStock");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("blush-recently-viewed") ?? "[]") as unknown;
    const viewed = Array.isArray(saved) && saved.every((item) => typeof item === "string") ? saved as string[] : [];
    const previous = viewed.filter((slug) => slug !== product.slug).slice(0, 4);
    localStorage.setItem("blush-recently-viewed", JSON.stringify([product.slug, ...viewed.filter((slug) => slug !== product.slug)].slice(0, 10)));
    if (previous.length > 0) {
      fetch(`/api/products?slugs=${encodeURIComponent(previous.join(","))}`)
        .then(async (response) => {
          if (!response.ok) throw new Error(t("recentlyViewedFailed"));
          return await response.json() as { products: CatalogProduct[] };
        })
        .then((result) => setRecentlyViewed(result.products))
        .catch((cause: unknown) => setMessage(cause instanceof Error ? cause.message : t("recentlyViewedFailed")));
    }
  }, [product.slug, t]);

  function chooseColor(color: string | null) {
    setSelectedColor(color);
    setImageIndex(0);
    const matching = variants.find((variant) => variant.color_name === color && (!selectedSize || variant.size === selectedSize));
    if (!matching) setSelectedSize(variants.find((variant) => variant.color_name === color)?.size ?? null);
    const next = new URL(window.location.href);
    if (color) next.searchParams.set("color", color);
    else next.searchParams.delete("color");
    window.history.replaceState(null, "", next);
  }

  function chooseSize(size: string) {
    setSelectedSize(size);
    const next = new URL(window.location.href);
    next.searchParams.set("size", size);
    window.history.replaceState(null, "", next);
  }

  async function addToBag() {
    if (!selectedVariant || stock < quantity) return;
    const success = await addToCart(selectedVariant.id, quantity, price);
    if (success) setMessage(t("addedToBag"));
  }

  async function shareProduct() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: name, url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage(t("linkCopied"));
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") setMessage(t("shareFailed"));
    }
  }

  function handleWishlist() {
    const saved = wishlistIds.includes(product.id);
    void toggleWishlist(product.id).then((success) => setMessage(success ? (saved ? t("removedFromWishlist") : t("savedToWishlist")) : wishlistError ?? t("wishlistFailed")));
  }

  return (
    <main className="product-page ui-container">
      <nav className="breadcrumbs" aria-label={t("breadcrumbs")}><Link href="/">{t("home")}</Link><span>/</span><Link href="/shop">{t("shop")}</Link><span>/</span><span aria-current="page">{name}</span></nav>
      <div className="product-detail-layout">
        <section className="product-gallery" aria-label={t("gallery")}>
          <div className="product-gallery-main" onTouchStart={(event) => {
            const startX = event.touches[0]?.clientX;
            event.currentTarget.dataset.touchStart = String(startX ?? 0);
          }} onTouchEnd={(event) => {
            const startX = Number(event.currentTarget.dataset.touchStart ?? 0);
            const endX = event.changedTouches[0]?.clientX ?? startX;
            if (Math.abs(endX - startX) > 40) setImageIndex((current) => Math.max(0, Math.min(gallery.length - 1, current + (endX < startX ? 1 : -1))));
          }}>
            {activeImage ? <Image src={activeImage.url} alt={activeImage.alt_text ?? name} fill priority sizes="(max-width: 900px) 100vw, 55vw" onClick={() => setLightboxOpen(true)} /> : <div className="image-fallback" />}
            {discount > 0 && <span className="sale-badge">{t("salePercent", { percent: discount })}</span>}
          </div>
          <div className="product-thumbnails">{gallery.map((image, index) => <button key={image.id} type="button" aria-label={t("viewImage", { number: index + 1 })} aria-pressed={index === imageIndex} onClick={() => setImageIndex(index)}><Image src={image.url} alt="" fill sizes="72px" /></button>)}</div>
        </section>
        <section className="product-purchase">
          <p className="eyebrow">{product.brand ?? "Blush Luxe"}</p>
          <h1>{name}</h1>
          <div className="product-price"><strong>{formatTzs(price, locale === "sw" ? "sw-TZ" : "en-TZ")}</strong>{product.compare_at_price_tzs && product.compare_at_price_tzs > price ? <del>{formatTzs(product.compare_at_price_tzs, locale === "sw" ? "sw-TZ" : "en-TZ")}</del> : null}</div>
          <p className="rating-placeholder" aria-label={t("ratingPlaceholder")}>★★★★★ <span>{t("ratingPlaceholder")}</span></p>
          <p className="stock-status" aria-live="polite">{stockMessage}</p>
          {colors.length > 0 && <fieldset className="variant-group"><legend>{t("colorLabel")}: {selectedColor}</legend><div className="variant-swatches">          {colors.map((variant) => <button type="button" key={variant.color_name} aria-label={variant.color_name ?? t("colorLabel")} aria-pressed={selectedColor === variant.color_name} onClick={() => chooseColor(variant.color_name)} style={{ "--swatch-color": variant.color_hex ?? "var(--muted)" } as CSSProperties} />)}</div></fieldset>}
          {sizes.length > 0 && <fieldset className="variant-group"><legend>{t("sizeLabel")}</legend><div className="variant-sizes">{sizes.map((size) => {
            const sizeVariant = availableSizes.find((variant) => variant.size === size);
            const disabled = !sizeVariant || sizeVariant.stock_quantity <= 0;
            return <button type="button" key={size} disabled={disabled} aria-pressed={selectedSize === size} onClick={() => chooseSize(size)}>{size}</button>;
          })}</div></fieldset>}
          <div className="product-quantity"><span>{t("quantity")}</span><div><button type="button" aria-label={t("decreaseQuantity")} disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><span aria-live="polite">{quantity}</span><button type="button" aria-label={t("increaseQuantity")} disabled={quantity >= stock} onClick={() => setQuantity((value) => Math.min(stock, value + 1))}>+</button></div></div>
          <div className="product-actions"><button type="button" className="ui-button ui-button-primary" disabled={!selectedVariant || stock <= 0} onClick={addToBag}>{t("addToBag")}</button><button type="button" className="wishlist-button product-wishlist" aria-label={wishlistIds.includes(product.id) ? t("removeWishlist") : t("saveWishlist")} aria-pressed={wishlistIds.includes(product.id)} onClick={handleWishlist}>{wishlistIds.includes(product.id) ? "♥" : "♡"}</button><button type="button" className="ui-button ui-button-secondary" onClick={shareProduct}>{t("share")}</button></div>
          <a className="whatsapp product-whatsapp" href={`https://wa.me/?text=${encodeURIComponent(`${name} ${(process.env.NEXT_PUBLIC_SITE_URL ?? "")}/product/${product.slug}`)}`} target="_blank" rel="noreferrer">{t("askWhatsApp")}</a>
          {message && <p role="status" className="product-status-message">{message}</p>}
          <div className="product-accordions">
            <details open><summary>{t("details")}</summary><p>{description}</p></details>
            <details><summary>{t("materialsCare")}</summary><p>{product.material ?? t("materialNotListed")}</p></details>
            <details><summary>{t("deliveryReturns")}</summary><p>{t("deliveryText")}</p>{deliveryZones.length > 0 && <ul className="delivery-zone-list">{deliveryZones.map((zone) => <li key={zone.name}>{zone.name}: {zone.regions.join(", ")} — {formatTzs(zone.fee_tzs, locale === "sw" ? "sw-TZ" : "en-TZ")} · {zone.estimated_days} {t("deliveryDays")}</li>)}</ul>}</details>
          </div>
        </section>
      </div>
      {related.length > 0 && <section className="section"><div className="section-heading"><h2>{t("completeLook")}</h2></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} locale={locale}/>)}</div></section>}
      {recentlyViewed.length > 0 && <section className="section recently-viewed"><div className="section-heading"><h2>{t("recentlyViewed")}</h2></div><div className="product-grid">{recentlyViewed.map((item) => <ProductCard key={item.id} product={item} locale={locale}/>)}</div></section>}
      {lightboxOpen && activeImage && <div className="product-lightbox" role="dialog" aria-modal="true" aria-label={t("gallery")} onClick={() => setLightboxOpen(false)}><button type="button" aria-label={t("close")} onClick={() => setLightboxOpen(false)}>×</button><Image src={activeImage.url} alt={activeImage.alt_text ?? name} fill sizes="100vw" priority /></div>}
      <div className="mobile-product-bar"><span>{formatTzs(price, locale === "sw" ? "sw-TZ" : "en-TZ")}</span><button type="button" className="ui-button ui-button-primary" disabled={!selectedVariant || stock <= 0} onClick={addToBag}>{t("addToBag")}</button></div>
    </main>
  );
}

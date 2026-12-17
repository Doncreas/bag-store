"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { formatTzs } from "@blush/utils";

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

export function ProductCard({ product, locale }: { product:Product; locale:"en"|"sw" }) {
  const t = useTranslations("status");
  const image = product.product_images?.[0]?.url;
  const hover = product.product_images?.[1]?.url ?? image;
  const name = locale==="sw" && product.name_sw ? product.name_sw : product.name;
  return (
    <article className="product-card">
      <a className="product-image" href={`/products/${product.slug}`} aria-label={name}>
        {image ? <>
          <Image src={image} alt={name} fill sizes="(max-width:768px) 50vw, (max-width:1280px) 33vw, 25vw" />
          {hover && <Image className="hover-image" src={hover} alt="" fill sizes="(max-width:768px) 50vw, (max-width:1280px) 33vw, 25vw" />}
        </> : <div className="image-fallback" />}
        <div className="product-badges">{product.is_new_arrival && <span>{t("new")}</span>}{product.is_best_seller && <span>{t("bestSeller")}</span>}</div>
        <button type="button" className="wishlist-button" aria-label={t("new")} onClick={(event)=>event.preventDefault()}>♡</button>
      </a>
      <div className="product-meta"><div><h3>{name}</h3><p><strong>{formatTzs(product.base_price_tzs)}</strong>{product.compare_at_price_tzs && <del>{formatTzs(product.compare_at_price_tzs)}</del>}</p></div><button type="button" className="quick-add" aria-label={`Add ${name}`}>+</button></div>
    </article>
  );
}

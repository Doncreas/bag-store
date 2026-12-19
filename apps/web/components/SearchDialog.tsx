"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/app/providers";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { formatTzs } from "@blush/utils";

type Suggestion = {
  id: string;
  slug: string;
  name: string;
  name_sw: string | null;
  price: number;
  image: string | null;
};

type CategorySuggestion = { name: string; name_sw: string | null; slug: string };

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("commerce");
  const { locale } = useLocale();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Suggestion[]>([]);
  const [categories, setCategories] = useState<CategorySuggestion[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const saved = JSON.parse(localStorage.getItem("blush-recent-searches") ?? "[]") as unknown;
    setRecent(Array.isArray(saved) && saved.every((value) => typeof value === "string") ? saved.slice(0, 5) : []);
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button,input,a[href]");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      previousFocus?.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const normalized = query.trim();
    setErrorMessage("");
    if (!normalized) {
      setProducts([]);
      setCategories([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(normalized)}`, { signal: controller.signal });
        if (!response.ok) {
          setErrorMessage(t("searchFailed"));
          return;
        }
        const result = await response.json() as { products: Suggestion[]; categories: CategorySuggestion[] };
        setProducts(result.products);
        setCategories(result.categories);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") setErrorMessage(t("searchFailed"));
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, t]);

  if (!open) return null;

  function remember(term: string) {
    const updated = [term, ...recent.filter((item) => item !== term)].slice(0, 5);
    localStorage.setItem("blush-recent-searches", JSON.stringify(updated));
  }

  const localized = (name: string, nameSw: string | null) => locale === "sw" && nameSw ? nameSw : name;

  return (
    <div className="search-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section ref={dialogRef} className="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-title">
        <div className="search-dialog-heading">
          <h2 id="search-title">{t("searchTitle")}</h2>
          <button type="button" aria-label={t("close")} onClick={onClose}>×</button>
        </div>
        <form action="/search" onSubmit={(event) => {
          event.preventDefault();
          remember(query.trim());
          window.location.assign(`/search?q=${encodeURIComponent(query.trim())}`);
        }}>
          <label className="sr-only" htmlFor="catalog-search">{t("searchLabel")}</label>
          <input ref={inputRef} id="catalog-search" name="q" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} autoComplete="off" />
          <button type="submit">{t("search")}</button>
        </form>
        {!query.trim() && recent.length > 0 && (
          <div className="search-recent"><h3>{t("recentSearches")}</h3>{recent.map((term) => <button key={term} type="button" onClick={() => setQuery(term)}>{term}</button>)}</div>
        )}
        {categories.length > 0 && <div className="search-category-suggestions"><h3>{t("categories")}</h3>{categories.map((category) => <Link key={category.slug} href={`/shop/${category.slug}`} onClick={onClose}>{localized(category.name, category.name_sw)}</Link>)}</div>}
        {products.length > 0 && <div className="search-product-suggestions" aria-live="polite">
          <h3>{t("products")}</h3>
          {products.map((product) => <Link key={product.id} href={`/product/${product.slug}`} onClick={() => {
            remember(query.trim());
            onClose();
          }}>
            {product.image ? <Image src={product.image} alt="" width={56} height={70} sizes="56px" /> : <span className="search-image-placeholder" />}
            <span>{localized(product.name, product.name_sw)}<small>{formatTzs(product.price, locale === "sw" ? "sw-TZ" : "en-TZ")}</small></span>
          </Link>)}
        </div>}
        {errorMessage && <p role="alert">{errorMessage}</p>}
        {query.trim() && !errorMessage && products.length === 0 && <p className="search-no-results" aria-live="polite">{t("searchNoSuggestions")}</p>}
      </section>
    </div>
  );
}

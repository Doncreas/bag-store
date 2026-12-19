"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { formatTzs } from "@blush/utils";
import type { CSSProperties } from "react";

type Props = {
  categories: Array<{ slug: string; name: string; name_sw: string | null }>;
  facets: { colors: Array<{ name: string; hex: string | null }>; sizes: string[]; materials: string[] };
  locale: "en" | "sw";
  resultCount: number;
};

const PRICE_MAX = 450000;
const FILTER_KEYS = new Set(["category", "min", "max", "color", "size", "material", "stock", "sale", "new", "sort"]);

export function CatalogControls({ categories, facets, locale, resultCount }: Props) {
  const t = useTranslations("commerce");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [desktopFilters, setDesktopFilters] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const params = new URLSearchParams(searchParams.toString());

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktopFilters(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (drawerRef.current) drawerRef.current.inert = !desktopFilters && !drawerOpen;
  }, [desktopFilters, drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    drawerRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>("button,select,input,a[href]");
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
  }, [drawerOpen]);

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  const active = [...searchParams.entries()].filter(([key]) => FILTER_KEYS.has(key));
  const controls = (
    <>
      <label>{t("category")}
        <select value={params.get("category") ?? ""} onChange={(event) => setFilter("category", event.target.value)}>
          <option value="">{t("allCategories")}</option>
          {categories.map((category) => <option value={category.slug} key={category.slug}>{locale === "sw" && category.name_sw ? category.name_sw : category.name}</option>)}
        </select>
      </label>
      <label>{t("priceRange")}
        <div className="price-filter-values"><span>{formatTzs(Number(params.get("min") ?? 0))}</span><span>{formatTzs(Number(params.get("max") ?? PRICE_MAX))}</span></div>
        <input aria-label={t("minimumPrice")} type="range" min="0" max={PRICE_MAX} step="5000" value={params.get("min") ?? "0"} onChange={(event) => setFilter("min", event.target.value === "0" ? "" : event.target.value)} />
        <input aria-label={t("maximumPrice")} type="range" min="0" max={PRICE_MAX} step="5000" value={params.get("max") ?? String(PRICE_MAX)} onChange={(event) => setFilter("max", event.target.value === String(PRICE_MAX) ? "" : event.target.value)} />
      </label>
      <fieldset className="catalog-color-filter"><legend>{t("color")}</legend><button type="button" className={`color-filter-chip ${!params.get("color") ? "is-selected" : ""}`} onClick={() => setFilter("color", "")}>{t("anyColor")}</button>
        {facets.colors.map((color) => <button type="button" key={color.name} className={`color-filter-swatch ${params.get("color") === color.name ? "is-selected" : ""}`} aria-label={color.name} aria-pressed={params.get("color") === color.name} onClick={() => setFilter("color", params.get("color") === color.name ? "" : color.name)}><span style={{ "--swatch-color": color.hex ?? "var(--muted)" } as CSSProperties}/>{color.name}</button>)}
      </fieldset>
      <label>{t("size")}
        <select value={params.get("size") ?? ""} onChange={(event) => setFilter("size", event.target.value)}>
          <option value="">{t("anySize")}</option>{facets.sizes.map((size) => <option key={size}>{size}</option>)}
        </select>
      </label>
      <label>{t("material")}
        <select value={params.get("material") ?? ""} onChange={(event) => setFilter("material", event.target.value)}>
          <option value="">{t("anyMaterial")}</option>{facets.materials.map((material) => <option key={material}>{material}</option>)}
        </select>
      </label>
      <div className="filter-checks">
        <label><input type="checkbox" checked={params.get("stock") === "1"} onChange={(event) => setFilter("stock", event.target.checked ? "1" : "")}/>{t("inStockOnly")}</label>
        <label><input type="checkbox" checked={params.get("sale") === "1"} onChange={(event) => setFilter("sale", event.target.checked ? "1" : "")}/>{t("onSale")}</label>
        <label><input type="checkbox" checked={params.get("new") === "1"} onChange={(event) => setFilter("new", event.target.checked ? "1" : "")}/>{t("newArrivals")}</label>
      </div>
    </>
  );

  return (
    <div className="catalog-controls">
      <div className="catalog-toolbar">
        <p aria-live="polite">{t("resultCount", { count: resultCount })}</p>
        <label className="sort-control">{t("sortBy")}
          <select value={params.get("sort") ?? "newest"} onChange={(event) => setFilter("sort", event.target.value === "newest" ? "" : event.target.value)}>
            <option value="newest">{t("newest")}</option><option value="price_asc">{t("priceLowHigh")}</option><option value="price_desc">{t("priceHighLow")}</option><option value="best_sellers">{t("bestSellers")}</option><option value="name">{t("name")}</option>
          </select>
        </label>
        <button type="button" className="filter-open" onClick={() => setDrawerOpen(true)}>{t("filters")}</button>
      </div>
      {active.length > 0 && <div className="filter-chips">
        {active.map(([key, value]) => <button type="button" key={key} onClick={() => setFilter(key, "")}>{t(`filterNames.${key}`)}: {value} ×</button>)}
        <button type="button" className="clear-filters" onClick={() => {
          const query = searchParams.get("q");
          router.push(query ? `${pathname}?q=${encodeURIComponent(query)}` : pathname);
        }}>{t("clearAll")}</button>
      </div>}
      <aside ref={drawerRef} tabIndex={-1} role={drawerOpen ? "dialog" : undefined} aria-modal={drawerOpen || undefined} aria-hidden={!desktopFilters && !drawerOpen} aria-label={t("filters")} className={`filter-sidebar ${drawerOpen ? "is-open" : ""}`}>
        <div className="filter-drawer-heading"><h2>{t("filters")}</h2><button type="button" onClick={() => setDrawerOpen(false)} aria-label={t("close")}>×</button></div>
        {controls}
      </aside>
      {drawerOpen && <button className="filter-backdrop" type="button" aria-label={t("close")} onClick={() => setDrawerOpen(false)} />}
    </div>
  );
}

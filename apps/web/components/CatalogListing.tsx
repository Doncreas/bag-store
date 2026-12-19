import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { Container } from "@blush/ui";
import { CatalogControls } from "@/components/CatalogControls";
import { ProductCard } from "@/components/ProductCard";
import { getCatalogFacets, getCatalogProducts } from "@/lib/catalog";
import { createPublicClient } from "@/lib/supabase/server";
import { parseCatalogFilters } from "@blush/utils";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

type SearchParams = Record<string, string | string[] | undefined>;

export async function CatalogListing({ searchParams, categorySlug, collectionSlug, searchQuery }: { searchParams: SearchParams; categorySlug?: string; collectionSlug?: string; searchQuery?: string }) {
  const t = await getTranslations("commerce");
  const locale = cookies().get("NEXT_LOCALE")?.value === "sw" ? "sw" : "en";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) if (typeof value === "string") params.set(key, value);
  const filters = parseCatalogFilters(params);
  if (categorySlug) filters.category = categorySlug;
  const [{ products, count, page }, facets, supabase] = await Promise.all([
    getCatalogProducts(filters, collectionSlug, searchQuery),
    getCatalogFacets(),
    Promise.resolve(createPublicClient())
  ]);
  const [{ data: categories }, categoryRecord, collectionRecord] = await Promise.all([
    supabase ? supabase.from("categories").select("slug,name,name_sw").eq("is_active", true).order("sort_order") : Promise.resolve({ data: [] }),
    categorySlug && supabase ? supabase.from("categories").select("name,name_sw,slug").eq("slug", categorySlug).maybeSingle() : Promise.resolve({ data: null }),
    collectionSlug && supabase ? supabase.from("collections").select("name,name_sw,slug").eq("slug", collectionSlug).maybeSingle() : Promise.resolve({ data: null })
  ]);
  const title = collectionRecord.data
    ? (locale === "sw" && collectionRecord.data.name_sw ? collectionRecord.data.name_sw : collectionRecord.data.name)
    : categoryRecord.data
      ? (locale === "sw" && categoryRecord.data.name_sw ? categoryRecord.data.name_sw : categoryRecord.data.name)
      : searchQuery
        ? t("searchResults", { query: searchQuery })
        : typeof searchQuery === "string"
          ? t("searchTitle")
          : t("allBags");
  const popular = typeof searchQuery === "string" && products.length === 0
    ? (await getCatalogProducts({ sort: "best_sellers", page: 1 })).products.slice(0, 4)
    : [];
  const pageCount = Math.max(1, Math.ceil(count / 12));
  const nextParams = new URLSearchParams(params);
  nextParams.set("page", String(page + 1));
  const previousParams = new URLSearchParams(params);
  if (page > 2) previousParams.set("page", String(page - 1));
  else previousParams.delete("page");

  return (
    <>
    <Navbar/>
    <main className="catalog-page">
      <Container>
        <nav className="breadcrumbs" aria-label={t("breadcrumbs")}><Link href="/">{t("home")}</Link><span>/</span><Link href="/shop">{t("shop")}</Link>{title !== t("allBags") && <><span>/</span><span aria-current="page">{title}</span></>}</nav>
        <header className="catalog-heading"><p className="eyebrow">{collectionSlug ? t("collection") : categorySlug ? t("category") : t("curatedForYou")}</p><h1>{title}</h1></header>
        <div className="catalog-layout">
          <CatalogControls categories={categories ?? []} facets={facets} locale={locale} resultCount={count}/>
          <section className="catalog-results" aria-label={title}>
            {products.length ? <div className="product-grid">
              {products.map((product, index) => <ProductCard key={product.id} product={product} locale={locale} priority={index < 2}/>)}
            </div> : <div className="empty-state"><h2>{searchQuery ? t("searchNoResults") : t("noMatches")}</h2><p>{searchQuery ? t("popularSuggestions") : t("adjustFilters")}</p><Link className="hero-cta" href={categorySlug ? `/shop/${categorySlug}` : "/shop"}>{t("resetFilters")}</Link></div>}
            {popular.length > 0 && <div className="popular-search-results"><h2>{t("popularBags")}</h2><div className="product-grid">{popular.map((product) => <ProductCard key={product.id} product={product} locale={locale}/>)}</div></div>}
            {pageCount > 1 && <nav className="pagination" aria-label={t("pagination")}>
              {page > 1 && <Link href={`${categorySlug ? `/shop/${categorySlug}` : collectionSlug ? `/collections/${collectionSlug}` : "/shop"}?${previousParams}`}>{t("previous")}</Link>}
              <span>{t("pageOf", { page, pageCount })}</span>
              {page < pageCount && <Link href={`${categorySlug ? `/shop/${categorySlug}` : collectionSlug ? `/collections/${collectionSlug}` : "/shop"}?${nextParams}`}>{t("loadMore")}</Link>}
            </nav>}
          </section>
        </div>
        {categories?.length ? <div className="catalog-category-links" aria-label={t("categories")}>{categories.map((category) => <Link key={category.slug} href={`/shop/${category.slug}`}>{locale === "sw" && category.name_sw ? category.name_sw : category.name}</Link>)}</div> : null}
      </Container>
    </main>
    <Footer/>
    </>
  );
}

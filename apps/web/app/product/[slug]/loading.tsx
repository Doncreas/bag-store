import { getTranslations } from "next-intl/server";

export default async function Loading() {
  const t = await getTranslations("product");
  return <main className="product-page ui-container" aria-busy="true"><div className="product-skeleton-layout"><div className="ui-skeleton product-skeleton-image"/><div><div className="ui-skeleton product-skeleton-title"/><div className="ui-skeleton product-skeleton-copy"/><div className="ui-skeleton product-skeleton-copy"/></div></div><p className="sr-only" role="status">{t("loadingProduct")}</p></main>;
}

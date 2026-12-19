import { getTranslations } from "next-intl/server";
import { Container } from "@blush/ui";

const SKELETON_ITEMS = 8;

export async function CatalogSkeleton() {
  const t = await getTranslations("commerce");
  return (
    <main className="catalog-page" aria-busy="true">
      <Container>
        <div className="ui-skeleton catalog-skeleton-heading"/>
        <div className="catalog-skeleton-grid">
          {Array.from({ length: SKELETON_ITEMS }, (_, index) => <div className="catalog-skeleton-card" key={index}>
            <div className="ui-skeleton catalog-skeleton-image"/>
            <div className="ui-skeleton catalog-skeleton-title"/>
            <div className="ui-skeleton catalog-skeleton-price"/>
          </div>)}
        </div>
        <p className="sr-only" role="status">{t("loadingProducts")}</p>
      </Container>
    </main>
  );
}

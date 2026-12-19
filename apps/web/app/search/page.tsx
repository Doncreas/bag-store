import { CatalogListing } from "@/components/CatalogListing";
import { sanitizeSearchQuery } from "@blush/utils";

type SearchParams = Record<string, string | string[] | undefined>;

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const query = typeof searchParams.q === "string" ? sanitizeSearchQuery(searchParams.q) : "";
  return <CatalogListing searchParams={searchParams} searchQuery={query} />;
}

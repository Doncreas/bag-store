import { CatalogListing } from "@/components/CatalogListing";

export const revalidate = 60;

export default async function ShopPage({ searchParams }: { searchParams: Record<string,string|string[]|undefined> }) {
  return <CatalogListing searchParams={searchParams}/>;
}

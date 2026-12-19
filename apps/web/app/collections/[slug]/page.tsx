import { notFound } from "next/navigation";
import { CatalogListing } from "@/components/CatalogListing";
import { createPublicClient } from "@/lib/supabase/server";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const supabase = createPublicClient();
  const { data } = supabase ? await supabase.from("collections").select("name").eq("slug", params.slug).eq("is_active", true).maybeSingle() : { data: null };
  return { title: data?.name ?? "Collection" };
}

export default async function CollectionPage({ params, searchParams }: { params: { slug: string }; searchParams: Record<string,string|string[]|undefined> }) {
  const supabase = createPublicClient();
  const { data, error } = supabase ? await supabase.from("collections").select("id").eq("slug", params.slug).eq("is_active", true).maybeSingle() : { data: null, error: null };
  if (error) throw error;
  if (!data) notFound();
  return <CatalogListing searchParams={searchParams} collectionSlug={params.slug}/>;
}

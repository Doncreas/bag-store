import { notFound } from "next/navigation";
import { CatalogListing } from "@/components/CatalogListing";
import { createPublicClient } from "@/lib/supabase/server";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { category: string } }) {
  const supabase = createPublicClient();
  const { data } = supabase ? await supabase.from("categories").select("name,name_sw").eq("slug", params.category).maybeSingle() : { data: null };
  return { title: data?.name ?? "Shop" };
}

export default async function CategoryPage({ params, searchParams }: { params: { category: string }; searchParams: Record<string,string|string[]|undefined> }) {
  const supabase = createPublicClient();
  const { data, error } = supabase ? await supabase.from("categories").select("id").eq("slug", params.category).eq("is_active", true).maybeSingle() : { data: null, error: null };
  if (error) throw error;
  if (!data) notFound();
  return <CatalogListing searchParams={searchParams} categorySlug={params.category}/>;
}

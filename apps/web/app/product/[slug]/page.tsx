import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { CatalogProduct, getCatalogProducts } from "@/lib/catalog";
import { ProductExperience } from "@/components/ProductExperience";
import { getProductBySlug } from "@/lib/product";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const revalidate = 60;

type Props = { params: { slug: string }; searchParams: { color?: string; size?: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Bag not found" };
  return {
    title: product.seo_title ?? product.name,
    description: product.seo_description ?? product.description ?? undefined,
    openGraph: {
      title: product.seo_title ?? product.name,
      description: product.seo_description ?? product.description ?? undefined,
      images: product.product_images[0] ? [product.product_images[0].url] : []
    }
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();
  const supabaseLocale = cookies().get("NEXT_LOCALE")?.value === "sw" ? "sw" : "en";
  const category = product.category_id
    ? await (await import("@/lib/supabase/server")).createPublicClient()?.from("categories").select("slug").eq("id", product.category_id).maybeSingle()
    : null;
  if (category?.error) throw category.error;
  const supabase = (await import("@/lib/supabase/server")).createPublicClient();
  const { data: zones, error: zoneError } = supabase
    ? await supabase.from("delivery_zones").select("name,regions,fee_tzs,estimated_days").eq("is_active", true).order("fee_tzs")
    : { data: [], error: null };
  if (zoneError) throw zoneError;
  const related = category?.data?.slug
    ? (await getCatalogProducts({ category: category.data.slug, page: 1 })).products.filter((item: CatalogProduct) => item.id !== product.id).slice(0, 4)
    : [];
  const name = supabaseLocale === "sw" && product.name_sw ? product.name_sw : product.name;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: supabaseLocale === "sw" && product.description_sw ? product.description_sw : product.description,
    image: product.product_images.map((image) => image.url),
    sku: product.id,
    brand: { "@type": "Brand", name: product.brand ?? "Blush Luxe" },
    offers: {
      "@type": "Offer",
      priceCurrency: "TZS",
      price: product.base_price_tzs,
      availability: product.product_variants.some((variant) => variant.stock_quantity > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/product/${product.slug}`
    }
  };
  return (
    <>
      <Navbar/>
      <ProductExperience product={product} related={related} deliveryZones={zones ?? []} initialColor={searchParams.color} initialSize={searchParams.size}/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}/>
      <Footer/>
    </>
  );
}

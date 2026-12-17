import Link from "next/link";
import Image from "next/image";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard, type Product } from "@/components/ProductCard";
import { Container } from "@blush/ui";

export default async function HomePage() {
  const t = await getTranslations("home");
  const locale = (cookies().get("NEXT_LOCALE")?.value === "sw" ? "sw" : "en") as "en"|"sw";
  const supabase = createClient();
  let products:Product[] = [];
  let categories:{id:string;name:string;name_sw:string|null;slug:string;image_url:string|null}[] = [];

  if (supabase) {
    const [productResult, categoryResult] = await Promise.all([
      supabase.from("products").select("id,name,name_sw,slug,base_price_tzs,compare_at_price_tzs,is_new_arrival,is_best_seller,product_images(url)").eq("status","active").order("created_at",{ascending:false}).limit(12),
      supabase.from("categories").select("id,name,name_sw,slug,image_url").eq("is_active",true).order("sort_order").limit(6)
    ]);
    products = (productResult.data as Product[] | null) ?? [];
    categories = categoryResult.data ?? [];
  }

  const newArrivals = products.filter((product)=>product.is_new_arrival).slice(0,8);
  const bestSellers = products.filter((product)=>product.is_best_seller).slice(0,8);

  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div className="hero-content ui-container">
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1>{t("heroTitle")}</h1>
            <p>{t("heroText")}</p>
            <Link className="hero-cta" href="#new-arrivals">{t("shopNow")} <span>→</span></Link>
          </div>
        </section>
        <section className="section" id="shop">
          <Container><header className="section-heading"><p className="eyebrow">Shop</p><h2>{t("categoriesTitle")}</h2></header>
            <div className="category-grid">
              {categories.map((category)=>(
                <Link className="category-tile" href={`/categories/${category.slug}`} key={category.id}>
                  {category.image_url && <Image src={category.image_url} alt="" fill sizes="(max-width:768px) 50vw, 33vw" />}
                  <span>{locale==="sw" && category.name_sw ? category.name_sw : category.name}</span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
        <section className="section" id="new-arrivals">
          <Container><header className="section-heading"><p className="eyebrow">01</p><h2>{t("newTitle")}</h2></header>
            {newArrivals.length ? <div className="product-grid">{newArrivals.map((product)=><ProductCard key={product.id} product={product} locale={locale}/>)}</div> : <p className="empty-state">{t("noProducts")}</p>}
          </Container>
        </section>
        <section className="story-strip"><Container><div><p className="eyebrow">{t("storyEyebrow")}</p><h2>{t("storyTitle")}</h2><p>{t("storyText")}</p></div></Container></section>
        <section className="section">
          <Container><header className="section-heading"><p className="eyebrow">02</p><h2>{t("bestsellerTitle")}</h2></header>
            {bestSellers.length ? <div className="product-grid">{bestSellers.map((product)=><ProductCard key={product.id} product={product} locale={locale}/>)}</div> : <p className="empty-state">{t("noProducts")}</p>}
          </Container>
        </section>
        <section className="newsletter-strip"><Container><p className="eyebrow">{t("newsletter")}</p><h2>{t("newsletterTitle")}</h2><p>{t("newsletterText")}</p><form><input type="email" aria-label="Email" /><button type="submit">→</button></form></Container></section>
      </main>
      <Footer />
    </>
  );
}

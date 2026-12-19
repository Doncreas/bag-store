import { CartPageView } from "@/components/CartPageView";
import { getCatalogProducts } from "@/lib/catalog";

export default async function CartPage() {
  const { products } = await getCatalogProducts({ sort: "best_sellers", page: 1 });
  return <CartPageView recommendations={products.slice(0, 4)}/>;
}

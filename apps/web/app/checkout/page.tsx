import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default async function CheckoutPage() {
  const t = await getTranslations("cart");
  return <><Navbar/><main className="checkout-placeholder ui-container"><p className="eyebrow">{t("eyebrow")}</p><h1>{t("checkout")}</h1><p>{t("checkoutComing")}</p><Link className="ui-button ui-button-primary" href="/cart">{t("returnToBag")}</Link></main><Footer/></>;
}

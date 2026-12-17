import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("shell");
  return (
    <footer className="footer">
      <div className="ui-container footer-grid">
        <div><p className="footer-brand">BLUSH LUXE</p><p>{t("footerNote")}</p></div>
        <div><p className="footer-heading">Shop</p><a href="/#new-arrivals">New arrivals</a><a href="/#shop">Collections</a></div>
        <div><p className="footer-heading">Help</p><a href="/login">Account</a><a href="/contact">Contact</a></div>
        <form className="newsletter"><label htmlFor="footer-email">{t("newsletter")}</label><div><input id="footer-email" type="email" placeholder={t("email")} /><button type="submit">{t("subscribe")}</button></div></form>
      </div>
      <div className="ui-container footer-bottom"><span>M-Pesa · Tigo Pesa · Airtel Money · Visa · Mastercard</span><a className="whatsapp" href="https://wa.me/255700000000" target="_blank" rel="noreferrer">WhatsApp</a></div>
    </footer>
  );
}

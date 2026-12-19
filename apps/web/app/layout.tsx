import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { Providers } from "./providers";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets:["latin"], weight:["500","600","700"], variable:"--font-cormorant" });
const dmSans = DM_Sans({ subsets:["latin"], variable:"--font-dm-sans" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default:"Blush Luxe", template:"%s | Blush Luxe" },
  description:"Premium women's bags designed for modern Tanzania.",
  openGraph: { title:"Blush Luxe", description:"Premium bags for modern Tanzania", type:"website", images:["/og-image.png"] }
};
export const viewport: Viewport = { themeColor:"#FAF7F2" };
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = (cookies().get("NEXT_LOCALE")?.value === "sw" ? "sw" : "en") as "en"|"sw";
  const messages = (await import(`../messages/${locale}.json`)).default;
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${cormorant.variable} ${dmSans.variable}`}>
        <Providers locale={locale} messages={messages}>{children}</Providers>
      </body>
    </html>
  );
}

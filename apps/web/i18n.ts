import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale;
  const selectedLocale = locale === "sw" || locale === "en" ? locale : cookies().get("NEXT_LOCALE")?.value === "sw" ? "sw" : "en";
  return {
    locale: selectedLocale,
    timeZone: "Africa/Dar_es_Salaam",
    messages: (await import(`./messages/${selectedLocale}.json`)).default
  };
});

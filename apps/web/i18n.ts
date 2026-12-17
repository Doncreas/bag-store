import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

export default getRequestConfig(async ({ locale }) => ({
  timeZone: "Africa/Dar_es_Salaam",
  messages: (await import(`./messages/${locale ?? cookies().get("NEXT_LOCALE")?.value ?? "en"}.json`)).default
}));

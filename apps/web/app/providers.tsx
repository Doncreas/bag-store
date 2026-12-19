"use client";

import { NextIntlClientProvider } from "next-intl";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import enMessages from "../messages/en.json";
import swMessages from "../messages/sw.json";

const LocaleContext = createContext<{ locale: "en"|"sw"; setLocale: (locale:"en"|"sw")=>void }>({ locale:"en", setLocale:()=>undefined });
export const useLocale = () => useContext(LocaleContext);

export function Providers({ children, locale, messages: _messages }: { children: ReactNode; locale:"en"|"sw"; messages:Record<string,unknown> }) {
  const [theme, setTheme] = useState<"light"|"dark">("light");
  const [currentLocale, setCurrentLocale] = useState(locale);

  useEffect(() => {
    const saved = localStorage.getItem("blush-theme");
    if (saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)) setTheme("dark");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("blush-theme", theme);
  }, [theme]);

  function setLocale(next:"en"|"sw") {
    setCurrentLocale(next);
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000`;
  }

  return (
    <LocaleContext.Provider value={{ locale:currentLocale, setLocale }}>
      <NextIntlClientProvider locale={currentLocale} timeZone="Africa/Dar_es_Salaam" messages={currentLocale==="sw"?swMessages:enMessages}>
        {children}
        <button className="theme-toggle" type="button" aria-label="Toggle theme" onClick={() => setTheme(theme==="dark"?"light":"dark")}>
          {theme==="dark"?"☾":"☀"}
        </button>
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}

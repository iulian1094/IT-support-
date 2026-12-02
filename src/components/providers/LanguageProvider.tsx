"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  LANG_COOKIE_NAME,
  normalizeLocale,
  type Locale,
} from "@/lib/i18n/config";
import { getDictionary, type Dictionary } from "@/lib/i18n/dictionaries";

interface LanguageContextValue {
  locale: Locale;
  dict: Dictionary;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  dict: getDictionary(DEFAULT_LOCALE),
  setLocale: () => {},
  toggleLocale: () => {},
});

export function LanguageProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const stored = window.localStorage.getItem(LANG_COOKIE_NAME);
    if (stored && (stored === "ro" || stored === "en") && stored !== locale) {
      setLocaleState(stored);
      document.cookie = `${LANG_COOKIE_NAME}=${stored}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }, [locale]);

  const setLocale = (next: Locale) => {
    const normalized = normalizeLocale(next);
    setLocaleState(normalized);
    window.localStorage.setItem(LANG_COOKIE_NAME, normalized);
    document.cookie = `${LANG_COOKIE_NAME}=${normalized}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  const toggleLocale = () => {
    setLocale(locale === "ro" ? "en" : "ro");
  };

  return (
    <LanguageContext.Provider
      value={{
        locale,
        dict: getDictionary(locale),
        setLocale,
        toggleLocale,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

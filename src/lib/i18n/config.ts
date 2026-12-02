export const SUPPORTED_LOCALES = ["ro", "en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ro";
export const LANG_COOKIE_NAME = "marelvi_lang";

export function normalizeLocale(value: string | undefined | null): Locale {
  if (value === "en" || value === "ro") return value;
  return DEFAULT_LOCALE;
}

import { cookies } from "next/headers";
import { LANG_COOKIE_NAME, normalizeLocale, type Locale } from "@/lib/i18n/config";

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get(LANG_COOKIE_NAME)?.value);
}

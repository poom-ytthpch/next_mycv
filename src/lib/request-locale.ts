import { headers } from "next/headers";
import { localeHeader, resolveLocale } from "./i18n";
export async function requestLocale() {
  return resolveLocale((await headers()).get(localeHeader), undefined);
}

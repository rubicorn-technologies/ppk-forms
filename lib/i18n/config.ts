import te from "@/messages/te.json";
import en from "@/messages/en.json";
import type { Locale } from "@/types";

export const locales: Locale[] = ["te", "en"];
export const defaultLocale: Locale = "te";
export const localeLabels: Record<Locale, string> = {
  te: "తెలుగు",
  en: "English",
};
export const localeShort: Record<Locale, string> = {
  te: "తె",
  en: "EN",
};

export type Dictionary = typeof te;

export function isLocale(value: string): value is Locale {
  return value === "te" || value === "en";
}

export function getDictionary(locale: Locale): Dictionary {
  return locale === "te" ? te : (en as Dictionary);
}

export function localePath(locale: Locale, path = ""): string {
  const clean = path.startsWith("/") ? path : "/" + path;
  if (clean === "/" || clean === "") return "/" + locale;
  return "/" + locale + clean;
}

export function switchLocalePath(pathname: string, locale: Locale): string {
  const parts = pathname.split("/");
  if (parts[1] === "te" || parts[1] === "en") {
    parts[1] = locale;
    return parts.join("/") || "/" + locale;
  }
  return "/" + locale + (pathname === "/" ? "" : pathname);
}

export function otherLocale(locale: Locale): Locale {
  return locale === "te" ? "en" : "te";
}

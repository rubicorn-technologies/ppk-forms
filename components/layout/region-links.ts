import { localePath } from "@/lib/i18n/config";
import type { Locale } from "@/types";

export type RegionKind = "hens" | "roosters";

/**
 * Hens (పెట్ట) open the female-bird listing filtered by collection.
 * Roosters (పుంజు) open the collection page on its Fighters (male) tab.
 */
export function regionHref(locale: Locale, kind: RegionKind, collectionId: string): string {
  if (kind === "roosters") {
    return localePath(locale, "/collections/" + collectionId) + "?category=male";
  }
  return localePath(locale, "/collections") + "?category=female&collection=" + collectionId;
}

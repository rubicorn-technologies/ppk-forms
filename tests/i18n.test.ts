import { describe, expect, it } from "vitest";
import te from "@/messages/te.json";
import en from "@/messages/en.json";
import { getDictionary, isLocale, localePath, otherLocale, switchLocalePath } from "@/lib/i18n/config";
import {
  ageBucketLabel,
  availabilityLabel,
  categoryLabel,
  eggTypeLabel,
  formatAge,
  formatAgeDays,
  formatPrice,
  formatWeight,
  localized,
  priceUnitLabel,
  saleTypeLabel,
} from "@/lib/i18n/format";

function flattenKeys(value: unknown, prefix = ""): string[] {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
      flattenKeys(child, prefix ? prefix + "." + key : key),
    );
  }
  return [prefix];
}

describe("i18n dictionaries", () => {
  it("Telugu and English have identical keys", () => {
    expect(flattenKeys(te).sort()).toEqual(flattenKeys(en).sort());
  });

  it("has no empty string values", () => {
    for (const [locale, dict] of [["te", te], ["en", en]] as const) {
      const walk = (value: unknown, path: string): void => {
        if (typeof value === "string") {
          expect(value.trim().length, locale + ":" + path).toBeGreaterThan(0);
        } else if (Array.isArray(value)) {
          value.forEach((child, index) => walk(child, path + "[" + index + "]"));
        } else if (value && typeof value === "object") {
          for (const [key, child] of Object.entries(value)) walk(child, path + "." + key);
        }
      };
      walk(dict, locale);
    }
  });

  it("resolves locales and paths", () => {
    expect(isLocale("te")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(getDictionary("te").brand.name).toBe("Palle Pandhem Kodi");
    expect(getDictionary("en").brand.name).toBe("Palle Pandhem Kodi");
    expect(localePath("te")).toBe("/te");
    expect(localePath("en", "/eggs")).toBe("/en/eggs");
    expect(localePath("te", "collections/bhimavaram")).toBe("/te/collections/bhimavaram");
    expect(otherLocale("te")).toBe("en");
    expect(switchLocalePath("/te/birds/BRD-001", "en")).toBe("/en/birds/BRD-001");
    expect(switchLocalePath("/te", "en")).toBe("/en");
  });

  it("formats catalogue values for both languages", () => {
    const teDict = getDictionary("te");
    const enDict = getDictionary("en");
    expect(formatPrice(5000)).toBe("₹5,000");
    expect(formatAge({ value: 12, unit: "months" }, enDict)).toBe("12 months");
    expect(formatAge({ value: 12, unit: "months" }, teDict)).toBe("12 నెలలు");
    expect(formatAgeDays(1, "en")).toBe("1 day");
    expect(formatAgeDays(15, "en")).toBe("15 days");
    expect(formatAgeDays(15, "te")).toBe("15 రోజులు");
    expect(formatWeight(3.2, "en")).toBe("3.2 kg");
    expect(formatWeight(2, "te")).toBe("2 కి.గ్రా.");
    expect(localized({ te: "కోడి", en: "Bird" }, "te")).toBe("కోడి");
    expect(localized({ te: "", en: "Bird" }, "te")).toBe("Bird");
    expect(localized(undefined, "en")).toBe("");
    expect(availabilityLabel("sold_out", enDict)).toBe("Sold out");
    expect(availabilityLabel("reserved", teDict)).toBe("రిజర్వ్");
    expect(categoryLabel("breeder", enDict)).toBe("Breeder Pairs");
    expect(eggTypeLabel("fertile", enDict)).toBe("Fertile");
    expect(saleTypeLabel("dressed", enDict)).toBe("Dressed");
    expect(priceUnitLabel("dozen", enDict)).toBe("per dozen");
    expect(ageBucketLabel("45-plus", enDict)).toBe("45+ days");
    expect(ageBucketLabel("1-7", teDict)).toBe("1–7 రోజులు");
  });
});

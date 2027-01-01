import type { Age, Availability, Locale, LocalizedText } from "@/types";
import type { Dictionary } from "@/lib/i18n/config";

const numberFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPrice(amount: number): string {
  return "₹" + numberFormatter.format(amount);
}

export function formatAge(age: Age, dict: Dictionary): string {
  return age.value + " " + dict.units[age.unit];
}

export function formatAgeDays(days: number, locale: Locale): string {
  if (locale === "te") return days + " రోజులు";
  return days + (days === 1 ? " day" : " days");
}

export function formatWeight(kg: number, locale: Locale): string {
  const value = Number.isInteger(kg) ? String(kg) : kg.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return value + (locale === "te" ? " కి.గ్రా." : " kg");
}

export function formatDate(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function localized(text: LocalizedText | undefined | null, locale: Locale): string {
  if (!text) return "";
  return text[locale] || text.en || text.te || "";
}

export function availabilityLabel(availability: Availability, dict: Dictionary): string {
  if (availability === "available") return dict.common.available;
  if (availability === "sold_out") return dict.common.soldOut;
  return dict.common.reserved;
}

export function priceUnitLabel(unit: string, dict: Dictionary): string {
  if (unit === "egg") return dict.common.perEgg;
  if (unit === "dozen") return dict.common.perDozen;
  if (unit === "tray") return dict.common.perTray;
  if (unit === "chick") return dict.common.perChick;
  return "";
}

export function categoryLabel(category: string, dict: Dictionary): string {
  if (category === "male") return dict.collections.male;
  if (category === "female") return dict.collections.female;
  if (category === "breeder") return dict.collections.breeder;
  return category;
}

export function genderLabel(gender: string, dict: Dictionary): string {
  if (gender === "male") return dict.genders.male;
  if (gender === "female") return dict.genders.female;
  if (gender === "pair") return dict.genders.pair;
  return dict.genders.unsexed;
}

export function eggTypeLabel(type: string, dict: Dictionary): string {
  return type === "fertile" ? dict.eggs.fertile : dict.eggs.table;
}

export function saleTypeLabel(type: string, dict: Dictionary): string {
  return type === "live" ? dict.kg.live : dict.kg.dressed;
}

export function ageBucketLabel(bucketId: string, dict: Dictionary): string {
  switch (bucketId) {
    case "1-7":
      return dict.chicks.age1to7;
    case "8-15":
      return dict.chicks.age8to15;
    case "16-30":
      return dict.chicks.age16to30;
    case "31-45":
      return dict.chicks.age31to45;
    case "45-plus":
      return dict.chicks.age45plus;
    default:
      return dict.chicks.allAges;
  }
}

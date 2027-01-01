import type { Locale } from "@/types";
import { formatMessage } from "@/lib/utils";

export function normalizeWhatsAppNumber(input: string): string {
  return input.replace(/[^\d]/g, "");
}

export function buildWhatsAppUrl(number: string, message: string): string {
  const phone = normalizeWhatsAppNumber(number);
  return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
}

export function buildProductEnquiryMessage(input: {
  name: string;
  id: string;
  locale: Locale;
  template: string;
}): string {
  return formatMessage(input.template, { name: input.name, id: input.id });
}

export function buildKgEnquiryMessage(input: {
  name: string;
  id: string;
  weightKg: number;
  total: number;
  locale: Locale;
  template: string;
}): string {
  const weight = Number.isInteger(input.weightKg)
    ? String(input.weightKg)
    : input.weightKg.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  const total = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(input.total);
  return formatMessage(input.template, {
    name: input.name,
    id: input.id,
    weight,
    total,
  });
}

export function buildContactMessage(input: {
  name: string;
  phone: string;
  message: string;
  locale: Locale;
  template: string;
}): string {
  return formatMessage(input.template, {
    name: input.name || (input.locale === "te" ? "కస్టమర్" : "Customer"),
    phone: input.phone || "-",
    message: input.message,
  });
}

import { describe, expect, it } from "vitest";
import {
  buildContactMessage,
  buildKgEnquiryMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp";

describe("whatsapp helpers", () => {
  it("normalizes phone numbers", () => {
    expect(normalizeWhatsAppNumber("+91 98765 43210")).toBe("919876543210");
    expect(normalizeWhatsAppNumber("91-98765-43210")).toBe("919876543210");
  });

  it("builds an encoded wa.me url", () => {
    const url = buildWhatsAppUrl("+91 98765 43210", "Hello there");
    expect(url).toBe("https://wa.me/919876543210?text=Hello%20there");
  });

  it("builds product enquiry messages", () => {
    const message = buildProductEnquiryMessage({
      name: "Native Male Bird",
      id: "BRD-001",
      locale: "en",
      template: "Interested in {name} ({id}).",
    });
    expect(message).toBe("Interested in Native Male Bird (BRD-001).");
  });

  it("builds KG enquiry messages with formatted weight and total", () => {
    const message = buildKgEnquiryMessage({
      name: "Native Chicken (Live)",
      id: "KG-001",
      weightKg: 1.5,
      total: 900,
      locale: "en",
      template: "{name} ({id}) — {weight} kg — ₹{total}",
    });
    expect(message).toBe("Native Chicken (Live) (KG-001) — 1.5 kg — ₹900");
  });

  it("builds contact messages with fallbacks", () => {
    const message = buildContactMessage({
      name: "",
      phone: "",
      message: "two hens",
      locale: "en",
      template: "Name: {name}, Phone: {phone}, Need: {message}",
    });
    expect(message).toBe("Name: Customer, Phone: -, Need: two hens");
  });
});

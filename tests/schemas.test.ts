import { describe, expect, it } from "vitest";
import {
  birdInputSchema,
  categoryInputSchema,
  chickInputSchema,
  collectionInputSchema,
  eggInputSchema,
  formatZodIssues,
  kgSaleInputSchema,
  saleInputSchema,
  settingsSchema,
} from "@/lib/validation/schemas";
import settingsSeed from "@/data/settings.json";
import birdsSeed from "@/data/birds.json";
import eggsSeed from "@/data/eggs.json";
import chicksSeed from "@/data/chicks.json";
import kgSeed from "@/data/kg-sale.json";
import collectionsSeed from "@/data/collections.json";
import categoriesSeed from "@/data/categories.json";
import salesSeed from "@/data/sales.json";

const validBird = {
  name: { te: "కోడి", en: "Bird" },
  description: { te: "", en: "" },
  collectionId: "bhimavaram",
  category: "male",
  age: { value: 12, unit: "months" },
  weightKg: 3.2,
  price: 5000,
  currency: "INR",
  gender: "male",
  images: [],
  availability: "available",
  published: true,
  featured: false,
};

describe("input schemas", () => {
  it("accepts a valid bird and rejects missing names", () => {
    expect(birdInputSchema.safeParse(validBird).success).toBe(true);
    const bad = birdInputSchema.safeParse({ ...validBird, name: { te: "", en: "Bird" } });
    expect(bad.success).toBe(false);
    if (!bad.success) expect(formatZodIssues(bad.error)).toContain("Telugu text is required");
  });

  it("rejects negative prices and non-positive weight", () => {
    expect(birdInputSchema.safeParse({ ...validBird, price: -1 }).success).toBe(false);
    expect(birdInputSchema.safeParse({ ...validBird, weightKg: 0 }).success).toBe(false);
  });

  it("treats empty optional ids as undefined", () => {
    const parsed = birdInputSchema.parse({ ...validBird, maleBirdId: "", femaleBirdId: null });
    expect(parsed.maleBirdId).toBeUndefined();
    expect(parsed.femaleBirdId).toBeUndefined();
  });

  it("validates egg, chick and kg inputs", () => {
    expect(eggInputSchema.safeParse({ ...validBird, eggType: "fertile", priceUnit: "egg" }).success).toBe(true);
    expect(eggInputSchema.safeParse({ ...validBird, eggType: "golden", priceUnit: "egg" }).success).toBe(false);
    expect(
      chickInputSchema.safeParse({
        ...validBird,
        ageDays: 15,
        priceUnit: "chick",
        quantity: 10,
        vaccination: { te: "", en: "" },
      }).success,
    ).toBe(true);
    expect(
      kgSaleInputSchema.safeParse({
        ...validBird,
        saleType: "live",
        pricePerKg: 600,
        minimumWeightKg: 1,
      }).success,
    ).toBe(true);
    expect(
      kgSaleInputSchema.safeParse({ ...validBird, saleType: "live", pricePerKg: 0, minimumWeightKg: 1 }).success,
    ).toBe(false);
  });

  it("validates collection and category ids", () => {
    const collection = {
      id: "new-region",
      name: { te: "కొత్త", en: "New" },
      region: { te: "ప్రాంతం", en: "Region" },
      description: { te: "", en: "" },
      image: "",
      order: 3,
      published: true,
    };
    expect(collectionInputSchema.safeParse(collection).success).toBe(true);
    expect(collectionInputSchema.safeParse({ ...collection, id: "Bad ID!" }).success).toBe(false);
    expect(collectionInputSchema.parse({ ...collection, id: "" }).id).toBeUndefined();
    expect(
      categoryInputSchema.safeParse({
        id: "",
        slug: "new-cat",
        name: { te: "వర్గం", en: "Category" },
        description: { te: "", en: "" },
        order: 4,
        published: true,
      }).success,
    ).toBe(true);
  });

  it("validates settings and the WhatsApp number format", () => {
    expect(settingsSchema.safeParse(settingsSeed).success).toBe(true);
    expect(settingsSchema.safeParse({ ...settingsSeed, whatsappNumber: "+91 98765 43210" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...settingsSeed, email: "not-an-email" }).success).toBe(false);
  });

  it("validates sales and normalises paid/pending amounts", () => {
    const validSale = {
      date: "2027-01-01",
      customerName: "Test Customer",
      customerPhone: "9876543210",
      itemType: "bird",
      itemId: "BRD-001",
      itemName: "Bhimavaram Fighter",
      quantity: 1,
      unit: "bird",
      unitPrice: 5000,
      total: 5000,
      amountPaid: 0,
      paymentStatus: "paid",
      paymentMethod: "upi",
      notes: "",
    };
    expect(saleInputSchema.parse(validSale).amountPaid).toBe(5000);
    expect(saleInputSchema.parse({ ...validSale, paymentStatus: "pending", amountPaid: 5000 }).amountPaid).toBe(0);
    expect(saleInputSchema.parse({ ...validSale, paymentStatus: "partial", amountPaid: 2000 }).amountPaid).toBe(2000);
    expect(saleInputSchema.safeParse({ ...validSale, paymentStatus: "partial", amountPaid: 0 }).success).toBe(false);
    expect(saleInputSchema.safeParse({ ...validSale, paymentStatus: "partial", amountPaid: 5000 }).success).toBe(false);
    expect(saleInputSchema.safeParse({ ...validSale, quantity: 0 }).success).toBe(false);
    expect(saleInputSchema.safeParse({ ...validSale, date: "01-01-2027" }).success).toBe(false);
    expect(saleInputSchema.safeParse({ ...validSale, itemType: "cow" }).success).toBe(false);
  });

  it("every seed record passes its schema", () => {
    for (const bird of birdsSeed) expect(birdInputSchema.safeParse(bird).success, bird.id).toBe(true);
    for (const egg of eggsSeed) expect(eggInputSchema.safeParse(egg).success, egg.id).toBe(true);
    for (const chick of chicksSeed) expect(chickInputSchema.safeParse(chick).success, chick.id).toBe(true);
    for (const item of kgSeed) expect(kgSaleInputSchema.safeParse(item).success, item.id).toBe(true);
    for (const collection of collectionsSeed) expect(collectionInputSchema.safeParse(collection).success, collection.id).toBe(true);
    for (const category of categoriesSeed) expect(categoryInputSchema.safeParse(category).success, category.id).toBe(true);
    for (const sale of salesSeed) expect(saleInputSchema.safeParse(sale).success, sale.id).toBe(true);
  });
});

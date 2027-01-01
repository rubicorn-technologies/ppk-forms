import { z } from "zod";

const trimmed = z.string().trim();

export const localizedTextSchema = z.object({
  te: trimmed.min(1, "Telugu text is required"),
  en: trimmed.min(1, "English text is required"),
});

export const optionalLocalizedTextSchema = z.object({
  te: trimmed,
  en: trimmed,
});

export const optionalIdSchema = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.string().trim().min(1).optional(),
);

export const optionalQuantitySchema = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? undefined : value),
  z.number().int().nonnegative("Quantity cannot be negative").optional(),
);

const availabilitySchema = z.enum(["available", "sold_out", "reserved"]);
const genderSchema = z.enum(["male", "female", "pair", "unsexed"]);
const imagesSchema = z.array(z.string().trim().min(1)).default([]);

export const birdInputSchema = z.object({
  name: localizedTextSchema,
  description: optionalLocalizedTextSchema,
  collectionId: trimmed.min(1, "Collection is required"),
  category: z.enum(["male", "female", "breeder"]),
  age: z.object({
    value: z.number().int().positive("Age must be greater than 0"),
    unit: z.enum(["days", "weeks", "months", "years"]),
  }),
  weightKg: z.number().positive("Weight must be greater than 0"),
  price: z.number().nonnegative("Price cannot be negative"),
  currency: z.literal("INR").default("INR"),
  gender: genderSchema,
  images: imagesSchema,
  availability: availabilitySchema,
  published: z.boolean(),
  featured: z.boolean(),
  quantity: optionalQuantitySchema,
  maleBirdId: optionalIdSchema,
  femaleBirdId: optionalIdSchema,
});

export const eggInputSchema = z.object({
  name: localizedTextSchema,
  description: optionalLocalizedTextSchema,
  images: imagesSchema,
  motherBirdId: optionalIdSchema,
  fatherBirdId: optionalIdSchema,
  eggType: z.enum(["fertile", "table"]),
  price: z.number().nonnegative("Price cannot be negative"),
  priceUnit: z.enum(["egg", "dozen", "tray"]),
  quantity: optionalQuantitySchema,
  availability: availabilitySchema,
  published: z.boolean(),
  featured: z.boolean(),
});

export const chickInputSchema = z.object({
  name: localizedTextSchema,
  description: optionalLocalizedTextSchema,
  collectionId: trimmed.min(1, "Collection is required"),
  ageDays: z.number().int().positive("Age in days must be greater than 0"),
  gender: genderSchema,
  price: z.number().nonnegative("Price cannot be negative"),
  priceUnit: z.literal("chick").default("chick"),
  quantity: z.number().int().nonnegative("Quantity cannot be negative"),
  vaccination: optionalLocalizedTextSchema,
  motherBirdId: optionalIdSchema,
  fatherBirdId: optionalIdSchema,
  images: imagesSchema,
  availability: availabilitySchema,
  published: z.boolean(),
  featured: z.boolean(),
});

export const kgSaleInputSchema = z.object({
  name: localizedTextSchema,
  description: optionalLocalizedTextSchema,
  collectionId: trimmed.min(1, "Collection is required"),
  saleType: z.enum(["live", "dressed"]),
  pricePerKg: z.number().positive("Price per KG must be greater than 0"),
  minimumWeightKg: z.number().positive("Minimum weight must be greater than 0"),
  images: imagesSchema,
  availability: availabilitySchema,
  published: z.boolean(),
  featured: z.boolean(),
});

export const collectionInputSchema = z.object({
  id: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.string().trim().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens").optional(),
  ),
  name: localizedTextSchema,
  region: localizedTextSchema,
  description: optionalLocalizedTextSchema,
  image: trimmed.default(""),
  order: z.number().int().nonnegative().default(0),
  published: z.boolean(),
});

export const categoryInputSchema = z.object({
  id: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.string().trim().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens").optional(),
  ),
  slug: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.string().trim().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens").optional(),
  ),
  name: localizedTextSchema,
  description: optionalLocalizedTextSchema,
  order: z.number().int().nonnegative().default(0),
  published: z.boolean(),
});

export const saleInputSchema = z
  .object({
    date: trimmed.regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date (YYYY-MM-DD)"),
    customerName: trimmed.min(1, "Customer name is required"),
    customerPhone: trimmed.default(""),
    itemType: z.enum(["bird", "egg", "chick", "kg-sale", "other"]),
    itemId: optionalIdSchema,
    itemName: trimmed.min(1, "Item name is required"),
    quantity: z.number().positive("Quantity must be greater than 0"),
    unit: trimmed.min(1, "Unit is required"),
    unitPrice: z.number().nonnegative("Unit price cannot be negative"),
    total: z.number().nonnegative("Total cannot be negative"),
    amountPaid: z.number().nonnegative("Amount paid cannot be negative").default(0),
    paymentStatus: z.enum(["paid", "pending", "partial"]),
    paymentMethod: z.enum(["cash", "upi", "bank", "other"]),
    notes: trimmed.default(""),
  })
  .superRefine((value, ctx) => {
    if (value.paymentStatus === "partial" && (value.amountPaid <= 0 || value.amountPaid >= value.total)) {
      ctx.addIssue({
        code: "custom",
        path: ["amountPaid"],
        message: "For a partial payment, amount paid must be more than 0 and less than the total",
      });
    }
  })
  .transform((value) => ({
    ...value,
    amountPaid:
      value.paymentStatus === "paid" ? value.total : value.paymentStatus === "pending" ? 0 : value.amountPaid,
  }));

export const settingsSchema = z.object({
  businessName: localizedTextSchema,
  tagline: localizedTextSchema,
  description: localizedTextSchema,
  whatsappNumber: trimmed.regex(/^\d{10,15}$/, "Use 10–15 digits with country code, no + or spaces"),
  phone: trimmed.min(6, "Phone number is required"),
  email: trimmed.email("Enter a valid email"),
  locationUrl: trimmed.default(""),
  address: localizedTextSchema,
  hours: localizedTextSchema,
  social: z.object({
    instagram: trimmed.default(""),
    facebook: trimmed.default(""),
    youtube: trimmed.default(""),
  }),
  defaultLocale: z.enum(["te", "en"]),
  seoTitle: localizedTextSchema,
  seoDescription: localizedTextSchema,
});

export type BirdInput = z.infer<typeof birdInputSchema>;
export type EggInput = z.infer<typeof eggInputSchema>;
export type ChickInput = z.infer<typeof chickInputSchema>;
export type KgSaleInput = z.infer<typeof kgSaleInputSchema>;
export type CollectionInput = z.infer<typeof collectionInputSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type SaleInput = z.infer<typeof saleInputSchema>;

export const inputSchemas = {
  birds: birdInputSchema,
  eggs: eggInputSchema,
  chicks: chickInputSchema,
  "kg-sale": kgSaleInputSchema,
  collections: collectionInputSchema,
  categories: categoryInputSchema,
  sales: saleInputSchema,
} as const;

export function formatZodIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.join(".");
      return path ? path + ": " + issue.message : issue.message;
    })
    .join("; ");
}

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

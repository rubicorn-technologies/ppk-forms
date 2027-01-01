export const LOCALES = ["te", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export interface LocalizedText {
  te: string;
  en: string;
}

export type Availability = "available" | "sold_out" | "reserved";
export type BirdCategory = "male" | "female" | "breeder";
export type Gender = "male" | "female" | "pair" | "unsexed";
export type AgeUnit = "days" | "weeks" | "months" | "years";

export interface Age {
  value: number;
  unit: AgeUnit;
}

export interface BaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bird extends BaseRecord {
  name: LocalizedText;
  description: LocalizedText;
  collectionId: string;
  category: BirdCategory;
  age: Age;
  weightKg: number;
  price: number;
  currency: "INR";
  gender: Gender;
  images: string[];
  availability: Availability;
  published: boolean;
  featured: boolean;
  quantity?: number;
  stockUpdatedAt: string;
  maleBirdId?: string;
  femaleBirdId?: string;
}

export type EggType = "fertile" | "table";
export type EggPriceUnit = "egg" | "dozen" | "tray";

export interface Egg extends BaseRecord {
  name: LocalizedText;
  description: LocalizedText;
  images: string[];
  motherBirdId?: string;
  fatherBirdId?: string;
  eggType: EggType;
  price: number;
  priceUnit: EggPriceUnit;
  quantity?: number;
  availability: Availability;
  published: boolean;
  featured: boolean;
  stockUpdatedAt: string;
}

export interface Chick extends BaseRecord {
  name: LocalizedText;
  description: LocalizedText;
  collectionId: string;
  ageDays: number;
  gender: Gender;
  price: number;
  priceUnit: "chick";
  quantity: number;
  vaccination: LocalizedText;
  motherBirdId?: string;
  fatherBirdId?: string;
  images: string[];
  availability: Availability;
  published: boolean;
  featured: boolean;
  stockUpdatedAt: string;
}

export type SaleType = "live" | "dressed";

export interface KgSale extends BaseRecord {
  name: LocalizedText;
  description: LocalizedText;
  collectionId: string;
  saleType: SaleType;
  pricePerKg: number;
  minimumWeightKg: number;
  images: string[];
  availability: Availability;
  published: boolean;
  featured: boolean;
  stockUpdatedAt: string;
}

export interface Collection extends BaseRecord {
  id: string;
  name: LocalizedText;
  region: LocalizedText;
  description: LocalizedText;
  image: string;
  order: number;
  published: boolean;
}

export interface Category extends BaseRecord {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  order: number;
  published: boolean;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  youtube: string;
}

export interface Settings {
  businessName: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  whatsappNumber: string;
  phone: string;
  email: string;
  locationUrl: string;
  address: LocalizedText;
  hours: LocalizedText;
  social: SocialLinks;
  defaultLocale: Locale;
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
}

export type SaleItemType = "bird" | "egg" | "chick" | "kg-sale" | "other";
export type PaymentStatus = "paid" | "pending" | "partial";
export type PaymentMethod = "cash" | "upi" | "bank" | "other";

export interface Sale extends BaseRecord {
  date: string;
  customerName: string;
  customerPhone: string;
  itemType: SaleItemType;
  itemId?: string;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface Activity {
  id: string;
  at: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string;
  summary: string;
}

export interface BackupMeta {
  id: string;
  createdAt: string;
  label: string;
  counts: Record<string, number>;
}

export interface MediaItem {
  path: string;
  name: string;
  folder: string;
  size: number;
  updatedAt: string;
  source: "seed" | "upload";
}

export type DataFile =
  | "settings.json"
  | "collections.json"
  | "categories.json"
  | "birds.json"
  | "eggs.json"
  | "chicks.json"
  | "kg-sale.json"
  | "sales.json"
  | "activity.json";

export type EntityKey =
  | "birds"
  | "eggs"
  | "chicks"
  | "kg-sale"
  | "collections"
  | "categories"
  | "sales";

export type CatalogueEntityKey = Exclude<EntityKey, "sales">;

export type AnyRecord = Bird | Egg | Chick | KgSale | Collection | Category | Sale;

import type { CatalogueEntityKey } from "@/types";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "switch"
  | "images"
  | "image"
  | "localized"
  | "localizedTextarea"
  | "age"
  | "ref";

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldDef {
  path: string;
  label: string;
  type: FieldType;
  options?: FieldOption[];
  refKey?: "collections" | "birds" | "categories";
  required?: boolean;
  help?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  half?: boolean;
  folder?: string;
  disabledOnEdit?: boolean;
  section?: string;
}

export interface ColumnDef {
  key: string;
  label: string;
  type: "image" | "localized" | "price" | "text" | "age" | "status" | "date" | "bool" | "badge";
  suffix?: string;
  options?: FieldOption[];
}

export interface FilterDef {
  key: string;
  label: string;
  options: FieldOption[];
}

export interface EntityUIConfig {
  title: string;
  description: string;
  singular: string;
  previewBase: string;
  fields: FieldDef[];
  columns: ColumnDef[];
  filters?: FilterDef[];
  createDefaults: Record<string, unknown>;
  supportsDuplicate: boolean;
  fixedCategory?: string;
  hideFields?: string[];
  searchPaths: string[];
  imageFolder: string;
}

const availabilityOptions: FieldOption[] = [
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "sold_out", label: "Sold out" },
];

const genderOptions: FieldOption[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "pair", label: "Pair" },
  { value: "unsexed", label: "Unsexed" },
];

const birdCategoryOptions: FieldOption[] = [
  { value: "male", label: "Male Birds" },
  { value: "female", label: "Female Birds" },
  { value: "breeder", label: "Breeder Pairs" },
];

const publishFields: FieldDef[] = [
  { path: "published", label: "Published on website", type: "switch", help: "Unpublished items stay hidden from the customer website." },
  { path: "featured", label: "Featured", type: "switch", help: "Featured items appear first and on the home page." },
];

const birdFields: FieldDef[] = [
  { path: "name", label: "Name", type: "localized", required: true, section: "Basics" },
  { path: "description", label: "Description", type: "localizedTextarea", section: "Basics" },
  { path: "collectionId", label: "Collection", type: "ref", refKey: "collections", required: true, section: "Classification" },
  { path: "category", label: "Category", type: "select", options: birdCategoryOptions, required: true, section: "Classification" },
  { path: "gender", label: "Gender", type: "select", options: genderOptions, required: true, section: "Classification" },
  { path: "age", label: "Age", type: "age", required: true, section: "Specifications" },
  { path: "weightKg", label: "Weight (kg)", type: "number", step: 0.1, min: 0.1, required: true, half: true, section: "Specifications" },
  { path: "price", label: "Price (₹)", type: "number", step: 1, min: 0, required: true, half: true, section: "Specifications" },
  { path: "quantity", label: "Quantity available", type: "number", step: 1, min: 0, half: true, section: "Specifications" },
  { path: "availability", label: "Availability", type: "select", options: availabilityOptions, required: true, half: true, section: "Specifications" },
  { path: "maleBirdId", label: "Male partner (breeder pairs)", type: "ref", refKey: "birds", help: "Optional. Used for breeder pairs.", half: true, section: "Pair details" },
  { path: "femaleBirdId", label: "Female partner (breeder pairs)", type: "ref", refKey: "birds", help: "Optional. Used for breeder pairs.", half: true, section: "Pair details" },
  { path: "images", label: "Images", type: "images", folder: "birds", section: "Images" },
  ...publishFields,
];

const eggFields: FieldDef[] = [
  { path: "name", label: "Name", type: "localized", required: true, section: "Basics" },
  { path: "description", label: "Description", type: "localizedTextarea", section: "Basics" },
  { path: "eggType", label: "Egg type", type: "select", options: [{ value: "fertile", label: "Fertile" }, { value: "table", label: "Table" }], required: true, half: true, section: "Pricing" },
  { path: "priceUnit", label: "Price unit", type: "select", options: [{ value: "egg", label: "Per egg" }, { value: "dozen", label: "Per dozen" }, { value: "tray", label: "Per tray" }], required: true, half: true, section: "Pricing" },
  { path: "price", label: "Price (₹)", type: "number", step: 1, min: 0, required: true, half: true, section: "Pricing" },
  { path: "quantity", label: "Quantity available", type: "number", step: 1, min: 0, half: true, section: "Pricing" },
  { path: "availability", label: "Availability", type: "select", options: availabilityOptions, required: true, half: true, section: "Pricing" },
  { path: "motherBirdId", label: "Mother bird", type: "ref", refKey: "birds", half: true, section: "Parents" },
  { path: "fatherBirdId", label: "Father bird", type: "ref", refKey: "birds", half: true, section: "Parents" },
  { path: "images", label: "Images", type: "images", folder: "eggs", section: "Images" },
  ...publishFields,
];

const chickFields: FieldDef[] = [
  { path: "name", label: "Name", type: "localized", required: true, section: "Basics" },
  { path: "description", label: "Description", type: "localizedTextarea", section: "Basics" },
  { path: "collectionId", label: "Collection", type: "ref", refKey: "collections", required: true, half: true, section: "Classification" },
  { path: "gender", label: "Gender", type: "select", options: genderOptions, required: true, half: true, section: "Classification" },
  { path: "ageDays", label: "Age (days)", type: "number", step: 1, min: 1, required: true, half: true, section: "Specifications" },
  { path: "price", label: "Price per chick (₹)", type: "number", step: 1, min: 0, required: true, half: true, section: "Specifications" },
  { path: "quantity", label: "Quantity available", type: "number", step: 1, min: 0, required: true, half: true, section: "Specifications" },
  { path: "availability", label: "Availability", type: "select", options: availabilityOptions, required: true, half: true, section: "Specifications" },
  { path: "vaccination", label: "Vaccination", type: "localized", section: "Specifications" },
  { path: "motherBirdId", label: "Mother bird", type: "ref", refKey: "birds", half: true, section: "Parents" },
  { path: "fatherBirdId", label: "Father bird", type: "ref", refKey: "birds", half: true, section: "Parents" },
  { path: "images", label: "Images", type: "images", folder: "chicks", section: "Images" },
  ...publishFields,
];

const kgFields: FieldDef[] = [
  { path: "name", label: "Name", type: "localized", required: true, section: "Basics" },
  { path: "description", label: "Description", type: "localizedTextarea", section: "Basics" },
  { path: "collectionId", label: "Collection", type: "ref", refKey: "collections", required: true, half: true, section: "Pricing" },
  { path: "saleType", label: "Sale type", type: "select", options: [{ value: "live", label: "Live" }, { value: "dressed", label: "Dressed" }], required: true, half: true, section: "Pricing" },
  { path: "pricePerKg", label: "Price per kg (₹)", type: "number", step: 1, min: 1, required: true, half: true, section: "Pricing" },
  { path: "minimumWeightKg", label: "Minimum weight (kg)", type: "number", step: 0.1, min: 0.1, required: true, half: true, section: "Pricing" },
  { path: "availability", label: "Availability", type: "select", options: availabilityOptions, required: true, half: true, section: "Pricing" },
  { path: "images", label: "Images", type: "images", folder: "kg", section: "Images" },
  ...publishFields,
];

const collectionFields: FieldDef[] = [
  { path: "id", label: "Collection ID", type: "text", help: "Lowercase letters, numbers and hyphens. Leave blank to generate from the English name.", disabledOnEdit: true, half: true, section: "Basics" },
  { path: "order", label: "Display order", type: "number", step: 1, min: 0, half: true, section: "Basics" },
  { path: "name", label: "Name", type: "localized", required: true, section: "Basics" },
  { path: "region", label: "Region", type: "localized", required: true, section: "Basics" },
  { path: "description", label: "Description", type: "localizedTextarea", section: "Basics" },
  { path: "image", label: "Cover image", type: "image", folder: "collections", section: "Images" },
  { path: "published", label: "Published on website", type: "switch" },
];

const categoryFields: FieldDef[] = [
  { path: "id", label: "Category ID", type: "text", help: "Lowercase letters, numbers and hyphens. Leave blank to generate from the English name.", disabledOnEdit: true, half: true, section: "Basics" },
  { path: "slug", label: "Slug", type: "text", help: "Optional. Defaults to the category ID.", half: true, section: "Basics" },
  { path: "order", label: "Display order", type: "number", step: 1, min: 0, half: true, section: "Basics" },
  { path: "name", label: "Name", type: "localized", required: true, section: "Basics" },
  { path: "description", label: "Description", type: "localizedTextarea", section: "Basics" },
  { path: "published", label: "Published on website", type: "switch" },
];

export const ENTITY_UI: Record<CatalogueEntityKey, EntityUIConfig> = {
  birds: {
    title: "Birds",
    description: "Male birds, female birds and breeder pairs across every collection.",
    singular: "Bird",
    previewBase: "/te/birds/",
    fields: birdFields,
    columns: [
      { key: "images", label: "Photo", type: "image" },
      { key: "name", label: "Bird", type: "localized" },
      { key: "category", label: "Category", type: "badge", options: birdCategoryOptions },
      { key: "price", label: "Price", type: "price" },
      { key: "availability", label: "Availability", type: "status" },
      { key: "updatedAt", label: "Updated", type: "date" },
    ],
    filters: [
      { key: "collectionId", label: "All collections", options: [] },
      { key: "category", label: "All categories", options: birdCategoryOptions },
      { key: "availability", label: "All availability", options: availabilityOptions },
    ],
    createDefaults: {
      name: { te: "", en: "" },
      description: { te: "", en: "" },
      collectionId: "",
      category: "male",
      gender: "male",
      age: { value: 12, unit: "months" },
      weightKg: 2.5,
      price: 3500,
      currency: "INR",
      quantity: 1,
      availability: "available",
      images: [],
      published: true,
      featured: false,
    },
    supportsDuplicate: true,
    searchPaths: ["id", "name.te", "name.en"],
    imageFolder: "birds",
  },
  eggs: {
    title: "Eggs",
    description: "Fertile and table eggs with parent bird links.",
    singular: "Egg",
    previewBase: "/te/eggs/",
    fields: eggFields,
    columns: [
      { key: "images", label: "Photo", type: "image" },
      { key: "name", label: "Egg", type: "localized" },
      { key: "eggType", label: "Type", type: "badge", options: [{ value: "fertile", label: "Fertile" }, { value: "table", label: "Table" }] },
      { key: "price", label: "Price", type: "price" },
      { key: "availability", label: "Availability", type: "status" },
      { key: "updatedAt", label: "Updated", type: "date" },
    ],
    filters: [
      { key: "eggType", label: "All types", options: [{ value: "fertile", label: "Fertile" }, { value: "table", label: "Table" }] },
      { key: "availability", label: "All availability", options: availabilityOptions },
    ],
    createDefaults: {
      name: { te: "", en: "" },
      description: { te: "", en: "" },
      eggType: "fertile",
      price: 30,
      priceUnit: "egg",
      quantity: 10,
      availability: "available",
      images: [],
      published: true,
      featured: false,
    },
    supportsDuplicate: true,
    searchPaths: ["id", "name.te", "name.en"],
    imageFolder: "eggs",
  },
  chicks: {
    title: "Chicks",
    description: "Day-old to 60-day chicks, grouped by age on the website.",
    singular: "Chick",
    previewBase: "/te/chicks/",
    fields: chickFields,
    columns: [
      { key: "images", label: "Photo", type: "image" },
      { key: "name", label: "Chick", type: "localized" },
      { key: "ageDays", label: "Age", type: "age", suffix: " days" },
      { key: "price", label: "Price", type: "price", suffix: " / chick" },
      { key: "availability", label: "Availability", type: "status" },
      { key: "updatedAt", label: "Updated", type: "date" },
    ],
    filters: [
      { key: "collectionId", label: "All collections", options: [] },
      { key: "availability", label: "All availability", options: availabilityOptions },
    ],
    createDefaults: {
      name: { te: "", en: "" },
      description: { te: "", en: "" },
      collectionId: "",
      ageDays: 15,
      gender: "unsexed",
      price: 150,
      priceUnit: "chick",
      quantity: 10,
      vaccination: { te: "", en: "" },
      availability: "available",
      images: [],
      published: true,
      featured: false,
    },
    supportsDuplicate: true,
    searchPaths: ["id", "name.te", "name.en"],
    imageFolder: "chicks",
  },
  "kg-sale": {
    title: "KG Sale",
    description: "Live and dressed chicken sold by weight, with a price calculator on the website.",
    singular: "KG listing",
    previewBase: "/te/kg-sale#",
    fields: kgFields,
    columns: [
      { key: "images", label: "Photo", type: "image" },
      { key: "name", label: "Listing", type: "localized" },
      { key: "saleType", label: "Type", type: "badge", options: [{ value: "live", label: "Live" }, { value: "dressed", label: "Dressed" }] },
      { key: "pricePerKg", label: "Per kg", type: "price", suffix: " / kg" },
      { key: "availability", label: "Availability", type: "status" },
      { key: "updatedAt", label: "Updated", type: "date" },
    ],
    filters: [
      { key: "collectionId", label: "All collections", options: [] },
      { key: "saleType", label: "All types", options: [{ value: "live", label: "Live" }, { value: "dressed", label: "Dressed" }] },
      { key: "availability", label: "All availability", options: availabilityOptions },
    ],
    createDefaults: {
      name: { te: "", en: "" },
      description: { te: "", en: "" },
      collectionId: "",
      saleType: "live",
      pricePerKg: 600,
      minimumWeightKg: 1,
      availability: "available",
      images: [],
      published: true,
      featured: false,
    },
    supportsDuplicate: true,
    searchPaths: ["id", "name.te", "name.en"],
    imageFolder: "kg",
  },
  collections: {
    title: "Collections",
    description: "Regional collections shown on the home page, navigation and collection pages.",
    singular: "Collection",
    previewBase: "/te/collections/",
    fields: collectionFields,
    columns: [
      { key: "image", label: "Cover", type: "image" },
      { key: "name", label: "Collection", type: "localized" },
      { key: "region", label: "Region", type: "localized" },
      { key: "order", label: "Order", type: "text" },
      { key: "published", label: "Status", type: "bool" },
    ],
    createDefaults: {
      id: "",
      name: { te: "", en: "" },
      region: { te: "", en: "" },
      description: { te: "", en: "" },
      image: "",
      order: 3,
      published: true,
    },
    supportsDuplicate: false,
    searchPaths: ["id", "name.te", "name.en", "region.en"],
    imageFolder: "collections",
  },
  categories: {
    title: "Categories",
    description: "Bird categories used for filtering inside each collection.",
    singular: "Category",
    previewBase: "/te/collections?category=",
    fields: categoryFields,
    columns: [
      { key: "name", label: "Category", type: "localized" },
      { key: "slug", label: "Slug", type: "text" },
      { key: "order", label: "Order", type: "text" },
      { key: "published", label: "Status", type: "bool" },
    ],
    createDefaults: {
      id: "",
      slug: "",
      name: { te: "", en: "" },
      description: { te: "", en: "" },
      order: 4,
      published: true,
    },
    supportsDuplicate: false,
    searchPaths: ["id", "slug", "name.te", "name.en"],
    imageFolder: "categories",
  },
};

export const BREEDER_UI: EntityUIConfig = {
  ...ENTITY_UI.birds,
  title: "Breeder Pairs",
  description: "Verified male-female pairs. Each pair links to its male and female bird records.",
  singular: "Breeder pair",
  fixedCategory: "breeder",
  hideFields: ["category"],
  createDefaults: {
    ...ENTITY_UI.birds.createDefaults,
    category: "breeder",
    gender: "pair",
    price: 8500,
    weightKg: 5.5,
    quantity: 1,
  },
  filters: [
    { key: "collectionId", label: "All collections", options: [] },
    { key: "availability", label: "All availability", options: availabilityOptions },
  ],
};

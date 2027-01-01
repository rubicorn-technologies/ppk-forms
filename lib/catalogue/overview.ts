import type { Activity, Bird, Category, Chick, Collection, Egg, KgSale, LocalizedText } from "@/types";

export interface OverviewItem {
  id: string;
  type: "bird" | "egg" | "chick" | "kg";
  name: LocalizedText;
  price: number;
  createdAt: string;
  updatedAt: string;
  published: boolean;
  availability: string;
}

export interface Overview {
  counts: {
    birds: number;
    eggs: number;
    chicks: number;
    kg: number;
    totalProducts: number;
    available: number;
    unavailable: number;
    published: number;
    drafts: number;
    featured: number;
  };
  byCollection: Array<{
    id: string;
    name: LocalizedText;
    birds: number;
    chicks: number;
    kg: number;
    total: number;
  }>;
  byCategory: Array<{ id: string; name: LocalizedText; count: number }>;
  recentlyAdded: OverviewItem[];
  recentlyModified: OverviewItem[];
  recentActivity: Activity[];
  lastUpdated: string | null;
}

export function buildOverview(input: {
  birds: Bird[];
  eggs: Egg[];
  chicks: Chick[];
  kg: KgSale[];
  collections: Collection[];
  categories: Category[];
  activity: Activity[];
}): Overview {
  const { birds, eggs, chicks, kg, collections, categories, activity } = input;
  const all: OverviewItem[] = [
    ...birds.map((item) => ({
      id: item.id,
      type: "bird" as const,
      name: item.name,
      price: item.price,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      published: item.published,
      availability: item.availability,
    })),
    ...eggs.map((item) => ({
      id: item.id,
      type: "egg" as const,
      name: item.name,
      price: item.price,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      published: item.published,
      availability: item.availability,
    })),
    ...chicks.map((item) => ({
      id: item.id,
      type: "chick" as const,
      name: item.name,
      price: item.price,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      published: item.published,
      availability: item.availability,
    })),
    ...kg.map((item) => ({
      id: item.id,
      type: "kg" as const,
      name: item.name,
      price: item.pricePerKg,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      published: item.published,
      availability: item.availability,
    })),
  ];

  const available = all.filter((item) => item.availability === "available").length;
  const published = all.filter((item) => item.published).length;
  const featured =
    birds.filter((item) => item.featured).length +
    eggs.filter((item) => item.featured).length +
    chicks.filter((item) => item.featured).length +
    kg.filter((item) => item.featured).length;

  const lastUpdated = all.reduce<string | null>(
    (latest, item) => (!latest || item.updatedAt > latest ? item.updatedAt : latest),
    null,
  );

  return {
    counts: {
      birds: birds.length,
      eggs: eggs.length,
      chicks: chicks.length,
      kg: kg.length,
      totalProducts: all.length,
      available,
      unavailable: all.length - available,
      published,
      drafts: all.length - published,
      featured,
    },
    byCollection: collections.map((collection) => {
      const collectionBirds = birds.filter((item) => item.collectionId === collection.id).length;
      const collectionChicks = chicks.filter((item) => item.collectionId === collection.id).length;
      const collectionKg = kg.filter((item) => item.collectionId === collection.id).length;
      return {
        id: collection.id,
        name: collection.name,
        birds: collectionBirds,
        chicks: collectionChicks,
        kg: collectionKg,
        total: collectionBirds + collectionChicks + collectionKg,
      };
    }),
    byCategory: categories.map((category) => ({
      id: category.id,
      name: category.name,
      count: birds.filter((bird) => bird.category === category.id || bird.category === category.slug).length,
    })),
    recentlyAdded: [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6),
    recentlyModified: [...all].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6),
    recentActivity: [...activity].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8),
    lastUpdated,
  };
}

import type { Bird, Chick, Egg, KgSale } from "@/types";
import { roundMoney } from "@/lib/utils";

export const AGE_BUCKETS = [
  { id: "1-7", min: 1, max: 7 },
  { id: "8-15", min: 8, max: 15 },
  { id: "16-30", min: 16, max: 30 },
  { id: "31-45", min: 31, max: 45 },
  { id: "45-plus", min: 46, max: Number.POSITIVE_INFINITY },
] as const;

export type AgeBucketId = (typeof AGE_BUCKETS)[number]["id"];

export function getAgeBucket(ageDays: number): AgeBucketId | null {
  const bucket = AGE_BUCKETS.find((item) => ageDays >= item.min && ageDays <= item.max);
  return bucket ? bucket.id : null;
}

export function filterChicksByAge(chicks: Chick[], bucketId: string | null | undefined): Chick[] {
  if (!bucketId) return chicks;
  const bucket = AGE_BUCKETS.find((item) => item.id === bucketId);
  if (!bucket) return chicks;
  return chicks.filter((chick) => chick.ageDays >= bucket.min && chick.ageDays <= bucket.max);
}

export function calculateKgTotal(weightKg: number, pricePerKg: number): number {
  if (!Number.isFinite(weightKg) || !Number.isFinite(pricePerKg)) return 0;
  if (weightKg <= 0 || pricePerKg <= 0) return 0;
  return roundMoney(weightKg * pricePerKg);
}

export function publishedOnly<T extends { published: boolean }>(items: T[]): T[] {
  return items.filter((item) => item.published);
}

export function sortByOrder<T extends { order: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.order - b.order);
}

export function sortByNewest<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function sortByUpdated<T extends { updatedAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/**
 * Collections showcase fighters (male birds) and breeder pairs only.
 * Female birds are listed separately under the Female Birds category view.
 */
export const COLLECTION_CATEGORIES = ["male", "breeder"] as const;

export function isCollectionCategory(category: string): boolean {
  return (COLLECTION_CATEGORIES as readonly string[]).includes(category);
}

export function collectionBirds(birds: Bird[], collectionId: string): Bird[] {
  return birds.filter(
    (bird) => bird.collectionId === collectionId && isCollectionCategory(bird.category),
  );
}

export function filterBirds(
  birds: Bird[],
  filters: { collectionId?: string; category?: string; featured?: boolean },
): Bird[] {
  return birds.filter((bird) => {
    if (filters.collectionId && bird.collectionId !== filters.collectionId) return false;
    if (filters.category && filters.category !== "all" && bird.category !== filters.category) return false;
    if (filters.featured !== undefined && bird.featured !== filters.featured) return false;
    return true;
  });
}

export function findBird(birds: Bird[], id: string | undefined | null): Bird | undefined {
  if (!id) return undefined;
  return birds.find((bird) => bird.id === id);
}

export function findEgg(eggs: Egg[], id: string | undefined | null): Egg | undefined {
  if (!id) return undefined;
  return eggs.find((egg) => egg.id === id);
}

export function findChick(chicks: Chick[], id: string | undefined | null): Chick | undefined {
  if (!id) return undefined;
  return chicks.find((chick) => chick.id === id);
}

export function findKg(kg: KgSale[], id: string | undefined | null): KgSale | undefined {
  if (!id) return undefined;
  return kg.find((item) => item.id === id);
}

export function lowestPrice(items: { price?: number; pricePerKg?: number }[]): number | null {
  const prices = items
    .map((item) => item.price ?? item.pricePerKg)
    .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  if (prices.length === 0) return null;
  return Math.min(...prices);
}

import { describe, expect, it } from "vitest";
import {
  calculateKgTotal,
  collectionBirds,
  filterBirds,
  filterChicksByAge,
  findBird,
  getAgeBucket,
  lowestPrice,
  publishedOnly,
  sortByNewest,
  sortByOrder,
} from "@/lib/catalogue/queries";
import type { Bird, Chick } from "@/types";

const birds = [
  { id: "BRD-001", collectionId: "bhimavaram", category: "male", featured: true, published: true, createdAt: "2026-12-01" },
  { id: "BRD-002", collectionId: "bhimavaram", category: "female", featured: false, published: true, createdAt: "2026-12-02" },
  { id: "BRD-003", collectionId: "salem", category: "breeder", featured: true, published: false, createdAt: "2026-12-03" },
] as Bird[];

const chicks = [
  { id: "CHK-001", ageDays: 7 },
  { id: "CHK-002", ageDays: 15 },
  { id: "CHK-003", ageDays: 30 },
  { id: "CHK-004", ageDays: 45 },
  { id: "CHK-005", ageDays: 60 },
] as Chick[];

describe("catalogue queries", () => {
  it("maps age days to buckets", () => {
    expect(getAgeBucket(1)).toBe("1-7");
    expect(getAgeBucket(7)).toBe("1-7");
    expect(getAgeBucket(8)).toBe("8-15");
    expect(getAgeBucket(16)).toBe("16-30");
    expect(getAgeBucket(31)).toBe("31-45");
    expect(getAgeBucket(46)).toBe("45-plus");
    expect(getAgeBucket(60)).toBe("45-plus");
    expect(getAgeBucket(0)).toBeNull();
  });

  it("filters chicks by age bucket", () => {
    expect(filterChicksByAge(chicks, "1-7").map((c) => c.id)).toEqual(["CHK-001"]);
    expect(filterChicksByAge(chicks, "45-plus").map((c) => c.id)).toEqual(["CHK-005"]);
    expect(filterChicksByAge(chicks, "unknown")).toHaveLength(5);
    expect(filterChicksByAge(chicks, null)).toHaveLength(5);
  });

  it("calculates KG totals safely", () => {
    expect(calculateKgTotal(1.5, 600)).toBe(900);
    expect(calculateKgTotal(2.25, 750)).toBe(1687.5);
    expect(calculateKgTotal(0, 600)).toBe(0);
    expect(calculateKgTotal(-1, 600)).toBe(0);
    expect(calculateKgTotal(Number.NaN, 600)).toBe(0);
  });

  it("filters birds by collection, category and featured", () => {
    expect(filterBirds(birds, { collectionId: "bhimavaram" })).toHaveLength(2);
    expect(filterBirds(birds, { category: "female" }).map((b) => b.id)).toEqual(["BRD-002"]);
    expect(filterBirds(birds, { category: "all" })).toHaveLength(3);
    expect(filterBirds(birds, { featured: true }).map((b) => b.id)).toEqual(["BRD-001", "BRD-003"]);
  });

  it("lists only fighters and breeder pairs inside a collection", () => {
    expect(collectionBirds(birds, "bhimavaram").map((b) => b.id)).toEqual(["BRD-001"]);
    expect(collectionBirds(birds, "salem").map((b) => b.id)).toEqual(["BRD-003"]);
    expect(collectionBirds(birds, "missing")).toEqual([]);
  });

  it("finds birds and returns undefined for missing ids", () => {
    expect(findBird(birds, "BRD-002")?.id).toBe("BRD-002");
    expect(findBird(birds, "nope")).toBeUndefined();
    expect(findBird(birds, undefined)).toBeUndefined();
  });

  it("filters published items and sorts", () => {
    expect(publishedOnly(birds).map((b) => b.id)).toEqual(["BRD-001", "BRD-002"]);
    expect(sortByNewest(birds).map((b) => b.id)).toEqual(["BRD-003", "BRD-002", "BRD-001"]);
    expect(sortByOrder([{ order: 2 }, { order: 1 }, { order: 3 }]).map((i) => i.order)).toEqual([1, 2, 3]);
  });

  it("finds the lowest price across price fields", () => {
    expect(lowestPrice([{ price: 5000 }, { price: 3500 }])).toBe(3500);
    expect(lowestPrice([{ pricePerKg: 750 }, { pricePerKg: 600 }])).toBe(600);
    expect(lowestPrice([])).toBeNull();
  });
});

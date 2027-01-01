import { describe, expect, it } from "vitest";
import { buildOverview } from "@/lib/catalogue/overview";
import birds from "@/data/birds.json";
import eggs from "@/data/eggs.json";
import chicks from "@/data/chicks.json";
import kg from "@/data/kg-sale.json";
import collections from "@/data/collections.json";
import categories from "@/data/categories.json";
import activity from "@/data/activity.json";
import type { Activity, Bird, Category, Chick, Collection, Egg, KgSale } from "@/types";

describe("admin overview", () => {
  const overview = buildOverview({
    birds: birds as Bird[],
    eggs: eggs as Egg[],
    chicks: chicks as Chick[],
    kg: kg as KgSale[],
    collections: collections as Collection[],
    categories: categories as Category[],
    activity: activity as Activity[],
  });

  it("counts every product type", () => {
    expect(overview.counts.birds).toBe(birds.length);
    expect(overview.counts.eggs).toBe(eggs.length);
    expect(overview.counts.chicks).toBe(chicks.length);
    expect(overview.counts.kg).toBe(kg.length);
    expect(overview.counts.totalProducts).toBe(birds.length + eggs.length + chicks.length + kg.length);
  });

  it("splits available, unavailable, published and drafts", () => {
    expect(overview.counts.available + overview.counts.unavailable).toBe(overview.counts.totalProducts);
    expect(overview.counts.published + overview.counts.drafts).toBe(overview.counts.totalProducts);
    expect(overview.counts.unavailable).toBeGreaterThan(0);
    expect(overview.counts.featured).toBeGreaterThan(0);
  });

  it("groups by collection and category", () => {
    const bhimavaram = overview.byCollection.find((item) => item.id === "bhimavaram");
    expect(bhimavaram?.birds).toBe(birds.filter((bird) => bird.collectionId === "bhimavaram").length);
    expect(overview.byCollection.reduce((sum, item) => sum + item.total, 0)).toBeGreaterThan(0);
    const male = overview.byCategory.find((item) => item.id === "male");
    expect(male?.count).toBe(birds.filter((bird) => bird.category === "male").length);
  });

  it("lists recent items and activity in descending order", () => {
    expect(overview.recentlyAdded.length).toBeLessThanOrEqual(6);
    expect(overview.recentActivity.length).toBeLessThanOrEqual(8);
    const added = overview.recentlyAdded.map((item) => item.createdAt);
    expect([...added].sort((a, b) => b.localeCompare(a))).toEqual(added);
    expect(overview.lastUpdated).toBeTruthy();
  });
});

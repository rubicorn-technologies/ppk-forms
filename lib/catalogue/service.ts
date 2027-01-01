import { cache } from "react";
import { storage } from "@/lib/storage";
import type {
  Activity,
  Bird,
  Category,
  Chick,
  Collection,
  Egg,
  KgSale,
  Sale,
  Settings,
} from "@/types";
import { publishedOnly, sortByOrder } from "./queries";

export const getSettings = cache(async (): Promise<Settings> => {
  const settings = await storage.readData<Settings>("settings.json");
  return {
    ...settings,
    whatsappNumber: settings.whatsappNumber || process.env.WHATSAPP_NUMBER || "",
  };
});

export const getCollections = cache(async (): Promise<Collection[]> => {
  return sortByOrder(await storage.readData<Collection[]>("collections.json"));
});

export const getCategories = cache(async (): Promise<Category[]> => {
  return sortByOrder(await storage.readData<Category[]>("categories.json"));
});

export const getBirds = cache(async (): Promise<Bird[]> => {
  return storage.readData<Bird[]>("birds.json");
});

export const getEggs = cache(async (): Promise<Egg[]> => {
  return storage.readData<Egg[]>("eggs.json");
});

export const getChicks = cache(async (): Promise<Chick[]> => {
  return storage.readData<Chick[]>("chicks.json");
});

export const getKgSale = cache(async (): Promise<KgSale[]> => {
  return storage.readData<KgSale[]>("kg-sale.json");
});

export const getSales = cache(async (): Promise<Sale[]> => {
  return storage.readData<Sale[]>("sales.json");
});

export const getActivity = cache(async (): Promise<Activity[]> => {
  const list = await storage.readData<Activity[]>("activity.json");
  return [...list].sort((a, b) => b.at.localeCompare(a.at));
});

export const getPublicCatalogue = cache(async () => {
  const [settings, collections, categories, birds, eggs, chicks, kg] = await Promise.all([
    getSettings(),
    getCollections(),
    getCategories(),
    getBirds(),
    getEggs(),
    getChicks(),
    getKgSale(),
  ]);
  return {
    settings,
    collections: collections.filter((item) => item.published),
    categories: categories.filter((item) => item.published),
    birds: publishedOnly(birds),
    eggs: publishedOnly(eggs),
    chicks: publishedOnly(chicks),
    kg: publishedOnly(kg),
  };
});

export const getAdminCatalogue = cache(async () => {
  const [settings, collections, categories, birds, eggs, chicks, kg, sales, activity] = await Promise.all([
    getSettings(),
    getCollections(),
    getCategories(),
    getBirds(),
    getEggs(),
    getChicks(),
    getKgSale(),
    getSales(),
    getActivity(),
  ]);
  return { settings, collections, categories, birds, eggs, chicks, kg, sales, activity };
});

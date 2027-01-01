import type { Activity, Bird, Category, Chick, Collection, Egg, KgSale, LocalizedText, Sale } from "@/types";

export interface SalesMonthPoint {
  month: string;
  label: string;
  revenue: number;
  collected: number;
  sales: number;
}

export interface SalesTopItem {
  name: string;
  itemType: string;
  quantity: number;
  revenue: number;
  sales: number;
}

export interface SalesSummary {
  today: string;
  todayRevenue: number;
  todaySales: number;
  month: string;
  monthRevenue: number;
  monthCollected: number;
  monthSales: number;
  monthPending: number;
  allTimeRevenue: number;
  allTimeCollected: number;
  allTimeSales: number;
  pendingAmount: number;
  averageSale: number;
  monthly: SalesMonthPoint[];
  topItems: SalesTopItem[];
  recentSales: Sale[];
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Calendar date (YYYY-MM-DD) in India Standard Time, regardless of server timezone. */
export function istDateKey(date: Date): string {
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

function monthKeyOf(dateKey: string): string {
  return dateKey.slice(0, 7);
}

function monthLabel(monthKey: string): string {
  const date = new Date(monthKey + "-01T00:00:00Z");
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" }).format(date);
}

function shiftMonth(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + delta, 1)).toISOString().slice(0, 7);
}

export function buildSalesSummary(sales: Sale[], now: Date = new Date()): SalesSummary {
  const today = istDateKey(now);
  const month = monthKeyOf(today);
  const pendingOf = (sale: Sale) => Math.max(0, sale.total - sale.amountPaid);
  const sum = (list: Sale[], pick: (sale: Sale) => number) => list.reduce((acc, sale) => acc + pick(sale), 0);

  const todayList = sales.filter((sale) => sale.date === today);
  const monthList = sales.filter((sale) => monthKeyOf(sale.date) === month);

  const months: string[] = [];
  for (let offset = -5; offset <= 0; offset += 1) months.push(shiftMonth(month, offset));
  const monthly: SalesMonthPoint[] = months.map((key) => {
    const list = sales.filter((sale) => monthKeyOf(sale.date) === key);
    return {
      month: key,
      label: monthLabel(key),
      revenue: sum(list, (sale) => sale.total),
      collected: sum(list, (sale) => sale.amountPaid),
      sales: list.length,
    };
  });

  const itemMap = new Map<string, SalesTopItem>();
  for (const sale of sales) {
    const key = sale.itemType + "|" + sale.itemName.trim().toLowerCase();
    const existing = itemMap.get(key);
    if (existing) {
      existing.quantity += sale.quantity;
      existing.revenue += sale.total;
      existing.sales += 1;
    } else {
      itemMap.set(key, {
        name: sale.itemName.trim(),
        itemType: sale.itemType,
        quantity: sale.quantity,
        revenue: sale.total,
        sales: 1,
      });
    }
  }
  const topItems = Array.from(itemMap.values())
    .sort((a, b) => b.revenue - a.revenue || b.quantity - a.quantity)
    .slice(0, 5);

  const recentSales = [...sales]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const allTimeRevenue = sum(sales, (sale) => sale.total);
  const allTimeCollected = sum(sales, (sale) => sale.amountPaid);

  return {
    today,
    todayRevenue: sum(todayList, (sale) => sale.total),
    todaySales: todayList.length,
    month,
    monthRevenue: sum(monthList, (sale) => sale.total),
    monthCollected: sum(monthList, (sale) => sale.amountPaid),
    monthSales: monthList.length,
    monthPending: sum(monthList, pendingOf),
    allTimeRevenue,
    allTimeCollected,
    allTimeSales: sales.length,
    pendingAmount: sum(sales, pendingOf),
    averageSale: sales.length > 0 ? Math.round(allTimeRevenue / sales.length) : 0,
    monthly,
    topItems,
    recentSales,
  };
}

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
  sales: SalesSummary;
}

export function buildOverview(input: {
  birds: Bird[];
  eggs: Egg[];
  chicks: Chick[];
  kg: KgSale[];
  collections: Collection[];
  categories: Category[];
  activity: Activity[];
  sales: Sale[];
  now?: Date;
}): Overview {
  const { birds, eggs, chicks, kg, collections, categories, activity, sales } = input;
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
    sales: buildSalesSummary(sales, input.now),
  };
}

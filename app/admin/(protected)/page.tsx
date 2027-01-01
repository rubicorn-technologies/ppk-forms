import Link from "next/link";
import {
  Activity as ActivityIcon,
  Archive,
  ArrowUpRight,
  Bird,
  Egg,
  Feather,
  FolderTree,
  Image as ImageIcon,
  Plus,
  Scale,
  Settings as SettingsIcon,
  Star,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAdminCatalogue } from "@/lib/catalogue/service";
import { buildOverview } from "@/lib/catalogue/overview";
import { formatDateTime, formatPrice, localized } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

const typeMeta: Record<string, { label: string; href: string; icon: typeof Bird }> = {
  bird: { label: "Bird", href: "/admin/birds", icon: Bird },
  egg: { label: "Egg", href: "/admin/eggs", icon: Egg },
  chick: { label: "Chick", href: "/admin/chicks", icon: Feather },
  kg: { label: "KG Sale", href: "/admin/kg-sale", icon: Scale },
};

export default async function AdminOverviewPage() {
  const data = await getAdminCatalogue();
  const overview = buildOverview(data);
  const { counts } = overview;

  const stats = [
    { label: "Total products", value: counts.totalProducts, hint: counts.published + " published · " + counts.drafts + " drafts", icon: FolderTree, accent: "bg-green/10 text-green" },
    { label: "Available now", value: counts.available, hint: counts.unavailable + " reserved or sold out", icon: Star, accent: "bg-gold/20 text-gold" },
    { label: "Birds", value: counts.birds, hint: data.collections.length + " collections", icon: Bird, accent: "bg-green/10 text-green" },
    { label: "Eggs · Chicks · KG", value: counts.eggs + counts.chicks + counts.kg, hint: counts.eggs + " eggs · " + counts.chicks + " chicks · " + counts.kg + " kg", icon: Egg, accent: "bg-gold/20 text-gold" },
  ];

  const modules = [
    { href: "/admin/birds", label: "Birds", count: counts.birds, icon: Bird },
    { href: "/admin/breeders", label: "Breeder Pairs", count: data.birds.filter((bird) => bird.category === "breeder").length, icon: Users },
    { href: "/admin/eggs", label: "Eggs", count: counts.eggs, icon: Egg },
    { href: "/admin/chicks", label: "Chicks", count: counts.chicks, icon: Feather },
    { href: "/admin/kg-sale", label: "KG Sale", count: counts.kg, icon: Scale },
    { href: "/admin/collections", label: "Collections", count: data.collections.length, icon: FolderTree },
    { href: "/admin/categories", label: "Categories", count: data.categories.length, icon: FolderTree },
    { href: "/admin/media", label: "Images", count: null, icon: ImageIcon },
  ];

  const maxCollection = Math.max(1, ...overview.byCollection.map((item) => item.total));

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Dashboard</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Overview</h1>
          <p className="mt-1.5 text-sm text-ink/55">
            {overview.lastUpdated
              ? "Catalogue last updated " + formatDateTime(overview.lastUpdated, "en")
              : "Your catalogue is ready to fill."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/admin/birds">
              <Plus className="size-4" />
              Add bird
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/backups">
              <Archive className="size-4" />
              Backup
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className={"grid size-10 place-items-center rounded-xl " + stat.accent}>
                <stat.icon className="size-5" />
              </span>
              <span className="font-display text-3xl font-semibold text-ink">{stat.value}</span>
            </div>
            <p className="mt-4 text-sm font-semibold text-ink">{stat.label}</p>
            <p className="mt-0.5 text-xs text-ink/45">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">By collection</h2>
            <Link href="/admin/collections" className="text-xs font-semibold text-green hover:underline">Manage</Link>
          </div>
          <div className="mt-5 space-y-5">
            {overview.byCollection.map((collection) => (
              <div key={collection.id}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-ink">{localized(collection.name, "en")}</span>
                  <span className="text-xs text-ink/50">{collection.total} items</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-ink/8">
                  <div
                    className="h-full origin-left rounded-full bg-green"
                    style={{ width: Math.max(6, Math.round((collection.total / maxCollection) * 100)) + "%" }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-ink/45">
                  {collection.birds} birds · {collection.chicks} chicks · {collection.kg} kg listings
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 border-t border-dashed border-ink/10 pt-5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">By category</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {overview.byCategory.map((category) => (
                <span key={category.id} className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream px-3 py-1.5 text-xs font-medium text-ink/65">
                  {localized(category.name, "en")}
                  <span className="rounded-full bg-ink/5 px-1.5 py-0.5 text-[10px] font-bold text-ink/50">{category.count}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Quick access</h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {modules.map((module) => (
              <Link
                key={module.href}
                href={module.href}
                className="group flex items-center gap-3 rounded-xl border border-ink/8 bg-cream px-3.5 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-soft"
              >
                <span className="grid size-9 place-items-center rounded-lg bg-green/8 text-green transition group-hover:bg-green group-hover:text-cream">
                  <module.icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{module.label}</span>
                  {module.count !== null && <span className="block text-[11px] text-ink/45">{module.count} records</span>}
                </span>
                <ArrowUpRight className="size-3.5 text-ink/25 transition group-hover:text-gold" />
              </Link>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/settings">
                <SettingsIcon className="size-4" />
                Business settings
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/activity">
                <ActivityIcon className="size-4" />
                Activity log
              </Link>
            </Button>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Recently added</h2>
          <ul className="mt-4 divide-y divide-ink/8">
            {overview.recentlyAdded.map((item) => {
              const meta = typeMeta[item.type];
              return (
                <li key={item.type + item.id} className="flex items-center gap-3 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gold/15 text-gold">
                    <meta.icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{localized(item.name, "en")}</p>
                    <p className="text-[11px] text-ink/45">{meta.label} · {item.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green">{formatPrice(item.price)}</p>
                    <Badge variant={item.published ? "default" : "muted"} className="mt-1">{item.published ? "Live" : "Draft"}</Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">Recent activity</h2>
            <Link href="/admin/activity" className="text-xs font-semibold text-green hover:underline">View all</Link>
          </div>
          <ul className="mt-4 space-y-3">
            {overview.recentActivity.map((entry) => (
              <li key={entry.id} className="flex items-start gap-3 rounded-xl border border-ink/8 bg-cream px-3.5 py-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-gold" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug text-ink/80">{entry.summary}</p>
                  <p className="mt-1 text-[11px] text-ink/40">{formatDateTime(entry.at, "en")} · {entry.action}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

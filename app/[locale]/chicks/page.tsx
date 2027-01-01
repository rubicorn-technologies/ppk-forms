import { notFound } from "next/navigation";
import { Bird } from "lucide-react";
import { ChickCard } from "@/components/catalogue/ChickCard";
import { FilterTabs } from "@/components/catalogue/FilterTabs";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { Reveal } from "@/components/shared/Reveal";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { AGE_BUCKETS, filterChicksByAge } from "@/lib/catalogue/queries";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { ageBucketLabel, localized } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function ChicksPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ age?: string; collection?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { age: rawAge, collection: rawCollection } = await searchParams;
  const { chicks, collections, settings } = await getPublicCatalogue();
  const activeAge = AGE_BUCKETS.some((bucket) => bucket.id === rawAge) ? (rawAge as string) : "all";
  const activeCollection = collections.some((item) => item.id === rawCollection)
    ? (rawCollection as string)
    : "all";
  const scoped = activeCollection === "all" ? chicks : chicks.filter((chick) => chick.collectionId === activeCollection);
  const sorted = [...scoped].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || a.ageDays - b.ageDays,
  );
  const filtered = activeAge === "all" ? sorted : filterChicksByAge(sorted, activeAge);
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);
  const collectionName = (id: string) => {
    const collection = collections.find((item) => item.id === id);
    return collection ? localized(collection.name, locale) : "";
  };

  const base = localePath(locale, "/chicks");
  const ageHref = (ageId: string | null) => {
    const params = new URLSearchParams();
    if (ageId) params.set("age", ageId);
    if (activeCollection !== "all") params.set("collection", activeCollection);
    const qs = params.toString();
    return base + (qs ? "?" + qs : "");
  };
  const collectionHref = (collectionId: string | null) => {
    const params = new URLSearchParams();
    if (activeAge !== "all") params.set("age", activeAge);
    if (collectionId) params.set("collection", collectionId);
    const qs = params.toString();
    return base + (qs ? "?" + qs : "");
  };

  const tabs = [
    { href: ageHref(null), label: dict.chicks.allAges, count: scoped.length, active: activeAge === "all" },
    ...AGE_BUCKETS.map((bucket) => ({
      href: ageHref(bucket.id),
      label: ageBucketLabel(bucket.id, dict),
      count: filterChicksByAge(scoped, bucket.id).length,
      active: activeAge === bucket.id,
    })),
  ];
  const regionTabs = [
    {
      href: collectionHref(null),
      label: dict.collections.allRegions,
      count: activeAge === "all" ? chicks.length : filterChicksByAge(chicks, activeAge).length,
      active: activeCollection === "all",
    },
    ...collections.map((collection) => ({
      href: collectionHref(collection.id),
      label: localized(collection.name, locale),
      count: filterChicksByAge(
        chicks.filter((chick) => chick.collectionId === collection.id),
        activeAge,
      ).length,
      active: activeCollection === collection.id,
    })),
  ];

  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/8">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
          <Breadcrumbs items={[{ label: dict.common.home, href: localePath(locale) }, { label: dict.nav.chicks }]} />
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-green">
                <span className="h-px w-7 bg-green/50" />
                {dict.chicks.eyebrow}
              </div>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
                {dict.chicks.title}
              </h1>
              <p className="mt-4 text-pretty text-base leading-relaxed text-ink/60">{dict.chicks.subtitle}</p>
            </div>
            <div className="hidden size-20 shrink-0 place-items-center rounded-3xl bg-green/10 text-green sm:grid">
              <Bird className="size-9" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs tabs={tabs} />
          <span className="text-xs text-ink/45">{filtered.length} {dict.nav.chicks}</span>
        </div>

        <div className="mt-4">
          <FilterTabs tabs={regionTabs} />
        </div>

        {filtered.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((chick, index) => (
              <Reveal key={chick.id} delay={(index % 3) * 80}>
                <ChickCard
                  chick={chick}
                  locale={locale}
                  whatsappNumber={settings.whatsappNumber}
                  collectionName={collectionName(chick.collectionId)}
                  priority={index < 3}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-8"
            title={dict.chicks.empty}
            text={dict.chicks.emptyText}
            action={<WhatsAppButton href={generalHref}>{dict.common.enquire}</WhatsAppButton>}
          />
        )}
      </section>
    </div>
  );
}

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
  searchParams: Promise<{ age?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { age: rawAge } = await searchParams;
  const { chicks, collections, settings } = await getPublicCatalogue();
  const activeAge = AGE_BUCKETS.some((bucket) => bucket.id === rawAge) ? (rawAge as string) : "all";
  const sorted = [...chicks].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || a.ageDays - b.ageDays,
  );
  const filtered = activeAge === "all" ? sorted : filterChicksByAge(sorted, activeAge);
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);
  const collectionName = (id: string) => {
    const collection = collections.find((item) => item.id === id);
    return collection ? localized(collection.name, locale) : "";
  };

  const tabs = [
    { href: localePath(locale, "/chicks"), label: dict.chicks.allAges, count: chicks.length, active: activeAge === "all" },
    ...AGE_BUCKETS.map((bucket) => ({
      href: localePath(locale, "/chicks") + "?age=" + bucket.id,
      label: ageBucketLabel(bucket.id, dict),
      count: filterChicksByAge(chicks, bucket.id).length,
      active: activeAge === bucket.id,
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

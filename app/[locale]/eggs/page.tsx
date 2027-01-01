import { notFound } from "next/navigation";
import { Egg } from "lucide-react";
import { EggCard } from "@/components/catalogue/EggCard";
import { FilterTabs } from "@/components/catalogue/FilterTabs";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { Reveal } from "@/components/shared/Reveal";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function EggsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { type: rawType } = await searchParams;
  const { eggs, birds, settings } = await getPublicCatalogue();
  const activeType = rawType === "fertile" || rawType === "table" ? rawType : "all";
  const sorted = [...eggs].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt),
  );
  const filtered = activeType === "all" ? sorted : sorted.filter((egg) => egg.eggType === activeType);
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);

  const tabs = [
    { href: localePath(locale, "/eggs"), label: dict.collections.all, count: eggs.length, active: activeType === "all" },
    { href: localePath(locale, "/eggs") + "?type=fertile", label: dict.eggs.fertile, count: eggs.filter((egg) => egg.eggType === "fertile").length, active: activeType === "fertile" },
    { href: localePath(locale, "/eggs") + "?type=table", label: dict.eggs.table, count: eggs.filter((egg) => egg.eggType === "table").length, active: activeType === "table" },
  ];

  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/8">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
          <Breadcrumbs items={[{ label: dict.common.home, href: localePath(locale) }, { label: dict.nav.eggs }]} />
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-green">
                <span className="h-px w-7 bg-green/50" />
                {dict.eggs.eyebrow}
              </div>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
                {dict.eggs.title}
              </h1>
              <p className="mt-4 text-pretty text-base leading-relaxed text-ink/60">{dict.eggs.subtitle}</p>
            </div>
            <div className="hidden size-20 shrink-0 place-items-center rounded-3xl bg-gold/15 text-gold sm:grid">
              <Egg className="size-9" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs tabs={tabs} />
          <span className="text-xs text-ink/45">{filtered.length} {dict.nav.eggs}</span>
        </div>

        {filtered.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((egg, index) => (
              <Reveal key={egg.id} delay={(index % 3) * 80}>
                <EggCard
                  egg={egg}
                  locale={locale}
                  whatsappNumber={settings.whatsappNumber}
                  mother={birds.find((bird) => bird.id === egg.motherBirdId)}
                  father={birds.find((bird) => bird.id === egg.fatherBirdId)}
                  priority={index < 3}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-8"
            title={dict.eggs.empty}
            text={dict.eggs.emptyText}
            action={<WhatsAppButton href={generalHref}>{dict.common.enquire}</WhatsAppButton>}
          />
        )}
      </section>
    </div>
  );
}

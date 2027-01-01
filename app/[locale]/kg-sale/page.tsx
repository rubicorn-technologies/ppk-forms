import { notFound } from "next/navigation";
import { Scale } from "lucide-react";
import { FilterTabs } from "@/components/catalogue/FilterTabs";
import { KgCard } from "@/components/catalogue/KgCard";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { Reveal } from "@/components/shared/Reveal";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { lowestPrice } from "@/lib/catalogue/queries";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { formatPrice, localized } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function KgSalePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ collection?: string; saleType?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { collection: rawCollection, saleType: rawSaleType } = await searchParams;
  const { kg, collections, settings } = await getPublicCatalogue();
  const activeCollection = collections.some((item) => item.id === rawCollection) ? (rawCollection as string) : "all";
  const activeSaleType = rawSaleType === "live" || rawSaleType === "dressed" ? rawSaleType : "all";
  const sorted = [...kg].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || a.pricePerKg - b.pricePerKg,
  );
  const filtered = sorted.filter(
    (item) =>
      (activeCollection === "all" || item.collectionId === activeCollection) &&
      (activeSaleType === "all" || item.saleType === activeSaleType),
  );
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);
  const minPrice = lowestPrice(kg);
  const collectionName = (id: string) => {
    const collection = collections.find((item) => item.id === id);
    return collection ? localized(collection.name, locale) : "";
  };

  const tabs = [
    { href: localePath(locale, "/kg-sale"), label: dict.collections.all, count: kg.length, active: activeCollection === "all" && activeSaleType === "all" },
    ...collections.map((collection) => ({
      href: localePath(locale, "/kg-sale") + "?collection=" + collection.id,
      label: localized(collection.name, locale),
      count: kg.filter((item) => item.collectionId === collection.id).length,
      active: activeCollection === collection.id && activeSaleType === "all",
    })),
    { href: localePath(locale, "/kg-sale") + "?saleType=live", label: dict.kg.live, count: kg.filter((item) => item.saleType === "live").length, active: activeSaleType === "live" },
    { href: localePath(locale, "/kg-sale") + "?saleType=dressed", label: dict.kg.dressed, count: kg.filter((item) => item.saleType === "dressed").length, active: activeSaleType === "dressed" },
  ];

  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/8">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
          <Breadcrumbs items={[{ label: dict.common.home, href: localePath(locale) }, { label: dict.nav.kgSale }]} />
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-green">
                <span className="h-px w-7 bg-green/50" />
                {dict.kg.eyebrow}
              </div>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
                {dict.kg.title}
              </h1>
              <p className="mt-4 text-pretty text-base leading-relaxed text-ink/60">{dict.kg.subtitle}</p>
              {minPrice !== null && (
                <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-semibold text-ink/75">
                  <Scale className="size-3.5 text-gold" />
                  {dict.kg.minPrice} {formatPrice(minPrice)} / {dict.common.perKg}
                </span>
              )}
            </div>
            <div className="hidden size-20 shrink-0 place-items-center rounded-3xl bg-gold/15 text-gold sm:grid">
              <Scale className="size-9" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs tabs={tabs} />
          <span className="text-xs text-ink/45">{filtered.length} {dict.nav.kgSale}</span>
        </div>

        {filtered.length > 0 ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {filtered.map((item, index) => (
              <Reveal key={item.id} delay={(index % 2) * 100}>
                <KgCard
                  item={item}
                  locale={locale}
                  whatsappNumber={settings.whatsappNumber}
                  collectionName={collectionName(item.collectionId)}
                  priority={index < 2}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-8"
            title={dict.kg.empty}
            text={dict.kg.emptyText}
            action={<WhatsAppButton href={generalHref}>{dict.common.enquire}</WhatsAppButton>}
          />
        )}
      </section>
    </div>
  );
}

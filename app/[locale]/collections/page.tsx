import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BirdCard } from "@/components/catalogue/BirdCard";
import { FilterTabs } from "@/components/catalogue/FilterTabs";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { collectionBirds, filterBirds } from "@/lib/catalogue/queries";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

const CATEGORIES = ["male", "female", "breeder"] as const;

export default async function CollectionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; collection?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { category: rawCategory, collection: rawCollection } = await searchParams;
  const { collections, birds, settings } = await getPublicCatalogue();

  const activeCategory =
    rawCategory && (CATEGORIES as readonly string[]).includes(rawCategory) ? rawCategory : "all";
  const activeCollection = collections.some((item) => item.id === rawCollection)
    ? (rawCollection as string)
    : "all";
  const scopedBirds =
    activeCollection === "all" ? birds : birds.filter((bird) => bird.collectionId === activeCollection);

  const categories = [
    { id: "male", label: dict.collections.male, desc: dict.collections.maleDesc },
    { id: "female", label: dict.collections.female, desc: dict.collections.femaleDesc },
    { id: "breeder", label: dict.collections.breeder, desc: dict.collections.breederDesc },
  ];
  // Collections list fighters and breeder pairs only; female birds live in the separate Female Birds view.
  const collectionCategories = [
    { id: "male", label: dict.home.fighters, desc: dict.collections.maleDesc },
    { id: "breeder", label: dict.home.breeders, desc: dict.collections.breederDesc },
  ];
  const activeMeta = categories.find((item) => item.id === activeCategory);

  const sortedBirds = [...birds].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt),
  );
  const filteredBirds = filterBirds(sortedBirds, {
    collectionId: activeCollection === "all" ? undefined : activeCollection,
    category: activeCategory,
  });

  const collectionName = (id: string) => {
    const collection = collections.find((item) => item.id === id);
    return collection ? localized(collection.name, locale) : "";
  };
  const activeCollectionName = activeCollection === "all" ? "" : collectionName(activeCollection);
  const showOverview = activeCategory === "all" && activeCollection === "all";

  const base = localePath(locale, "/collections");
  const categoryHref = (categoryId: string | null) => {
    const params = new URLSearchParams();
    if (categoryId) params.set("category", categoryId);
    if (activeCollection !== "all") params.set("collection", activeCollection);
    const qs = params.toString();
    return base + (qs ? "?" + qs : "");
  };
  const regionHref = (collectionId: string | null) => {
    const params = new URLSearchParams();
    if (activeCategory !== "all") params.set("category", activeCategory);
    if (collectionId) params.set("collection", collectionId);
    const qs = params.toString();
    return base + (qs ? "?" + qs : "");
  };
  const tabs = [
    { href: categoryHref(null), label: dict.collections.allBirds, count: scopedBirds.length, active: activeCategory === "all" },
    ...categories.map((category) => ({
      href: categoryHref(category.id),
      label: category.label,
      count: scopedBirds.filter((bird) => bird.category === category.id).length,
      active: activeCategory === category.id,
    })),
  ];
  const regionTabs = [
    {
      href: regionHref(null),
      label: dict.collections.allRegions,
      count: activeCategory === "all" ? birds.length : birds.filter((bird) => bird.category === activeCategory).length,
      active: activeCollection === "all",
    },
    ...collections.map((collection) => ({
      href: regionHref(collection.id),
      label: localized(collection.name, locale),
      count: birds.filter(
        (bird) =>
          (activeCategory === "all" || bird.category === activeCategory) &&
          bird.collectionId === collection.id,
      ).length,
      active: activeCollection === collection.id,
    })),
  ];

  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);

  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/8">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
          <Breadcrumbs items={[{ label: dict.common.home, href: localePath(locale) }, { label: dict.nav.collections }]} />
          <div className="mt-8 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-green">
              <span className="h-px w-7 bg-green/50" />
              {dict.collections.eyebrow}
            </div>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {dict.collections.title}
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-ink/60 sm:text-lg">{dict.collections.subtitle}</p>
          </div>
          <div className="mt-8">
            <FilterTabs tabs={tabs} />
          </div>
        </div>
      </section>

      {showOverview ? (
        <>
          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid gap-8">
              {collections.map((collection, index) => {
                const visibleBirds = collectionBirds(birds, collection.id);
                return (
                  <Reveal key={collection.id} delay={index * 100}>
                    <article className="group grid overflow-hidden rounded-[2.25rem] border border-ink/10 bg-cream shadow-soft transition-all duration-500 hover:border-gold/40 hover:shadow-lift lg:grid-cols-[1.05fr_0.95fr]">
                      <div className="relative min-h-[260px] overflow-hidden bg-green/5 lg:min-h-[420px]">
                        <Image
                          src={collection.image}
                          alt={localized(collection.name, locale)}
                          fill
                          unoptimized
                          sizes="(max-width: 1024px) 100vw, 55vw"
                          className="img-zoom object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
                        <div className="absolute left-5 top-5">
                          <Badge variant="cream">
                            <MapPin className="size-3" /> {localized(collection.region, locale)}
                          </Badge>
                        </div>
                        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                          <span className="rounded-full bg-cream/95 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-green backdrop-blur">
                            {visibleBirds.length} {dict.collections.birdsCount}
                          </span>
                          <span className="font-display text-5xl font-semibold text-cream/80">0{index + 1}</span>
                        </div>
                      </div>

                      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-10">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{dict.collections.region}</span>
                        <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
                          {localized(collection.name, locale)}
                        </h2>
                        <p className="mt-4 text-sm leading-relaxed text-ink/60 sm:text-base">{localized(collection.description, locale)}</p>

                        <div className="mt-7 grid gap-2.5">
                          {collectionCategories.map((category) => {
                            const count = visibleBirds.filter((bird) => bird.category === category.id).length;
                            return (
                              <Link
                                key={category.id}
                                href={localePath(locale, "/collections/" + collection.id) + "?category=" + category.id}
                                className="group/row flex items-center justify-between gap-4 rounded-2xl border border-ink/8 bg-cream px-4 py-3 transition-all duration-300 hover:border-green/30 hover:bg-green/5"
                              >
                                <span className="min-w-0">
                                  <span className="block text-sm font-semibold text-ink">{category.label}</span>
                                  <span className="mt-0.5 block text-xs leading-relaxed text-ink/50">{category.desc}</span>
                                </span>
                                <span className="flex shrink-0 items-center gap-2">
                                  <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[11px] font-bold text-ink/50">{count}</span>
                                  <ArrowUpRight className="size-4 text-ink/35 transition-all duration-300 group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 group-hover/row:text-green" />
                                </span>
                              </Link>
                            );
                          })}
                        </div>

                        <Button asChild className="mt-7 w-fit">
                          <Link href={localePath(locale, "/collections/" + collection.id)}>
                            {dict.collections.exploreCollection}
                            <ArrowRight className="size-4" />
                          </Link>
                        </Button>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
            <SectionHeading
              eyebrow={dict.collections.allBirds}
              title={dict.collections.allBirds}
              subtitle={dict.collections.allBirdsSubtitle}
            />
            {filteredBirds.length > 0 ? (
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredBirds.map((bird, index) => (
                  <Reveal key={bird.id} delay={(index % 4) * 70}>
                    <BirdCard
                      bird={bird}
                      locale={locale}
                      whatsappNumber={settings.whatsappNumber}
                      collectionName={collectionName(bird.collectionId)}
                      priority={index < 4}
                    />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                className="mt-10"
                title={dict.collections.empty}
                text={dict.collections.emptyText}
                action={<WhatsAppButton href={generalHref}>{dict.common.enquire}</WhatsAppButton>}
              />
            )}
          </section>
        </>
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {activeCategory === "all"
                  ? activeCollectionName
                  : (activeMeta?.label || "") + (activeCollectionName ? " · " + activeCollectionName : "")}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/60 sm:text-base">
                {activeCategory === "all"
                  ? localized(collections.find((item) => item.id === activeCollection)?.description, locale)
                  : activeMeta?.desc}
              </p>
            </div>
            <span className="text-xs text-ink/45">
              {filteredBirds.length} {dict.collections.birdsCount}
            </span>
          </div>

          <div className="mt-6">
            <FilterTabs tabs={regionTabs} />
          </div>

          {filteredBirds.length > 0 ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBirds.map((bird, index) => (
                <Reveal key={bird.id} delay={(index % 4) * 70}>
                  <BirdCard
                    bird={bird}
                    locale={locale}
                    whatsappNumber={settings.whatsappNumber}
                    collectionName={collectionName(bird.collectionId)}
                    priority={index < 4}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-8"
              title={dict.collections.empty}
              text={dict.collections.emptyText}
              action={<WhatsAppButton href={generalHref}>{dict.common.enquire}</WhatsAppButton>}
            />
          )}

          <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[2rem] border border-ink/10 bg-cream p-6 shadow-soft sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{dict.collections.eyebrow}</p>
              <p className="mt-1.5 font-display text-2xl font-semibold text-ink">{dict.collections.browseCollections}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {collections.map((collection) => (
                <Button key={collection.id} asChild variant="outline">
                  <Link href={localePath(locale, "/collections/" + collection.id)}>
                    <MapPin className="size-4" />
                    {localized(collection.name, locale)}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

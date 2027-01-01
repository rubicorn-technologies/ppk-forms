import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BirdCard } from "@/components/catalogue/BirdCard";
import { FilterTabs } from "@/components/catalogue/FilterTabs";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyState } from "@/components/shared/EmptyState";
import { Reveal } from "@/components/shared/Reveal";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function CollectionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; collection: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale: raw, collection: collectionId } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { category: rawCategory } = await searchParams;
  const { collections, birds, settings } = await getPublicCatalogue();
  const collection = collections.find((item) => item.id === collectionId);
  if (!collection) notFound();

  const allowed = ["male", "female", "breeder"];
  const activeCategory = rawCategory && allowed.includes(rawCategory) ? rawCategory : "all";
  const collectionBirds = birds
    .filter((bird) => bird.collectionId === collection.id)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt));
  const filtered = activeCategory === "all" ? collectionBirds : collectionBirds.filter((bird) => bird.category === activeCategory);
  const other = collections.find((item) => item.id !== collection.id);
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);

  const tabs = [
    { href: localePath(locale, "/collections/" + collection.id), label: dict.collections.all, count: collectionBirds.length, active: activeCategory === "all" },
    { href: localePath(locale, "/collections/" + collection.id) + "?category=male", label: dict.collections.male, count: collectionBirds.filter((bird) => bird.category === "male").length, active: activeCategory === "male" },
    { href: localePath(locale, "/collections/" + collection.id) + "?category=female", label: dict.collections.female, count: collectionBirds.filter((bird) => bird.category === "female").length, active: activeCategory === "female" },
    { href: localePath(locale, "/collections/" + collection.id) + "?category=breeder", label: dict.collections.breeder, count: collectionBirds.filter((bird) => bird.category === "breeder").length, active: activeCategory === "breeder" },
  ];

  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/8">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
          <Breadcrumbs
            items={[
              { label: dict.common.home, href: localePath(locale) },
              { label: dict.nav.collections, href: localePath(locale, "/collections") },
              { label: localized(collection.name, locale) },
            ]}
          />

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <Badge variant="gold" className="gap-1.5">
                <MapPin className="size-3" /> {localized(collection.region, locale)}
              </Badge>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                {localized(collection.name, locale)}
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-ink/60 sm:text-lg">
                {localized(collection.description, locale)}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-ink/10 bg-cream px-4 py-2 text-xs font-semibold text-ink/65">
                  {collectionBirds.length} {dict.collections.birdsCount}
                </span>
                <span className="rounded-full border border-ink/10 bg-cream px-4 py-2 text-xs font-semibold text-ink/65">
                  {dict.collections.male} · {dict.collections.female} · {dict.collections.breeder}
                </span>
              </div>
            </div>

            <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] border border-ink/10 bg-green/5 shadow-lift">
              <Image
                src={collection.image}
                alt={localized(collection.name, locale)}
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-ink/5" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs tabs={tabs} />
          <span className="text-xs text-ink/45">
            {filtered.length} {dict.collections.birdsCount}
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((bird, index) => (
              <Reveal key={bird.id} delay={(index % 4) * 70}>
                <BirdCard
                  bird={bird}
                  locale={locale}
                  whatsappNumber={settings.whatsappNumber}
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
            <p className="mt-1.5 font-display text-2xl font-semibold text-ink">
              {other ? localized(other.name, locale) : dict.nav.collections}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href={localePath(locale, "/collections")}>
                <ArrowLeft className="size-4" />
                {dict.common.viewAll}
              </Link>
            </Button>
            {other && (
              <Button asChild>
                <Link href={localePath(locale, "/collections/" + other.id)}>
                  {localized(other.name, locale)}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

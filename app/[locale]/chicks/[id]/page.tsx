import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Package, Syringe, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChickCard } from "@/components/catalogue/ChickCard";
import { Gallery } from "@/components/catalogue/Gallery";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ProductImage } from "@/components/shared/ProductImage";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { formatAgeDays, formatDate, formatPrice, genderLabel, localized } from "@/lib/i18n/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function ChickDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { chicks, birds, collections, settings } = await getPublicCatalogue();
  const chick = chicks.find((item) => item.id === id);
  if (!chick) notFound();

  const collection = collections.find((item) => item.id === chick.collectionId);
  const collectionName = collection ? localized(collection.name, locale) : "";
  const collectionLabel = (collectionId: string) => {
    const match = collections.find((item) => item.id === collectionId);
    return match ? localized(match.name, locale) : "";
  };
  const mother = birds.find((bird) => bird.id === chick.motherBirdId);
  const father = birds.find((bird) => bird.id === chick.fatherBirdId);
  const name = localized(chick.name, locale);
  const secondary = locale === "te" ? "" : chick.name.te;
  const message = buildProductEnquiryMessage({ name, id: chick.id, locale, template: dict.whatsapp.product });
  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, message);
  const related = chicks
    .filter((item) => item.id !== chick.id && item.collectionId === chick.collectionId)
    .slice(0, 3);
  const fallbackRelated = related.length > 0 ? related : chicks.filter((item) => item.id !== chick.id).slice(0, 3);

  const specs = [
    { icon: CalendarDays, label: dict.chicks.ageDays, value: formatAgeDays(chick.ageDays, locale) },
    { icon: Tag, label: dict.common.gender, value: genderLabel(chick.gender, dict) },
    { icon: Package, label: dict.chicks.quantityLeft, value: String(chick.quantity) },
    { icon: MapPin, label: dict.common.collection, value: collectionName || "—" },
  ];

  return (
    <div className="bg-paper">
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
        <Breadcrumbs
          items={[
            { label: dict.common.home, href: localePath(locale) },
            { label: dict.nav.chicks, href: localePath(locale, "/chicks") },
            { label: name },
          ]}
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <div className="animate-fade-up">
            <Gallery images={chick.images} alt={name} labels={{ noImage: dict.common.noImage, view: dict.common.viewDetails }} />
          </div>

          <div className="animate-fade-up" style={{ animationDelay: "100ms" }}>
            <div className="flex flex-wrap items-center gap-2">
              {chick.featured && <Badge variant="gold">{dict.common.featured}</Badge>}
              <Badge variant="default">{formatAgeDays(chick.ageDays, locale)}</Badge>
              {collectionName && <Badge variant="outline">{collectionName}</Badge>}
              <AvailabilityBadge availability={chick.availability} dict={dict} />
            </div>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">{name}</h1>
            {secondary && <p className="mt-2 text-sm text-ink/45">{secondary}</p>}

            <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
              <span className="font-display text-4xl font-semibold leading-none text-green">{formatPrice(chick.price)}</span>
              <span className="pb-1 text-xs text-ink/45">{dict.common.perChick} · {chick.id}</span>
            </div>

            {localized(chick.description, locale) && (
              <p className="mt-6 text-pretty text-[15px] leading-relaxed text-ink/65">{localized(chick.description, locale)}</p>
            )}

            <div className="mt-7 grid grid-cols-2 gap-3">
              {specs.map((spec) => (
                <div key={spec.label} className="rounded-2xl border border-ink/8 bg-cream px-4 py-3.5">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">
                    <spec.icon className="size-3.5 text-gold" />
                    {spec.label}
                  </span>
                  <span className="mt-1.5 block text-sm font-semibold leading-snug text-ink">{spec.value}</span>
                </div>
              ))}
            </div>

            {localized(chick.vaccination, locale) && (
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-gold/25 bg-gold/10 px-4 py-3.5">
                <Syringe className="mt-0.5 size-4 shrink-0 text-gold" />
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-ink/45">{dict.chicks.vaccination}</span>
                  <span className="mt-0.5 block text-sm font-semibold text-ink">{localized(chick.vaccination, locale)}</span>
                </div>
              </div>
            )}

            <div className="mt-7 rounded-[1.75rem] border border-green/15 bg-green/5 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <WhatsAppButton href={whatsappHref} size="lg" className="flex-1">
                  {dict.common.enquire}
                </WhatsAppButton>
                <Button asChild variant="outline" size="lg" className="border-ink/15">
                  <Link href={localePath(locale, "/chicks")}>
                    <ArrowLeft className="size-4" />
                    {dict.nav.chicks}
                  </Link>
                </Button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink/50">{dict.bird.enquiryNote}</p>
              <p className="mt-1 text-[11px] text-ink/40">{dict.bird.stockNote}: {formatDate(chick.stockUpdatedAt, locale)}</p>
            </div>
          </div>
        </div>

        {(mother || father) && (
          <div className="mt-12 rounded-[2rem] border border-ink/10 bg-cream p-5 shadow-soft sm:p-7">
            <div className="mb-5">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{dict.eggs.parentTitle}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/55">{dict.chicks.parents}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { bird: mother, label: dict.eggs.mother },
                { bird: father, label: dict.eggs.father },
              ].map(({ bird, label }) => (
                <div key={label} className="rounded-3xl border border-ink/8 bg-cream p-3">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-green/5">
                    <ProductImage src={bird?.images[0]} alt={bird ? localized(bird.name, locale) : label} sizes="(max-width: 640px) 100vw, 320px" />
                  </div>
                  <span className="mt-3 block text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{label}</span>
                  {bird ? (
                    <Link href={localePath(locale, "/birds/" + bird.id)} className="mt-1 block font-display text-lg font-semibold text-ink transition-colors hover:text-green">
                      {localized(bird.name, locale)} <span className="text-xs font-normal text-ink/40">· {bird.id}</span>
                    </Link>
                  ) : (
                    <span className="mt-1 block font-display text-lg font-semibold text-ink/40">—</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {fallbackRelated.length > 0 && (
        <section className="border-t border-ink/8 bg-cream py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={dict.chicks.eyebrow}
              title={dict.chicks.related}
              action={
                <Button asChild variant="outline">
                  <Link href={localePath(locale, "/chicks")}>
                    {dict.common.viewAll}
                    <span aria-hidden="true">→</span>
                  </Link>
                </Button>
              }
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {fallbackRelated.map((item, index) => (
                <Reveal key={item.id} delay={index * 80}>
                  <ChickCard
                    chick={item}
                    locale={locale}
                    whatsappNumber={settings.whatsappNumber}
                    collectionName={collectionLabel(item.collectionId)}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

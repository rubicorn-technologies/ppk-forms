import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Egg as EggIcon, Package, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EggCard } from "@/components/catalogue/EggCard";
import { Gallery } from "@/components/catalogue/Gallery";
import { ParentCombination } from "@/components/catalogue/ParentCombination";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { eggTypeLabel, formatDate, formatPrice, localized, priceUnitLabel } from "@/lib/i18n/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function EggDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { eggs, birds, settings } = await getPublicCatalogue();
  const egg = eggs.find((item) => item.id === id);
  if (!egg) notFound();

  const mother = birds.find((bird) => bird.id === egg.motherBirdId);
  const father = birds.find((bird) => bird.id === egg.fatherBirdId);
  const name = localized(egg.name, locale);
  const secondary = locale === "te" ? "" : egg.name.te;
  const message = buildProductEnquiryMessage({ name, id: egg.id, locale, template: dict.whatsapp.product });
  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, message);
  const related = eggs.filter((item) => item.id !== egg.id).slice(0, 3);

  const specs = [
    { icon: EggIcon, label: dict.eggs.type, value: eggTypeLabel(egg.eggType, dict) },
    { icon: Tag, label: dict.eggs.priceUnit, value: priceUnitLabel(egg.priceUnit, dict) },
    { icon: Package, label: dict.common.quantity, value: egg.quantity !== undefined ? String(egg.quantity) : "—" },
    { icon: CalendarDays, label: dict.common.updated, value: formatDate(egg.stockUpdatedAt, locale) },
  ];

  return (
    <div className="bg-paper">
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
        <Breadcrumbs
          items={[
            { label: dict.common.home, href: localePath(locale) },
            { label: dict.nav.eggs, href: localePath(locale, "/eggs") },
            { label: name },
          ]}
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <div className="animate-fade-up">
            <Gallery images={egg.images} alt={name} labels={{ noImage: dict.common.noImage, view: dict.common.viewDetails }} />
          </div>

          <div className="animate-fade-up" style={{ animationDelay: "100ms" }}>
            <div className="flex flex-wrap items-center gap-2">
              {egg.featured && <Badge variant="gold">{dict.common.featured}</Badge>}
              <Badge variant={egg.eggType === "fertile" ? "default" : "outline"}>{eggTypeLabel(egg.eggType, dict)}</Badge>
              <AvailabilityBadge availability={egg.availability} dict={dict} />
            </div>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">{name}</h1>
            {secondary && <p className="mt-2 text-sm text-ink/45">{secondary}</p>}

            <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
              <span className="font-display text-4xl font-semibold leading-none text-green">{formatPrice(egg.price)}</span>
              <span className="pb-1 text-xs text-ink/45">{priceUnitLabel(egg.priceUnit, dict)} · {egg.id}</span>
            </div>

            {localized(egg.description, locale) && (
              <p className="mt-6 text-pretty text-[15px] leading-relaxed text-ink/65">{localized(egg.description, locale)}</p>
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

            <div className="mt-7 rounded-[1.75rem] border border-green/15 bg-green/5 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <WhatsAppButton href={whatsappHref} size="lg" className="flex-1">
                  {dict.common.enquire}
                </WhatsAppButton>
                <Button asChild variant="outline" size="lg" className="border-ink/15">
                  <Link href={localePath(locale, "/eggs")}>
                    <ArrowLeft className="size-4" />
                    {dict.nav.eggs}
                  </Link>
                </Button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink/50">{dict.bird.enquiryNote}</p>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <ParentCombination egg={egg} mother={mother} father={father} locale={locale} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-ink/8 bg-cream py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={dict.eggs.eyebrow}
              title={dict.eggs.related}
              action={
                <Button asChild variant="outline">
                  <Link href={localePath(locale, "/eggs")}>
                    {dict.common.viewAll}
                    <span aria-hidden="true">→</span>
                  </Link>
                </Button>
              }
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 80}>
                  <EggCard
                    egg={item}
                    locale={locale}
                    whatsappNumber={settings.whatsappNumber}
                    mother={birds.find((bird) => bird.id === item.motherBirdId)}
                    father={birds.find((bird) => bird.id === item.fatherBirdId)}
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

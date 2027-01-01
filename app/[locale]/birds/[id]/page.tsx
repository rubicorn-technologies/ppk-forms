import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Scale, ShieldCheck, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BirdCard } from "@/components/catalogue/BirdCard";
import { Gallery } from "@/components/catalogue/Gallery";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ProductImage } from "@/components/shared/ProductImage";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import {
  categoryLabel,
  formatAge,
  formatDate,
  formatPrice,
  formatWeight,
  genderLabel,
  localized,
} from "@/lib/i18n/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function BirdDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { birds, collections, settings } = await getPublicCatalogue();
  const bird = birds.find((item) => item.id === id);
  if (!bird) notFound();

  const collection = collections.find((item) => item.id === bird.collectionId);
  const collectionName = collection ? localized(collection.name, locale) : "";
  const name = localized(bird.name, locale);
  const secondary = locale === "te" ? "" : bird.name.te;
  const message = buildProductEnquiryMessage({ name, id: bird.id, locale, template: dict.whatsapp.product });
  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, message);
  const related = birds
    .filter((item) => item.collectionId === bird.collectionId && item.id !== bird.id)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 4);
  const malePartner = bird.maleBirdId ? birds.find((item) => item.id === bird.maleBirdId) : undefined;
  const femalePartner = bird.femaleBirdId ? birds.find((item) => item.id === bird.femaleBirdId) : undefined;

  const specs = [
    { icon: CalendarDays, label: dict.common.age, value: formatAge(bird.age, dict) },
    { icon: Scale, label: dict.common.weight, value: formatWeight(bird.weightKg, locale) },
    { icon: Tag, label: dict.common.gender, value: genderLabel(bird.gender, dict) },
    { icon: MapPin, label: dict.common.collection, value: collectionName || "—" },
    { icon: ShieldCheck, label: dict.common.category, value: categoryLabel(bird.category, dict) },
    { icon: Tag, label: dict.common.id, value: bird.id },
  ];

  return (
    <div className="bg-paper">
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
        <Breadcrumbs
          items={[
            { label: dict.common.home, href: localePath(locale) },
            { label: dict.nav.collections, href: localePath(locale, "/collections") },
            ...(collection ? [{ label: collectionName, href: localePath(locale, "/collections/" + collection.id) }] : []),
            { label: name },
          ]}
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <div className="animate-fade-up">
            <Gallery images={bird.images} alt={name} labels={{ noImage: dict.common.noImage, view: dict.common.viewDetails }} />
          </div>

          <div className="animate-fade-up" style={{ animationDelay: "100ms" }}>
            <div className="flex flex-wrap items-center gap-2">
              {bird.featured && <Badge variant="gold">{dict.common.featured}</Badge>}
              <Badge variant="default">{categoryLabel(bird.category, dict)}</Badge>
              {collectionName && <Badge variant="outline">{collectionName}</Badge>}
              <AvailabilityBadge availability={bird.availability} dict={dict} />
            </div>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              {name}
            </h1>
            {secondary && <p className="mt-2 text-sm text-ink/45">{secondary}</p>}

            <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
              <span className="font-display text-4xl font-semibold leading-none text-green">{formatPrice(bird.price)}</span>
              <span className="pb-1 text-xs text-ink/45">{dict.common.price} · {bird.id}</span>
            </div>

            {localized(bird.description, locale) && (
              <p className="mt-6 text-pretty text-[15px] leading-relaxed text-ink/65">
                {localized(bird.description, locale)}
              </p>
            )}

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {specs.map((spec) => (
                <div key={spec.label} className="rounded-2xl border border-ink/8 bg-cream px-4 py-3.5 shadow-[0_1px_0_rgba(27,26,20,0.03)]">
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
                  <Link href={localePath(locale, "/contact")}>{dict.nav.contact}</Link>
                </Button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink/50">{dict.bird.enquiryNote}</p>
              <p className="mt-1 text-[11px] text-ink/40">
                {dict.bird.stockNote}: {formatDate(bird.stockUpdatedAt, locale)}
              </p>
            </div>

            {bird.category === "breeder" && (malePartner || femalePartner) && (
              <div className="mt-7 rounded-[1.75rem] border border-ink/10 bg-cream p-5 shadow-soft">
                <h2 className="font-display text-xl font-semibold text-ink">{dict.bird.pairTitle}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink/50">{dict.bird.pairText}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    { bird: malePartner, label: dict.bird.malePartner },
                    { bird: femalePartner, label: dict.bird.femalePartner },
                  ].map(({ bird: partner, label }) => (
                    <div key={label} className="rounded-2xl border border-ink/8 bg-cream p-3">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-green/5">
                        <ProductImage src={partner?.images[0]} alt={partner ? localized(partner.name, locale) : label} sizes="(max-width: 640px) 100vw, 240px" />
                      </div>
                      <span className="mt-2.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gold">{label}</span>
                      {partner ? (
                        <Link href={localePath(locale, "/birds/" + partner.id)} className="mt-0.5 block text-sm font-semibold text-ink transition-colors hover:text-green">
                          {localized(partner.name, locale)} <span className="text-xs font-normal text-ink/40">· {partner.id}</span>
                        </Link>
                      ) : (
                        <span className="mt-0.5 block text-sm text-ink/40">—</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-ink/8 bg-cream py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={collectionName || dict.nav.collections}
              title={dict.bird.related}
              subtitle={dict.bird.relatedSubtitle}
              action={
                <Button asChild variant="outline">
                  <Link href={localePath(locale, "/collections/" + bird.collectionId)}>
                    <ArrowLeft className="size-4" />
                    {dict.common.viewCollection}
                  </Link>
                </Button>
              }
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 70}>
                  <BirdCard bird={item} locale={locale} whatsappNumber={settings.whatsappNumber} collectionName={collectionName} />
                </Reveal>
              ))}
            </div>
            <div className="mt-10">
              <Button asChild variant="ghost">
                <Link href={localePath(locale, "/collections")}>
                  <ArrowRight className="size-4" />
                  {dict.common.viewAll}
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

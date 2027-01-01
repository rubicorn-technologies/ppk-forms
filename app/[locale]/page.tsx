import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Egg,
  Feather,
  HeartHandshake,
  MapPin,
  Mars,
  MessageCircle,
  Scale,
  ShieldCheck,
  Sprout,
  Venus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BirdCard } from "@/components/catalogue/BirdCard";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { WhatsAppIcon, KolamMark } from "@/components/shared/icons";
import { EmptyState } from "@/components/shared/EmptyState";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { lowestPrice, sortByNewest } from "@/lib/catalogue/queries";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { formatPrice, localized } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const data = await getPublicCatalogue();
  const { settings, collections, birds, eggs, chicks, kg } = data;

  const featuredBirds = [
    ...birds.filter((bird) => bird.featured),
    ...birds.filter((bird) => !bird.featured),
  ].slice(0, 4);
  const recentBirds = sortByNewest(birds).slice(0, 4);
  const collectionName = (id: string) => {
    const collection = collections.find((item) => item.id === id);
    return collection ? localized(collection.name, locale) : "";
  };
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);
  const eggFrom = lowestPrice(eggs);
  const chickFrom = lowestPrice(chicks);
  const kgFrom = lowestPrice(kg);

  const femaleBirds = birds.filter((bird) => bird.category === "female");
  const collectionsBase = localePath(locale, "/collections");

  // Hero types board: Collections (Bhimavaram, Salem → Fighters + Breeders), Eggs, Chicks, Female Birds, KG Sale last.
  const heroTypes = [
    {
      href: localePath(locale, "/eggs"),
      icon: Egg,
      label: dict.nav.eggs,
      count: eggs.length,
      price: eggFrom,
      accent: "bg-gold/25 text-ink ring-gold/40",
    },
    {
      href: localePath(locale, "/chicks"),
      icon: Feather,
      label: dict.nav.chicks,
      count: chicks.length,
      price: chickFrom,
      accent: "bg-orange/12 text-orange ring-orange/25",
    },
    {
      href: collectionsBase + "?category=female",
      icon: Venus,
      label: dict.collections.female,
      count: femaleBirds.length,
      price: lowestPrice(femaleBirds),
      accent: "bg-teal/12 text-teal ring-teal/25",
    },
    {
      href: localePath(locale, "/kg-sale"),
      icon: Scale,
      label: dict.nav.kgSale,
      count: kg.length,
      price: kgFrom,
      accent: "bg-red/10 text-red ring-red/25",
    },
  ];

  const modules = [
    {
      href: localePath(locale, "/eggs"),
      icon: Egg,
      title: dict.nav.eggs,
      subtitle: dict.eggs.subtitle,
      price: eggFrom,
      unit: dict.common.perEgg,
      count: eggs.length,
      accent: "bg-gold/25 text-ink",
    },
    {
      href: localePath(locale, "/chicks"),
      icon: Feather,
      title: dict.nav.chicks,
      subtitle: dict.chicks.subtitle,
      price: chickFrom,
      unit: dict.common.perChick,
      count: chicks.length,
      accent: "bg-orange/12 text-orange",
    },
    {
      href: localePath(locale, "/kg-sale"),
      icon: Scale,
      title: dict.nav.kgSale,
      subtitle: dict.kg.subtitle,
      price: kgFrom,
      unit: dict.common.perKg,
      count: kg.length,
      accent: "bg-red/10 text-red",
    },
  ];

  const why = [
    { icon: ShieldCheck, title: dict.home.why1Title, text: dict.home.why1Text },
    { icon: Scale, title: dict.home.why2Title, text: dict.home.why2Text },
    { icon: Sprout, title: dict.home.why3Title, text: dict.home.why3Text },
    { icon: MessageCircle, title: dict.home.why4Title, text: dict.home.why4Text },
  ];

  const trustPoints = [dict.home.trust1, dict.home.trust2, dict.home.trust3];

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="bg-paper relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-0 size-[26rem] rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 bottom-0 size-80 rounded-full bg-teal/8 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            <div className="order-2 lg:order-1">
              <div className="animate-fade-up inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-green">
                <span className="h-px w-7 bg-green/50" />
                {dict.home.eyebrow}
              </div>

              <h1 className="mt-5 font-display text-[2.5rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-[4rem]">
                <span className="animate-fade-up block" style={{ animationDelay: "80ms" }}>{dict.home.titleLine1}</span>
                <span className="animate-fade-up relative inline-block text-green" style={{ animationDelay: "160ms" }}>
                  <span className="absolute inset-x-[-0.12em] bottom-[0.1em] top-[0.2em] -rotate-1 rounded-xl bg-gold/30" aria-hidden="true" />
                  <span className="relative">{dict.home.titleHighlight}</span>
                  <svg className="absolute -bottom-2 left-0 h-3 w-full text-orange" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M3 8.5C48 2.5 112 2 237 6.5" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" />
                  </svg>
                </span>
                <span className="animate-fade-up block" style={{ animationDelay: "240ms" }}>{dict.home.titleLine2}</span>
              </h1>

              <div className="animate-fade-up mt-6 max-w-xl" style={{ animationDelay: "320ms" }}>
                <div className="flex gap-3.5">
                  <span className="mt-1 w-1 shrink-0 rounded-full bg-gradient-to-b from-green via-teal to-orange" aria-hidden="true" />
                  <div>
                    <p className="text-pretty text-[15px] leading-relaxed text-ink/65 sm:text-lg">{dict.home.subtitleLead}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {dict.home.subtitleItems.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1.5 rounded-full border border-green/15 bg-cream/85 px-2.5 py-1 text-[11px] font-semibold text-green shadow-sm backdrop-blur sm:text-xs"
                        >
                          <span className="size-1 rounded-full bg-orange" aria-hidden="true" />
                          {item}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2.5 font-display text-base font-semibold text-ink sm:text-lg">{dict.home.subtitleTail}</p>
                  </div>
                </div>
              </div>

              <div className="animate-fade-up mt-7 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "400ms" }}>
                <Button asChild size="lg">
                  <Link href={localePath(locale, "/collections")}>
                    {dict.home.ctaCollections}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <WhatsAppButton href={generalHref} size="lg" variant="outline">
                  {dict.home.ctaWhatsapp}
                </WhatsAppButton>
              </div>

              <div className="animate-fade-up mt-7 flex flex-wrap gap-x-5 gap-y-2" style={{ animationDelay: "460ms" }}>
                {trustPoints.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5 text-xs font-medium text-ink/55">
                    <CheckCircle2 className="size-3.5 text-teal" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="order-1 mx-auto w-full max-w-[220px] sm:max-w-[320px] lg:order-2 lg:max-w-[440px]">
              <div className="animate-fade-up relative aspect-square" style={{ animationDelay: "120ms" }}>
                <div className="absolute inset-[8%] rounded-full bg-gold/12" aria-hidden="true" />
                <div className="absolute inset-[3%] rounded-full border border-dashed border-gold/50" aria-hidden="true" />
                <div className="animate-float relative z-10 h-full w-full">
                  <Image
                    src="/logo-transparent.webp"
                    alt="Palle Pandhem Kodi Farm"
                    fill
                    unoptimized
                    priority
                    sizes="(max-width: 1024px) 80vw, 440px"
                    className="object-contain drop-shadow-[0_24px_28px_rgba(27,26,20,0.16)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Types — 2×3 on mobile, 3×2 on laptop */}
          <div className="animate-fade-up mt-10 lg:mt-14" style={{ animationDelay: "420ms" }}>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-green">
              <span className="h-px w-6 bg-green/50" />
              {dict.home.varietiesEyebrow}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-3">
              {collections.map((collection) => {
                const collectionBirds = birds.filter((bird) => bird.collectionId === collection.id);
                const collectionHref = localePath(locale, "/collections/" + collection.id);
                return (
                  <div
                    key={collection.id}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream/90 p-3 shadow-soft backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-green/25 hover:shadow-lift sm:p-4"
                  >
                    <Link href={collectionHref} className="flex items-start justify-between gap-2">
                      <span className="flex min-w-0 items-start gap-2.5">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green/10 text-green ring-1 ring-green/20">
                          <MapPin className="size-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-[15px] font-semibold leading-tight text-ink sm:text-lg">
                            {localized(collection.name, locale)}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-tight text-ink/50">
                            {collectionBirds.length} {dict.collections.birdsCount}
                          </span>
                        </span>
                      </span>
                      <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-ink/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-green" />
                    </Link>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <Link
                        href={collectionHref + "?category=male"}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange/10 px-2 py-2 text-[11px] font-bold text-orange ring-1 ring-orange/20 transition-all duration-300 hover:bg-orange hover:text-cream active:scale-[0.97] sm:text-xs"
                      >
                        <Mars className="size-3.5 shrink-0" />
                        <span className="truncate">{dict.home.fighters}</span>
                      </Link>
                      <Link
                        href={collectionHref + "?category=breeder"}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal/10 px-2 py-2 text-[11px] font-bold text-teal ring-1 ring-teal/20 transition-all duration-300 hover:bg-teal hover:text-cream active:scale-[0.97] sm:text-xs"
                      >
                        <HeartHandshake className="size-3.5 shrink-0" />
                        <span className="truncate">{dict.home.breeders}</span>
                      </Link>
                    </div>
                  </div>
                );
              })}

              {heroTypes.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-cream/90 p-3 shadow-soft backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-green/25 hover:shadow-lift active:scale-[0.98] sm:p-4"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className={"grid size-10 shrink-0 place-items-center rounded-xl ring-1 " + item.accent}>
                      <item.icon className="size-5" />
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-ink/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-green" />
                  </span>
                  <span className="mt-3 block">
                    <span className="block truncate text-[13px] font-semibold leading-tight text-ink sm:text-sm">{item.label}</span>
                    <span className="mt-0.5 block truncate text-[11px] leading-tight text-ink/50">
                      {item.count}
                      {item.price !== null ? " · " + dict.common.from + " " + formatPrice(item.price) : ""}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Marquee ──────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden border-y border-green/20 bg-green py-3.5 text-cream">
        <div className="pointer-events-none absolute inset-0 bg-kolam-light opacity-30" aria-hidden="true" />
        <div className="marquee-track relative gap-8">
          {[...dict.home.marquee, ...dict.home.marquee, ...dict.home.marquee, ...dict.home.marquee].map((item, index) => (
            <span key={item + index} className="inline-flex items-center gap-8 text-[11px] font-bold uppercase tracking-[0.24em] text-cream/85">
              {item}
              <KolamMark className="size-4 text-gold" />
            </span>
          ))}
        </div>
      </div>

      {/* ── Collections ──────────────────────────────────────────────────── */}
      <section className="bg-cream py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.home.collectionsEyebrow}
            title={dict.home.collectionsTitle}
            subtitle={dict.home.collectionsSubtitle}
            action={
              <Button asChild variant="outline">
                <Link href={localePath(locale, "/collections")}>
                  {dict.common.viewAll}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {collections.map((collection, index) => {
              const count = birds.filter((bird) => bird.collectionId === collection.id).length;
              return (
                <Reveal key={collection.id} delay={index * 100}>
                  <Link
                    href={localePath(locale, "/collections/" + collection.id)}
                    className="group card-hover relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-ink/10 bg-cream shadow-soft"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-green/5">
                      <Image
                        src={collection.image}
                        alt={localized(collection.name, locale)}
                        fill
                        unoptimized
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="img-zoom object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent" />
                      <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                        <Badge variant="cream">{localized(collection.region, locale)}</Badge>
                      </div>
                      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{dict.collections.region}</span>
                          <h3 className="mt-1 font-display text-3xl font-semibold leading-tight text-cream sm:text-4xl">
                            {localized(collection.name, locale)}
                          </h3>
                        </div>
                        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream text-green transition-transform duration-300 group-hover:rotate-45">
                          <ArrowUpRight className="size-5" />
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <p className="text-sm leading-relaxed text-ink/60">{localized(collection.description, locale)}</p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {[dict.collections.male, dict.collections.female, dict.collections.breeder].map((label) => (
                          <span key={label} className="rounded-full border border-ink/10 bg-cream px-3 py-1.5 text-[11px] font-semibold text-ink/60">
                            {label}
                          </span>
                        ))}
                      </div>
                      <div className="mt-6 flex items-center justify-between border-t border-dashed border-ink/10 pt-4 text-sm">
                        <span className="font-semibold text-green">{count} {dict.collections.birdsCount}</span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink/70 transition-colors group-hover:text-green">
                          {dict.home.collectionsCta}
                          <ArrowRight className="arrow-slide size-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Modules ──────────────────────────────────────────────────────── */}
      <section className="bg-paper relative overflow-hidden py-20 lg:py-28">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-20" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.home.modulesEyebrow}
            title={dict.home.modulesTitle}
            subtitle={dict.home.modulesSubtitle}
            align="center"
          />

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {modules.map((module, index) => (
              <Reveal key={module.href} delay={index * 100}>
                <Link
                  href={module.href}
                  className="group card-hover relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-ink/10 bg-cream p-6 shadow-soft sm:p-7"
                >
                  <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-ink/[0.06]">0{index + 1}</span>
                  <span className={"grid size-13 place-items-center rounded-2xl " + module.accent}>
                    <module.icon className="size-6" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink">{module.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/60">{module.subtitle}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-dashed border-ink/10 pt-4">
                    <div>
                      {module.price !== null ? (
                        <>
                          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">{dict.common.from}</span>
                          <span className="font-display text-xl font-semibold text-green">{formatPrice(module.price)}</span>
                          <span className="ml-1 text-[11px] text-ink/45">{module.unit}</span>
                        </>
                      ) : (
                        <span className="text-xs text-ink/45">{module.count} {dict.common.quantity}</span>
                      )}
                    </div>
                    <span className="grid size-10 place-items-center rounded-full border border-ink/12 text-ink/60 transition-all duration-300 group-hover:border-green group-hover:bg-green group-hover:text-cream">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured birds ───────────────────────────────────────────────── */}
      <section className="bg-cream py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.home.featuredEyebrow}
            title={dict.home.featuredTitle}
            subtitle={dict.home.featuredSubtitle}
            action={
              <Button asChild variant="outline">
                <Link href={localePath(locale, "/collections")}>
                  {dict.common.viewAll}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />

          {featuredBirds.length > 0 ? (
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredBirds.map((bird, index) => (
                <Reveal key={bird.id} delay={index * 80}>
                  <BirdCard
                    bird={bird}
                    locale={locale}
                    whatsappNumber={settings.whatsappNumber}
                    collectionName={collectionName(bird.collectionId)}
                    priority={index < 2}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState className="mt-12" title={dict.collections.empty} text={dict.collections.emptyText} />
          )}
        </div>
      </section>

      {/* ── Why choose us ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-green py-20 text-cream lg:py-28">
        <div className="pointer-events-none absolute inset-0 bg-kolam-light opacity-35" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 top-10 size-72 rounded-full border border-gold/25" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-8 top-22 size-48 rounded-full border border-orange/25" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.home.whyEyebrow}
            title={dict.home.whyTitle}
            subtitle={dict.home.whySubtitle}
            tone="light"
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((item, index) => (
              <Reveal key={item.title} delay={index * 90}>
                <div className="group h-full rounded-[1.75rem] border border-cream/12 bg-cream/[0.06] p-6 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/50 hover:bg-cream/[0.1]">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-gold/20 text-gold transition-transform duration-500 group-hover:rotate-[-6deg]">
                      <item.icon className="size-5" />
                    </span>
                    <span className="font-display text-3xl font-semibold text-cream/15">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-cream">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-cream/65">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Recently added ───────────────────────────────────────────────── */}
      <section className="bg-cream py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.home.recentEyebrow}
            title={dict.home.recentTitle}
            subtitle={dict.home.recentSubtitle}
            action={
              <Button asChild variant="outline">
                <Link href={localePath(locale, "/collections")}>
                  {dict.common.viewAll}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            }
          />

          {recentBirds.length > 0 ? (
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recentBirds.map((bird, index) => (
                <Reveal key={bird.id} delay={index * 80}>
                  <BirdCard
                    bird={bird}
                    locale={locale}
                    whatsappNumber={settings.whatsappNumber}
                    collectionName={collectionName(bird.collectionId)}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState className="mt-12" title={dict.collections.empty} text={dict.collections.emptyText} />
          )}
        </div>
      </section>

      {/* ── WhatsApp CTA ─────────────────────────────────────────────────── */}
      <section className="bg-paper pb-20 pt-4 lg:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-green px-6 py-12 text-cream shadow-lift sm:px-10 lg:px-14 lg:py-16">
              <div className="pointer-events-none absolute inset-0 bg-kolam-light opacity-35" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-gold/20 blur-2xl" aria-hidden="true" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-orange/15 blur-2xl" aria-hidden="true" />

              <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/15 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                    <WhatsAppIcon className="size-3.5" /> {dict.common.whatsapp}
                  </span>
                  <h2 className="mt-5 max-w-xl font-display text-3xl font-semibold leading-[1.15] tracking-tight text-cream sm:text-4xl lg:text-[2.75rem]">
                    {dict.home.ctaTitle}
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-cream/70 sm:text-base">{dict.home.ctaText}</p>
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <WhatsAppButton href={generalHref} size="lg" variant="gold">
                      {dict.home.ctaButton}
                    </WhatsAppButton>
                    <Button asChild size="lg" variant="outline" className="border-cream/25 text-cream hover:border-gold hover:text-gold">
                      <Link href={localePath(locale, "/contact")}>
                        {dict.nav.contact}
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="relative mx-auto w-full max-w-sm">
                  <div className="animate-float-soft rounded-[1.75rem] border border-cream/15 bg-cream p-4 text-ink shadow-lift">
                    <div className="flex items-center gap-3 border-b border-ink/8 pb-3">
                      <span className="grid size-10 place-items-center overflow-hidden rounded-full bg-cream ring-2 ring-gold/60">
                        <Image src="/logo-mark.webp" alt="" width={40} height={40} unoptimized className="size-10 object-contain" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">{localized(settings.businessName, locale)}</p>
                        <p className="text-[11px] text-ink/45">+{settings.whatsappNumber}</p>
                      </div>
                      <span className="ml-auto size-2 rounded-full bg-teal" />
                    </div>
                    <div className="mt-4 rounded-2xl rounded-tl-md bg-green/8 px-4 py-3 text-sm leading-relaxed text-ink/75">
                      {dict.home.ctaPreview}
                    </div>
                    <div className="mt-4 flex items-center justify-between rounded-2xl bg-cream px-1 py-1">
                      <span className="pl-3 text-[11px] text-ink/40">{dict.common.whatsapp} · {dict.common.enquire}</span>
                      <span className="grid size-9 place-items-center rounded-full bg-orange text-cream">
                        <ArrowUpRight className="size-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, HeartHandshake, Leaf, ListChecks, ShieldCheck, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { settings, collections, birds, eggs, chicks, kg } = await getPublicCatalogue();
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);

  const values = [
    { icon: ShieldCheck, title: dict.about.value1Title, text: dict.about.value1Text },
    { icon: Sprout, title: dict.about.value2Title, text: dict.about.value2Text },
    { icon: HeartHandshake, title: dict.about.value3Title, text: dict.about.value3Text },
  ];
  const process = [
    { icon: ListChecks, title: dict.about.process1Title, text: dict.about.process1Text },
    { icon: Leaf, title: dict.about.process2Title, text: dict.about.process2Text },
    { icon: CheckCircle2, title: dict.about.process3Title, text: dict.about.process3Text },
  ];
  const stats = [
    { id: "birds", value: birds.length, label: dict.collections.birdsCount },
    { id: "products", value: eggs.length + chicks.length + kg.length, label: dict.home.modulesEyebrow },
    { id: "collections", value: collections.length, label: dict.footer.collections },
  ];

  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/8">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 lg:px-8 lg:pb-20 lg:pt-10">
          <Breadcrumbs items={[{ label: dict.common.home, href: localePath(locale) }, { label: dict.nav.about }]} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-green">
                <span className="h-px w-7 bg-green/50" />
                {dict.about.eyebrow}
              </div>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                {dict.about.title}
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-ink/60 sm:text-lg">{dict.about.subtitle}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <WhatsAppButton href={generalHref} size="lg">{dict.about.ctaButton}</WhatsAppButton>
                <Button asChild variant="outline" size="lg">
                  <Link href={localePath(locale, "/collections")}>
                    {dict.nav.collections}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-ink/10 bg-green/5 shadow-lift">
              <Image
                src="/images/hero-rooster.svg"
                alt={dict.about.title}
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6"
              />
              <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-ink/5" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <Reveal>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-green">
              <span className="h-px w-7 bg-green/50" />
              {dict.about.storyTitle}
            </div>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
              {localized(settings.businessName, locale)}
            </h2>
            <p className="mt-5 text-pretty text-[15px] leading-relaxed text-ink/65">{dict.about.story1}</p>
            <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink/65">{dict.about.story2}</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {stats.map((stat) => (
                <div key={stat.id} className="rounded-2xl border border-ink/8 bg-cream px-4 py-4 text-center shadow-soft">
                  <span className="block font-display text-3xl font-semibold text-green">{stat.value}</span>
                  <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-ink/45">{stat.label}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-[2rem] border border-ink/10 bg-cream p-6 shadow-soft sm:p-8">
              <h3 className="font-display text-2xl font-semibold tracking-tight text-ink">{dict.about.valuesTitle}</h3>
              <div className="mt-6 grid gap-4">
                {values.map((value) => (
                  <div key={value.title} className="flex items-start gap-4 rounded-2xl border border-ink/8 bg-cream p-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-green/10 text-green">
                      <value.icon className="size-5" />
                    </span>
                    <div>
                      <h4 className="font-semibold text-ink">{value.title}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-ink/55">{value.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-ink/8 bg-cream py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={dict.about.eyebrow} title={dict.about.processTitle} align="center" />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {process.map((step, index) => (
              <Reveal key={step.title} delay={index * 100}>
                <div className="group relative h-full rounded-[1.75rem] border border-ink/10 bg-cream p-6 shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/50 hover:shadow-lift">
                  <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-ink/[0.06]">0{index + 1}</span>
                  <span className="grid size-12 place-items-center rounded-2xl bg-gold/15 text-gold">
                    <step.icon className="size-5" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-green px-6 py-12 text-cream shadow-lift sm:px-10 lg:px-14 lg:py-16">
            <div className="pointer-events-none absolute inset-0 bg-kolam-light opacity-35" aria-hidden="true" />
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-cream sm:text-4xl">{dict.about.ctaTitle}</h2>
                <p className="mt-3 text-sm leading-relaxed text-cream/70 sm:text-base">{dict.about.ctaText}</p>
              </div>
              <WhatsAppButton href={generalHref} size="lg" variant="gold" className="shrink-0">
                {dict.about.ctaButton}
              </WhatsAppButton>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

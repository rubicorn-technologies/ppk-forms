import { notFound } from "next/navigation";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { ContactForm } from "@/components/catalogue/ContactForm";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { WhatsAppIcon } from "@/components/shared/icons";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { getDictionary, isLocale, localePath } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const { settings } = await getPublicCatalogue();
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);

  const cards = [
    {
      icon: WhatsAppIcon,
      title: dict.contact.whatsappTitle,
      text: dict.contact.whatsappText,
      value: settings.phone,
      href: generalHref,
      external: true,
    },
    {
      icon: Phone,
      title: dict.contact.phoneTitle,
      text: "",
      value: settings.phone,
      href: "tel:" + settings.phone.replace(/\s+/g, ""),
      external: false,
    },
    {
      icon: Mail,
      title: dict.contact.emailTitle,
      text: "",
      value: settings.email,
      href: "mailto:" + settings.email,
      external: false,
    },
  ];

  return (
    <div className="bg-paper">
      <section className="relative overflow-hidden border-b border-ink/8">
        <div className="pointer-events-none absolute inset-0 bg-kolam opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
          <Breadcrumbs items={[{ label: dict.common.home, href: localePath(locale) }, { label: dict.nav.contact }]} />
          <div className="mt-8 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-green">
              <span className="h-px w-7 bg-green/50" />
              {dict.contact.eyebrow}
            </div>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">{dict.contact.title}</h1>
            <p className="mt-4 text-pretty text-base leading-relaxed text-ink/60">{dict.contact.subtitle}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <div className="space-y-4">
            {cards.map((card) => (
              <a
                key={card.title}
                href={card.href}
                target={card.external ? "_blank" : undefined}
                rel={card.external ? "noopener noreferrer" : undefined}
                className="group flex items-start gap-4 rounded-3xl border border-ink/10 bg-cream p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lift"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-green/10 text-green transition-colors duration-300 group-hover:bg-green group-hover:text-cream">
                  <card.icon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{card.title}</span>
                  <span className="mt-1 block break-words font-display text-xl font-semibold text-ink">{card.value}</span>
                  {card.text && <span className="mt-1 block text-sm leading-relaxed text-ink/55">{card.text}</span>}
                </span>
              </a>
            ))}

            <div className="rounded-3xl border border-ink/10 bg-cream p-5 shadow-soft">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold">
                  <MapPin className="size-5" />
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{dict.contact.addressTitle}</span>
                  <span className="mt-1 block text-sm font-medium leading-relaxed text-ink">{localized(settings.address, locale)}</span>
                  {settings.locationUrl && (
                    <a
                      href={settings.locationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-green/8 px-3 py-1.5 text-xs font-semibold text-green transition-colors hover:bg-green hover:text-cream"
                    >
                      <Navigation className="size-3.5" />
                      {dict.common.openMap}
                    </a>
                  )}
                </div>
              </div>
              <div className="mt-4 flex items-start gap-4 border-t border-dashed border-ink/10 pt-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold">
                  <Clock className="size-5" />
                </span>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{dict.contact.hoursTitle}</span>
                  <span className="mt-1 block text-sm font-medium leading-relaxed text-ink">{localized(settings.hours, locale)}</span>
                </div>
              </div>
            </div>
          </div>

          <ContactForm locale={locale} whatsappNumber={settings.whatsappNumber} />
        </div>
      </section>
    </div>
  );
}

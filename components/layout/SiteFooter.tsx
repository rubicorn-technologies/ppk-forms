import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone, Clock } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YoutubeIcon } from "@/components/shared/icons";
import { getDictionary, localePath } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Collection, Locale, Settings } from "@/types";

interface SiteFooterProps {
  locale: Locale;
  settings: Settings;
  collections: Collection[];
}

export function SiteFooter({ locale, settings, collections }: SiteFooterProps) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();
  const generalHref = buildWhatsAppUrl(settings.whatsappNumber, dict.whatsapp.general);
  const socials = [
    { href: settings.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ].filter((item) => item.href);

  const explore = [
    { href: localePath(locale, "/collections"), label: dict.nav.collections },
    { href: localePath(locale, "/eggs"), label: dict.nav.eggs },
    { href: localePath(locale, "/chicks"), label: dict.nav.chicks },
    { href: localePath(locale, "/kg-sale"), label: dict.nav.kgSale },
    { href: localePath(locale, "/about"), label: dict.nav.about },
    { href: localePath(locale, "/contact"), label: dict.nav.contact },
  ];

  return (
    <footer className="relative overflow-hidden bg-green text-cream">
      <div className="pointer-events-none absolute inset-0 bg-kolam-light opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-gold/25" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-10 -top-10 size-52 rounded-full border border-gold/20" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <Link href={"/" + locale} className="group inline-flex items-center gap-3.5" aria-label="Palle Pandhem Kodi">
              <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#FEF8E9] p-1.5 shadow-[0_16px_32px_-18px_rgba(0,0,0,0.65)] ring-2 ring-gold/60 transition-transform duration-500 group-hover:-rotate-3">
                <Image src="/logo.webp" alt="Palle Pandhem Kodi Farm" width={72} height={72} unoptimized className="size-full object-contain" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="latin font-display text-xl font-semibold tracking-tight text-cream">
                  Palle Pandhem Kodi
                </span>
                <span
                  className={
                    locale === "te"
                      ? "mt-1.5 text-[11px] font-bold leading-[1.4] tracking-normal text-cream/60"
                      : "mt-1.5 text-[9px] font-bold uppercase tracking-[0.22em] text-cream/60"
                  }
                >
                  {locale === "te" ? "నాటు కోళ్ల ఫారం" : "Native Poultry · Farm"}
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/70">{dict.footer.blurb}</p>
            <p className="mt-4 font-display text-lg text-gold">{dict.footer.made}</p>
            {socials.length > 0 && (
              <div className="mt-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cream/45">{dict.common.follow}</p>
                <div className="mt-3 flex gap-2">
                  {socials.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid size-10 place-items-center rounded-full border border-cream/15 text-cream/75 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-ink"
                    >
                      <Icon className="size-4" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">{dict.footer.explore}</h3>
            <ul className="mt-5 space-y-3">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-underline text-sm text-cream/75 transition-colors hover:text-cream">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">{dict.footer.collections}</h3>
            <ul className="mt-5 space-y-4">
              {collections.map((collection) => (
                <li key={collection.id}>
                  <Link
                    href={localePath(locale, "/collections/" + collection.id)}
                    className="group block"
                  >
                    <span className="link-underline text-sm font-medium text-cream/85 group-hover:text-cream">
                      {localized(collection.name, locale)}
                    </span>
                    <span className="mt-1 block text-xs text-cream/45">{localized(collection.region, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">{dict.footer.contact}</h3>
            <ul className="mt-5 space-y-4 text-sm text-cream/75">
              <li>
                <a href={generalHref} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 transition-colors hover:text-cream">
                  <WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-gold" />
                  <span>
                    <span className="block font-medium text-cream">{dict.common.whatsapp}</span>
                    <span className="text-xs text-cream/50">{settings.phone}</span>
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
                <a href={"tel:" + settings.phone.replace(/\s+/g, "")} className="link-underline hover:text-cream">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold" />
                <a href={"mailto:" + settings.email} className="link-underline break-all hover:text-cream">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>
                  {settings.locationUrl ? (
                    <a
                      href={settings.locationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline hover:text-cream"
                    >
                      {localized(settings.address, locale)}
                    </a>
                  ) : (
                    localized(settings.address, locale)
                  )}
                  {settings.locationUrl && (
                    <a
                      href={settings.locationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-gold transition-colors hover:text-cream"
                    >
                      {dict.common.openMap}
                      <ArrowUpRight className="size-3" />
                    </a>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>{localized(settings.hours, locale)}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cream/12 pt-6 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {localized(settings.businessName, locale)}. {dict.footer.rights}</p>
          <div className="flex items-center gap-5">
            <Link href="/admin/login" className="transition-colors hover:text-cream">{dict.footer.admin}</Link>
            <span className="hidden sm:inline">·</span>
            <span className="latin">{dict.brand.latin}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

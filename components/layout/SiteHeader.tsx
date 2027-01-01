"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Egg,
  Feather,
  House,
  Info,
  Layers,
  Menu,
  Phone,
  Scale,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getDictionary,
  localeLabels,
  localeShort,
  localePath,
  switchLocalePath,
} from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import type { Collection, Locale } from "@/types";

interface SiteHeaderProps {
  locale: Locale;
  whatsappNumber: string;
  collections: Collection[];
}

interface NavItem {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

function persistLocalePreference(next: Locale): void {
  try {
    window.localStorage.setItem("pnk_locale", next);
    window.document.cookie = "pnk_locale=" + next + "; path=/; max-age=31536000; samesite=lax";
  } catch {
    // Storage can be unavailable in private browsing; the URL still carries the locale.
  }
}

export function SiteHeader({ locale, whatsappNumber, collections }: SiteHeaderProps) {
  const dict = getDictionary(locale);
  const pathname = usePathname() || "/" + locale;
  // The menu is tied to the pathname it was opened on, so navigating (including back/forward) closes it.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const closeMenu = () => setOpenFor(null);
  const toggleMenu = () => setOpenFor((current) => (current === pathname ? null : pathname));
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenFor(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const nav: NavItem[] = [
    { key: "home", href: localePath(locale), label: dict.nav.home, icon: House, exact: true },
    { key: "collections", href: localePath(locale, "/collections"), label: dict.nav.collections, icon: Layers },
    { key: "eggs", href: localePath(locale, "/eggs"), label: dict.nav.eggs, icon: Egg },
    { key: "chicks", href: localePath(locale, "/chicks"), label: dict.nav.chicks, icon: Feather },
    { key: "kgSale", href: localePath(locale, "/kg-sale"), label: dict.nav.kgSale, icon: Scale },
    { key: "about", href: localePath(locale, "/about"), label: dict.nav.about, icon: Info },
    { key: "contact", href: localePath(locale, "/contact"), label: dict.nav.contact, icon: Phone },
  ];

  // Desktop header keeps five icon links in the middle; Home is the logo and About lives in the footer/menu.
  const desktopNav = nav.filter((item) =>
    ["collections", "eggs", "chicks", "kgSale", "contact"].includes(item.key),
  );

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  const generalHref =
    "https://wa.me/" + whatsappNumber.replace(/[^\d]/g, "") + "?text=" + encodeURIComponent(dict.whatsapp.general);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur-xl transition-shadow duration-300",
          scrolled && "shadow-[0_12px_32px_-26px_rgba(27,26,20,0.55)]",
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo locale={locale} />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {desktopNav.map((item) =>
              item.key === "collections" ? (
                <div key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors",
                      isActive(item.href)
                        ? "bg-green/8 text-green"
                        : "text-ink/70 hover:bg-ink/[0.04] hover:text-ink",
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                    <ChevronDown className="size-3.5 transition-transform duration-300 group-hover:rotate-180" />
                  </Link>
                  <div className="invisible absolute left-0 top-full w-72 translate-y-2 pt-2 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="overflow-hidden rounded-2xl border border-ink/10 bg-cream p-2 shadow-lift">
                      {collections.map((collection) => (
                        <Link
                          key={collection.id}
                          href={localePath(locale, "/collections/" + collection.id)}
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-green/5"
                        >
                          <span>
                            <span className="block text-sm font-semibold text-ink">
                              {localized(collection.name, locale)}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-ink/50">
                              {localized(collection.region, locale)}
                            </span>
                          </span>
                          <span className="size-1.5 rounded-full bg-gold" />
                        </Link>
                      ))}
                      <Link
                        href={item.href}
                        className="mt-1 flex items-center justify-between rounded-xl bg-green/5 px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-green transition-colors hover:bg-green/10"
                      >
                        {dict.common.viewAll}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors",
                    isActive(item.href, item.exact)
                      ? "bg-green/8 text-green"
                      : "text-ink/70 hover:bg-ink/[0.04] hover:text-ink",
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                  {isActive(item.href, item.exact) && (
                    <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gold" />
                  )}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden items-center rounded-full border border-ink/10 bg-cream p-0.5 sm:flex" aria-label={dict.common.language}>
              {(["te", "en"] as Locale[]).map((code) => (
                <Link
                  key={code}
                  href={switchLocalePath(pathname, code)}
                  onClick={() => persistLocalePreference(code)}
                  aria-current={locale === code ? "true" : undefined}
                  className={cn(
                    "rounded-full px-2.5 py-1.5 text-[11px] font-bold tracking-wide transition-all duration-300",
                    locale === code ? "bg-green text-cream shadow-sm" : "text-ink/50 hover:text-ink",
                  )}
                >
                  {localeShort[code]}
                </Link>
              ))}
            </div>

            <WhatsAppButton href={generalHref} size="sm" className="hidden xl:inline-flex">
              {dict.common.whatsapp}
            </WhatsAppButton>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-label={open ? dict.common.close : dict.common.menu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={toggleMenu}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={dict.common.menu}
          className="animate-slide-down fixed inset-x-0 bottom-0 top-[72px] z-50 overflow-y-auto overscroll-contain border-t border-ink/10 bg-cream/98 backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto flex min-h-full max-w-2xl flex-col px-5 pb-10 pt-6">
            <nav className="flex flex-col" aria-label="Mobile">
              {nav.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  style={{ animationDelay: index * 35 + "ms" }}
                  className={cn(
                    "animate-fade-up flex items-center justify-between border-b border-ink/8 py-4 font-display text-2xl font-semibold tracking-tight transition-colors",
                    isActive(item.href, item.exact) ? "text-green" : "text-ink hover:text-green",
                  )}
                >
                  <span className="inline-flex items-center gap-3">
                    <item.icon className="size-5 text-gold" />
                    {item.label}
                  </span>
                  <span className="text-lg text-gold" aria-hidden="true">→</span>
                </Link>
              ))}
            </nav>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {collections.map((collection) => (
                <Link
                  key={collection.id}
                  href={localePath(locale, "/collections/" + collection.id)}
                  onClick={closeMenu}
                  className="rounded-2xl border border-ink/10 bg-cream p-4 transition-colors hover:border-gold/50"
                >
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
                    {dict.nav.collections}
                  </span>
                  <span className="mt-1 block font-semibold text-ink">{localized(collection.name, locale)}</span>
                  <span className="mt-1 block text-xs text-ink/50">{localized(collection.region, locale)}</span>
                </Link>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between rounded-2xl border border-ink/10 bg-cream p-2">
              <span className="pl-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">
                {dict.common.language}
              </span>
              <div className="flex gap-1">
                {(["te", "en"] as Locale[]).map((code) => (
                  <Link
                    key={code}
                    href={switchLocalePath(pathname, code)}
                    onClick={() => {
                      persistLocalePreference(code);
                      closeMenu();
                    }}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                      locale === code ? "bg-green text-cream" : "text-ink/60 hover:bg-ink/5",
                    )}
                  >
                    {localeLabels[code]}
                  </Link>
                ))}
              </div>
            </div>

            <WhatsAppButton href={generalHref} size="lg" className="mt-6 w-full">
              {dict.common.enquire}
            </WhatsAppButton>
          </div>
        </div>
      )}
    </>
  );
}

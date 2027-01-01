"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Bird,
  ChevronDown,
  Crown,
  Egg,
  Feather,
  House,
  Info,
  Layers,
  Mail,
  MapPin,
  Menu,
  Phone,
  Scale,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { WhatsAppIcon } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";
import { regionHref, type RegionKind } from "@/components/layout/region-links";
import { cn } from "@/lib/utils";
import {
  getDictionary,
  localeLabels,
  localeShort,
  localePath,
  switchLocalePath,
} from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import type { Collection, Locale, LocalizedText } from "@/types";

interface SiteHeaderProps {
  locale: Locale;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: LocalizedText;
  locationUrl: string;
  collections: Collection[];
}

interface NavItem {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

type MenuKey = "hens" | "roosters" | "eggs" | "chicks";

interface DesktopItem {
  key: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  menu?: MenuKey;
}

interface MenuOption {
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: LucideIcon;
}

function persistLocalePreference(next: Locale): void {
  try {
    window.localStorage.setItem("pnk_locale", next);
    window.document.cookie = "pnk_locale=" + next + "; path=/; max-age=31536000; samesite=lax";
  } catch {
    // Storage can be unavailable in private browsing; the URL still carries the locale.
  }
}

export function SiteHeader({ locale, whatsappNumber, phone, email, address, locationUrl, collections }: SiteHeaderProps) {
  const dict = getDictionary(locale);
  const pathname = usePathname() || "/" + locale;
  // The menu is tied to the pathname it was opened on, so navigating (including back/forward) closes it.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const closeMenu = () => setOpenFor(null);
  const toggleMenu = () => setOpenFor((current) => (current === pathname ? null : pathname));
  const [scrolled, setScrolled] = useState(false);

  // Desktop dropdowns (Hens / Roosters / Eggs / Chicks), tied to the pathname they were opened on.
  const [openMenu, setOpenMenu] = useState<{ key: MenuKey; path: string } | null>(null);
  const activeMenu = openMenu && openMenu.path === pathname ? openMenu.key : null;
  const menuRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!activeMenu) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [activeMenu]);

  const nav: NavItem[] = [
    { key: "home", href: localePath(locale), label: dict.nav.home, icon: House, exact: true },
    { key: "collections", href: localePath(locale, "/collections"), label: dict.nav.collections, icon: Layers },
    { key: "eggs", href: localePath(locale, "/eggs"), label: dict.nav.eggs, icon: Egg },
    { key: "chicks", href: localePath(locale, "/chicks"), label: dict.nav.chicks, icon: Feather },
    { key: "kgSale", href: localePath(locale, "/kg-sale"), label: dict.nav.kgSale, icon: Scale },
    { key: "about", href: localePath(locale, "/about"), label: dict.nav.about, icon: Info },
    { key: "contact", href: localePath(locale, "/contact"), label: dict.nav.contact, icon: Phone },
  ];

  // Desktop header middle: KG Sale | పెట్ట | పుంజు | Eggs | Chicks (పుంజు in the centre).
  const desktopNav: DesktopItem[] = [
    { key: "kgSale", href: localePath(locale, "/kg-sale"), label: dict.nav.kgSale, icon: Scale },
    { key: "hens", menu: "hens", label: dict.nav.hens, icon: Bird },
    { key: "roosters", menu: "roosters", label: dict.nav.roosters, icon: Crown },
    { key: "eggs", menu: "eggs", label: dict.nav.eggs, icon: Egg },
    { key: "chicks", menu: "chicks", label: dict.nav.chicks, icon: Feather },
  ];

  const menuOptions = (key: MenuKey): MenuOption[] => {
    if (key === "eggs") {
      const base = localePath(locale, "/eggs");
      return [
        { id: "fertile", label: dict.eggs.fertile, hint: dict.eggs.fertileHint, href: base + "?type=fertile", icon: Egg },
        { id: "table", label: dict.eggs.table, hint: dict.eggs.tableHint, href: base + "?type=table", icon: Egg },
      ];
    }
    if (key === "chicks") {
      const base = localePath(locale, "/chicks");
      return collections.map((collection) => ({
        id: collection.id,
        label: localized(collection.name, locale),
        hint: localized(collection.region, locale),
        href: base + "?collection=" + collection.id,
        icon: MapPin,
      }));
    }
    return collections.map((collection) => ({
      id: collection.id,
      label: localized(collection.name, locale),
      hint: localized(collection.region, locale),
      href: regionHref(locale, key as RegionKind, collection.id),
      icon: MapPin,
    }));
  };

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  const generalHref =
    "https://wa.me/" + whatsappNumber.replace(/[^\d]/g, "") + "?text=" + encodeURIComponent(dict.whatsapp.general);
  const telHref = "tel:" + phone.replace(/\s+/g, "");

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur-xl transition-shadow duration-300",
          scrolled && "shadow-[0_12px_32px_-26px_rgba(27,26,20,0.55)]",
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-1.5 px-3 sm:gap-4 sm:px-6 lg:px-8">
          <Logo locale={locale} />

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary" ref={menuRef}>
            {desktopNav.map((item) => {
              if (item.menu) {
                const menuKey = item.menu;
                const isOpen = activeMenu === menuKey;
                const options = menuOptions(menuKey);
                return (
                  <div key={item.key} className="relative">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenMenu((current) =>
                          current && current.key === menuKey && current.path === pathname
                            ? null
                            : { key: menuKey, path: pathname },
                        )
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-medium transition-colors xl:px-3",
                        isOpen
                          ? "bg-green/8 text-green"
                          : "text-ink/70 hover:bg-ink/[0.04] hover:text-ink",
                      )}
                    >
                      <item.icon className="size-4" />
                      {item.label}
                      <ChevronDown
                        className={cn("size-3.5 transition-transform duration-300", isOpen && "rotate-180")}
                      />
                    </button>
                    {isOpen && (
                      <div
                        role="menu"
                        aria-label={item.label}
                        className="animate-fade-up absolute left-1/2 top-full z-50 mt-2 w-64 -translate-x-1/2 rounded-2xl border border-ink/10 bg-cream p-2 shadow-lift"
                      >
                        <p className="px-3 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">
                          {menuKey === "eggs" ? dict.common.chooseType : dict.common.chooseRegion}
                        </p>
                        {options.map((option) => (
                          <Link
                            key={option.id}
                            role="menuitem"
                            href={option.href}
                            onClick={() => setOpenMenu(null)}
                            className="group/option flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-green/5"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gold/15 text-gold">
                                <option.icon className="size-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold leading-snug text-ink">
                                  {option.label}
                                </span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-ink/50">
                                  {option.hint}
                                </span>
                              </span>
                            </span>
                            <ArrowUpRight className="size-4 shrink-0 text-ink/30 transition-all duration-300 group-hover/option:translate-x-0.5 group-hover/option:-translate-y-0.5 group-hover/option:text-green" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              const href = item.href || localePath(locale);
              return (
                <Link
                  key={item.key}
                  href={href}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-medium transition-colors xl:px-3",
                    isActive(href)
                      ? "bg-green/8 text-green"
                      : "text-ink/70 hover:bg-ink/[0.04] hover:text-ink",
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                  {isActive(href) && (
                    <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gold" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <div
              className="flex items-center rounded-full border border-ink/10 bg-cream p-0.5"
              aria-label={dict.common.language}
            >
              {(["te", "en"] as Locale[]).map((code) => (
                <Link
                  key={code}
                  href={switchLocalePath(pathname, code)}
                  onClick={() => persistLocalePreference(code)}
                  aria-current={locale === code ? "true" : undefined}
                  className={cn(
                    "rounded-full px-2 py-1 text-[11px] font-bold leading-[1.4] transition-all duration-300 sm:px-2.5 sm:py-1.5",
                    locale === code ? "bg-green text-cream shadow-sm" : "text-ink/50 hover:text-ink",
                  )}
                >
                  {localeShort[code]}
                </Link>
              ))}
            </div>

            <a
              href={telHref}
              aria-label={dict.common.call + " " + phone}
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full border border-ink/10 text-sm font-medium text-ink/70 transition-colors hover:border-green/40 hover:text-green xl:w-auto xl:px-3"
            >
              <Phone className="size-4 shrink-0" />
              <span className="hidden xl:inline">{phone}</span>
            </a>

            <a
              href={generalHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="grid size-9 place-items-center rounded-full border border-ink/10 text-green transition-colors hover:border-green/40 hover:bg-green hover:text-cream xl:hidden"
            >
              <WhatsAppIcon className="size-4" />
            </a>

            <WhatsAppButton href={generalHref} size="sm" className="hidden xl:inline-flex">
              {dict.common.whatsapp}
            </WhatsAppButton>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 lg:hidden"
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

            <div className="mt-6 grid gap-1 rounded-2xl border border-ink/10 bg-cream p-2 text-sm">
              <a
                href={telHref}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-ink/75 transition-colors hover:bg-green/5 hover:text-green"
              >
                <Phone className="size-4 shrink-0 text-gold" />
                {phone}
              </a>
              <a
                href={"mailto:" + email}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-ink/75 transition-colors hover:bg-green/5 hover:text-green"
              >
                <Mail className="size-4 shrink-0 text-gold" />
                <span className="break-all">{email}</span>
              </a>
              <div className="flex items-start gap-3 px-3 py-2.5 text-xs leading-relaxed text-ink/60">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>
                  {locationUrl ? (
                    <a
                      href={locationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeMenu}
                      className="block hover:text-green"
                    >
                      {localized(address, locale)}
                    </a>
                  ) : (
                    localized(address, locale)
                  )}
                  {locationUrl && (
                    <a
                      href={locationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeMenu}
                      className="mt-1 inline-flex items-center gap-1 font-semibold text-green"
                    >
                      {dict.common.openMap}
                      <ArrowUpRight className="size-3" />
                    </a>
                  )}
                </span>
              </div>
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

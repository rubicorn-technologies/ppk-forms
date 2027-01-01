"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Egg, Feather, House, Layers, Phone, Scale, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDictionary, localePath } from "@/lib/i18n/config";
import type { Locale } from "@/types";

interface BottomItem {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const SHORT_LABELS: Record<Locale, Record<string, string>> = {
  te: {
    home: "హోమ్",
    collections: "సేకరణలు",
    eggs: "గుడ్లు",
    chicks: "పిల్లలు",
    kgSale: "కిలో",
    contact: "సంప్రదింపు",
  },
  en: {
    home: "Home",
    collections: "Collections",
    eggs: "Eggs",
    chicks: "Chicks",
    kgSale: "KG Sale",
    contact: "Contact",
  },
};

export function MobileBottomNav({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const pathname = usePathname() || "/" + locale;
  const labels = SHORT_LABELS[locale];

  const items: BottomItem[] = [
    { key: "home", href: localePath(locale), label: labels.home, icon: House, exact: true },
    { key: "collections", href: localePath(locale, "/collections"), label: labels.collections, icon: Layers },
    { key: "eggs", href: localePath(locale, "/eggs"), label: labels.eggs, icon: Egg },
    { key: "chicks", href: localePath(locale, "/chicks"), label: labels.chicks, icon: Feather },
    { key: "kgSale", href: localePath(locale, "/kg-sale"), label: labels.kgSale, icon: Scale },
    { key: "contact", href: localePath(locale, "/contact"), label: labels.contact, icon: Phone },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <nav
      aria-label={dict.common.menu}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-14px_36px_-26px_rgba(27,26,20,0.55)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-6 px-1.5">
        {items.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="group flex flex-col items-center gap-1 px-0.5 py-2.5 transition-transform duration-200 active:scale-95"
              >
                <span
                  className={cn(
                    "grid h-8 w-12 place-items-center rounded-full transition-all duration-300",
                    active
                      ? "bg-green text-cream shadow-[0_8px_18px_-10px_rgba(14,74,43,0.9)]"
                      : "text-ink/55 group-hover:bg-ink/5 group-hover:text-ink",
                  )}
                >
                  <item.icon className="size-[18px]" strokeWidth={active ? 2.4 : 2} />
                </span>
                <span
                  className={cn(
                    "max-w-full truncate text-[10px] font-semibold leading-none tracking-tight",
                    active ? "text-green" : "text-ink/55",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bird,
  Crown,
  Egg,
  Feather,
  MapPin,
  Scale,
  X,
  type LucideIcon,
} from "lucide-react";
import { regionHref, type RegionKind } from "@/components/layout/region-links";
import { cn } from "@/lib/utils";
import { getDictionary, localePath } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import type { Collection, Locale } from "@/types";

type SheetKind = RegionKind | "eggs" | "chicks";

interface BottomItem {
  key: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  sheet?: SheetKind;
  bulge?: boolean;
}

const SHORT_LABELS: Record<Locale, Record<string, string>> = {
  te: {
    kgSale: "కిలో",
    hens: "పెట్ట",
    roosters: "పుంజు",
    eggs: "గుడ్లు",
    chicks: "పిల్లలు",
  },
  en: {
    kgSale: "KG Sale",
    hens: "Hens",
    roosters: "Roosters",
    eggs: "Eggs",
    chicks: "Chicks",
  },
};

export function MobileBottomNav({ locale, collections }: { locale: Locale; collections: Collection[] }) {
  const dict = getDictionary(locale);
  const pathname = usePathname() || "/" + locale;
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const labels = SHORT_LABELS[locale];

  // The sheet is tied to the URL it was opened on, so navigating closes it.
  const [sheet, setSheet] = useState<{ kind: SheetKind; key: string } | null>(null);
  const activeSheet = sheet && sheet.key === pathname + "?" + search ? sheet.kind : null;
  const closeSheet = () => setSheet(null);

  useEffect(() => {
    if (!activeSheet) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheet(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeSheet]);

  const collectionsHref = localePath(locale, "/collections");
  const kgHref = localePath(locale, "/kg-sale");
  const eggsHref = localePath(locale, "/eggs");
  const chicksHref = localePath(locale, "/chicks");

  const category = searchParams.get("category");
  const isActive = (key: string) => {
    if (key === "kgSale") return pathname === kgHref || pathname.startsWith(kgHref + "/");
    if (key === "eggs") return pathname === eggsHref || pathname.startsWith(eggsHref + "/");
    if (key === "chicks") return pathname === chicksHref || pathname.startsWith(chicksHref + "/");
    if (key === "hens") return pathname === collectionsHref && category === "female";
    if (key === "roosters") {
      return pathname.startsWith(collectionsHref + "/") || (pathname === collectionsHref && category === "male");
    }
    return false;
  };

  // 5 items: KG Sale | పెట్ట | పుంజు (raised centre) | Eggs | Chicks.
  const items: BottomItem[] = [
    { key: "kgSale", label: labels.kgSale, icon: Scale, href: kgHref },
    { key: "hens", label: labels.hens, icon: Bird, sheet: "hens" },
    { key: "roosters", label: labels.roosters, icon: Crown, sheet: "roosters", bulge: true },
    { key: "eggs", label: labels.eggs, icon: Egg, sheet: "eggs" },
    { key: "chicks", label: labels.chicks, icon: Feather, sheet: "chicks" },
  ];

  const sheetTitle =
    activeSheet === "roosters"
      ? dict.nav.roosters
      : activeSheet === "hens"
        ? dict.nav.hens
        : activeSheet === "eggs"
          ? dict.nav.eggs
          : dict.nav.chicks;
  const sheetEyebrow = activeSheet === "eggs" ? dict.common.chooseType : dict.common.chooseRegion;

  const eggOptions = [
    {
      id: "fertile",
      label: dict.eggs.fertile,
      hint: dict.eggs.fertileHint,
      href: eggsHref + "?type=fertile",
    },
    {
      id: "table",
      label: dict.eggs.table,
      hint: dict.eggs.tableHint,
      href: eggsHref + "?type=table",
    },
  ];

  const regionOptions = (kind: SheetKind) =>
    collections.map((collection) => ({
      id: collection.id,
      label: localized(collection.name, locale),
      hint: localized(collection.region, locale),
      href:
        kind === "chicks"
          ? chicksHref + "?collection=" + collection.id
          : regionHref(locale, kind as RegionKind, collection.id),
    }));

  const options = activeSheet === "eggs" ? eggOptions : activeSheet ? regionOptions(activeSheet) : [];

  return (
    <>
      <nav aria-label="Mobile bottom" className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
        <div className="relative border-t border-ink/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-18px_44px_-26px_rgba(27,26,20,0.65)] backdrop-blur-xl">
          <span
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
            aria-hidden="true"
          />
          <ul className="mx-auto grid h-[68px] max-w-lg grid-cols-5 px-1.5">
            {items.map((item) => {
              const active = isActive(item.key) || (item.sheet && activeSheet === item.sheet);
              const inner = (
                <>
                  {item.bulge ? (
                    <span
                      className={cn(
                        "absolute -top-5 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-br from-green via-green to-teal text-cream shadow-[0_16px_30px_-12px_rgba(14,74,43,0.95)] ring-4 ring-cream transition-all duration-300 group-hover:scale-105 group-active:scale-95",
                        active && "ring-gold shadow-[0_16px_30px_-10px_rgba(242,165,22,0.7)]",
                      )}
                    >
                      <item.icon className="size-6" strokeWidth={2.4} />
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "grid h-8 w-11 place-items-center rounded-xl transition-all duration-300",
                        active
                          ? "bg-gradient-to-br from-green to-teal text-cream shadow-[0_10px_20px_-10px_rgba(14,74,43,0.9)]"
                          : "text-ink/55 group-hover:bg-ink/[0.05] group-hover:text-ink",
                      )}
                    >
                      <item.icon className="size-[19px]" strokeWidth={active ? 2.4 : 2} />
                    </span>
                  )}
                  <span
                    className={cn(
                      "block max-w-full text-center text-[11px] font-semibold leading-[1.35] transition-colors duration-300",
                      active ? "text-green" : "text-ink/55",
                      item.bulge && "font-bold",
                    )}
                  >
                    {item.label}
                  </span>
                </>
              );
              const className =
                "group relative flex h-full w-full flex-col items-center justify-end gap-1 pb-2 pt-2 transition-transform duration-200 active:scale-95";
              return (
                <li key={item.key} className="relative flex">
                  {item.sheet ? (
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-expanded={activeSheet === item.sheet}
                      onClick={() =>
                        setSheet((current) =>
                          current && current.kind === item.sheet && current.key === pathname + "?" + search
                            ? null
                            : { kind: item.sheet as SheetKind, key: pathname + "?" + search },
                        )
                      }
                      className={className}
                    >
                      {inner}
                    </button>
                  ) : (
                    <Link
                      href={item.href || kgHref}
                      aria-current={active ? "page" : undefined}
                      className={className}
                    >
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {activeSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={sheetTitle}
          className="fixed inset-0 z-50 lg:hidden"
        >
          <button
            type="button"
            aria-label={dict.common.close}
            onClick={closeSheet}
            className="animate-fade-in absolute inset-0 bg-ink/45 backdrop-blur-sm"
          />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 rounded-t-[2rem] border-t border-ink/10 bg-cream px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-lift">
            <div className="mx-auto h-1.5 w-10 rounded-full bg-ink/15" />
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">{sheetEyebrow}</p>
                <h2 className="mt-1 font-display text-2xl font-semibold leading-snug tracking-tight text-ink">{sheetTitle}</h2>
              </div>
              <button
                type="button"
                onClick={closeSheet}
                aria-label={dict.common.close}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/10 text-ink/60 transition hover:border-ink/25 hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 grid gap-2.5">
              {options.map((option) => (
                <Link
                  key={option.id}
                  href={option.href}
                  onClick={closeSheet}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 transition-all duration-200 hover:border-gold/50 active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green/8 text-green">
                      {activeSheet === "eggs" ? <Egg className="size-4" /> : <MapPin className="size-4" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-snug text-ink">{option.label}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-ink/50">{option.hint}</span>
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-gold" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

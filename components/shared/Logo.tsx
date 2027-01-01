import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

interface LogoProps {
  locale: Locale;
  href?: string;
  tone?: "dark" | "light";
  compact?: boolean;
  className?: string;
}

export function Logo({ locale, href, tone = "dark", compact = false, className }: LogoProps) {
  const target = href ?? "/" + locale;
  const primary = tone === "light" ? "text-cream" : "text-ink";
  const secondary = tone === "light" ? "text-cream/65" : "text-ink/55";
  return (
    <Link href={target} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="Palle Pandhem Kodi">
      <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-cream shadow-[0_8px_20px_-12px_rgba(14,74,43,0.6)] ring-2 ring-gold/70 transition-transform duration-500 group-hover:-rotate-6">
        <Image src="/logo-mark.webp" alt="" width={44} height={44} unoptimized priority className="size-11 object-contain" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={cn("font-display text-[1.15rem] font-semibold tracking-tight", primary)}>
            {locale === "te" ? "పల్లె పందెం కోడి" : "Palle Pandhem Kodi"}
          </span>
          <span className={cn("mt-1 text-[9px] font-bold uppercase tracking-[0.22em]", secondary)}>
            {locale === "te" ? "నాటు కోళ్ల ఫారం" : "Native Poultry · Farm"}
          </span>
        </span>
      )}
    </Link>
  );
}

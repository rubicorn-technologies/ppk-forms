import Link from "next/link";
import { ArrowDown, ArrowRight, Plus } from "lucide-react";
import { ProductImage } from "@/components/shared/ProductImage";
import { getDictionary, localePath } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import type { Bird, Egg, Locale } from "@/types";

interface ParentCombinationProps {
  egg: Egg;
  mother?: Bird;
  father?: Bird;
  locale: Locale;
}

function ParentCard({
  bird,
  role,
  locale,
  href,
}: {
  bird?: Bird;
  role: string;
  locale: Locale;
  href?: string;
}) {
  const content = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-green/5">
        <ProductImage src={bird?.images[0]} alt={bird ? localized(bird.name, locale) : role} sizes="(max-width: 768px) 80vw, 240px" className="img-zoom" />
      </div>
      <span className="mt-3 block text-[10px] font-bold uppercase tracking-[0.16em] text-gold">{role}</span>
      <span className="mt-1 block font-display text-lg font-semibold leading-snug text-ink">
        {bird ? localized(bird.name, locale) : "—"}
      </span>
      {bird && <span className="mt-1 block text-xs text-ink/45">{bird.id}</span>}
    </>
  );
  if (bird && href) {
    return (
      <Link href={href} className="group block rounded-3xl border border-ink/10 bg-cream p-3 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lift">
        {content}
      </Link>
    );
  }
  return <div className="rounded-3xl border border-dashed border-ink/15 bg-cream/60 p-3">{content}</div>;
}

export function ParentCombination({ egg, mother, father, locale }: ParentCombinationProps) {
  const dict = getDictionary(locale);
  return (
    <div className="rounded-[2rem] border border-ink/10 bg-cream p-5 shadow-soft sm:p-7">
      <div className="mb-5">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{dict.eggs.parentTitle}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink/55">{dict.eggs.parentText}</p>
      </div>

      <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <ParentCard
          bird={mother}
          role={dict.eggs.mother}
          locale={locale}
          href={mother ? localePath(locale, "/birds/" + mother.id) : undefined}
        />
        <div className="mx-auto grid size-9 place-items-center rounded-full bg-gold/20 text-gold">
          <Plus className="size-4" />
        </div>
        <ParentCard
          bird={father}
          role={dict.eggs.father}
          locale={locale}
          href={father ? localePath(locale, "/birds/" + father.id) : undefined}
        />
        <div className="mx-auto grid size-9 place-items-center rounded-full bg-green/10 text-green">
          <ArrowRight className="hidden size-4 md:block" />
          <ArrowDown className="size-4 md:hidden" />
        </div>
        <div className="rounded-3xl border border-green/20 bg-green/5 p-3">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gold/10">
            <ProductImage src={egg.images[0]} alt={localized(egg.name, locale)} sizes="(max-width: 768px) 80vw, 240px" />
          </div>
          <span className="mt-3 block text-[10px] font-bold uppercase tracking-[0.16em] text-green">{dict.eggs.result}</span>
          <span className="mt-1 block font-display text-lg font-semibold leading-snug text-ink">{localized(egg.name, locale)}</span>
          <span className="mt-1 block text-xs text-ink/45">{egg.id}</span>
        </div>
      </div>
    </div>
  );
}

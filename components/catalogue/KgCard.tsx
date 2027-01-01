import { Badge } from "@/components/ui/badge";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { ProductImage } from "@/components/shared/ProductImage";
import { KgCalculator } from "./KgCalculator";
import { getDictionary } from "@/lib/i18n/config";
import { formatPrice, localized, saleTypeLabel } from "@/lib/i18n/format";
import type { KgSale, Locale } from "@/types";

interface KgCardProps {
  item: KgSale;
  locale: Locale;
  whatsappNumber: string;
  collectionName?: string;
  priority?: boolean;
}

export function KgCard({ item, locale, whatsappNumber, collectionName, priority = false }: KgCardProps) {
  const dict = getDictionary(locale);
  const name = localized(item.name, locale);
  const secondary = locale === "te" ? "" : item.name.te;

  return (
    <article id={item.id} className="group card-hover flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream shadow-soft">
      <div className="relative aspect-[16/10] overflow-hidden bg-green/5">
        <ProductImage
          src={item.images[0]}
          alt={name}
          priority={priority}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="img-zoom"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {item.featured && <Badge variant="gold">{dict.common.featured}</Badge>}
          <Badge variant="cream">{saleTypeLabel(item.saleType, dict)}</Badge>
        </div>
        <div className="absolute right-3 top-3">
          <AvailabilityBadge availability={item.availability} dict={dict} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold leading-snug tracking-tight text-ink">{name}</h2>
            {secondary && <p className="mt-0.5 text-xs text-ink/45">{secondary}</p>}
            {collectionName && (
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">{collectionName}</p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <span className="block font-display text-2xl font-semibold text-green">{formatPrice(item.pricePerKg)}</span>
            <span className="text-[11px] text-ink/45">{dict.common.perKg}</span>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink/60">{localized(item.description, locale)}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink/60">
          <span>{dict.kg.minWeight}: <strong className="font-semibold text-ink">{item.minimumWeightKg} {dict.common.kg}</strong></span>
          <span>{dict.kg.rate}: <strong className="font-semibold text-ink">{formatPrice(item.pricePerKg)}</strong></span>
        </div>

        <div className="mt-5">
          <KgCalculator item={item} locale={locale} whatsappNumber={whatsappNumber} />
        </div>
      </div>
    </article>
  );
}

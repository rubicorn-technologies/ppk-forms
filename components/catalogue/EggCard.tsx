import Link from "next/link";
import { ArrowUpRight, Egg } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { ProductImage } from "@/components/shared/ProductImage";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getDictionary, localePath } from "@/lib/i18n/config";
import { eggTypeLabel, formatPrice, localized, priceUnitLabel } from "@/lib/i18n/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Bird, Egg as EggRecord, Locale } from "@/types";

interface EggCardProps {
  egg: EggRecord;
  locale: Locale;
  whatsappNumber: string;
  mother?: Bird;
  father?: Bird;
  priority?: boolean;
}

export function EggCard({ egg, locale, whatsappNumber, mother, father, priority = false }: EggCardProps) {
  const dict = getDictionary(locale);
  const href = localePath(locale, "/eggs/" + egg.id);
  const name = localized(egg.name, locale);
  const secondary = locale === "te" ? "" : egg.name.te;
  const message = buildProductEnquiryMessage({ name, id: egg.id, locale, template: dict.whatsapp.product });
  const whatsappHref = buildWhatsAppUrl(whatsappNumber, message);

  return (
    <article className="group card-hover flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream shadow-soft">
      <Link href={href} className="relative block aspect-[5/4] overflow-hidden bg-gold/10" aria-label={name}>
        <ProductImage
          src={egg.images[0]}
          alt={name}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="img-zoom"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {egg.featured && <Badge variant="gold">{dict.common.featured}</Badge>}
          <Badge variant={egg.eggType === "fertile" ? "default" : "cream"}>
            {eggTypeLabel(egg.eggType, dict)}
          </Badge>
        </div>
        <div className="absolute right-3 top-3">
          <AvailabilityBadge availability={egg.availability} dict={dict} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-semibold leading-snug tracking-tight text-ink">
              <Link href={href} className="transition-colors hover:text-green">{name}</Link>
            </h3>
            {secondary && <p className="mt-0.5 truncate text-xs text-ink/45">{secondary}</p>}
          </div>
          <span className="shrink-0 text-right">
            <span className="block font-display text-xl font-semibold text-green">{formatPrice(egg.price)}</span>
            <span className="text-[11px] text-ink/45">{priceUnitLabel(egg.priceUnit, dict)}</span>
          </span>
        </div>

        <div className="mt-4 rounded-2xl bg-green/5 px-3.5 py-3 text-xs leading-relaxed text-ink/65">
          <span className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-green">
            <Egg className="size-3.5" /> {dict.eggs.parents}
          </span>
          <span className="block leading-relaxed">
            {dict.eggs.mother}: {mother ? localized(mother.name, locale) : "—"}
          </span>
          <span className="block leading-relaxed">
            {dict.eggs.father}: {father ? localized(father.name, locale) : "—"}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-2 pt-1">
          <WhatsAppButton href={whatsappHref} size="sm" className="flex-1">
            {dict.common.enquire}
          </WhatsAppButton>
          <Link
            href={href}
            aria-label={dict.common.viewDetails}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/15 text-ink/60 transition-all duration-300 hover:border-green hover:bg-green hover:text-cream"
          >
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

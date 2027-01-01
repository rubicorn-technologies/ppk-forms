import Link from "next/link";
import { ArrowUpRight, Syringe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { ProductImage } from "@/components/shared/ProductImage";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getDictionary, localePath } from "@/lib/i18n/config";
import { formatAgeDays, formatPrice, localized } from "@/lib/i18n/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Chick, Locale } from "@/types";

interface ChickCardProps {
  chick: Chick;
  locale: Locale;
  whatsappNumber: string;
  collectionName?: string;
  priority?: boolean;
}

export function ChickCard({ chick, locale, whatsappNumber, collectionName, priority = false }: ChickCardProps) {
  const dict = getDictionary(locale);
  const href = localePath(locale, "/chicks/" + chick.id);
  const name = localized(chick.name, locale);
  const secondary = locale === "te" ? "" : chick.name.te;
  const message = buildProductEnquiryMessage({ name, id: chick.id, locale, template: dict.whatsapp.product });
  const whatsappHref = buildWhatsAppUrl(whatsappNumber, message);
  const vaccination = localized(chick.vaccination, locale);

  return (
    <article className="group card-hover flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream shadow-soft">
      <Link href={href} className="relative block aspect-[5/4] overflow-hidden bg-gold/10" aria-label={name}>
        <ProductImage
          src={chick.images[0]}
          alt={name}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="img-zoom"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {chick.featured && <Badge variant="gold">{dict.common.featured}</Badge>}
          <Badge variant="cream">{formatAgeDays(chick.ageDays, locale)}</Badge>
        </div>
        <div className="absolute right-3 top-3">
          <AvailabilityBadge availability={chick.availability} dict={dict} />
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
            <span className="block font-display text-xl font-semibold text-green">{formatPrice(chick.price)}</span>
            <span className="text-[11px] text-ink/45">{dict.common.perChick}</span>
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink/60">
          <span>{dict.chicks.ageDays}: <strong className="font-semibold text-ink">{formatAgeDays(chick.ageDays, locale)}</strong></span>
          <span>{dict.common.quantity}: <strong className="font-semibold text-ink">{chick.quantity}</strong></span>
          {collectionName && <span className="text-ink/45">· {collectionName}</span>}
        </div>

        {vaccination && (
          <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-ink/55">
            <Syringe className="mt-0.5 size-3.5 shrink-0 text-gold" />
            <span>{vaccination}</span>
          </p>
        )}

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

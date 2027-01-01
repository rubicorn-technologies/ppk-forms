import Link from "next/link";
import { ArrowUpRight, Scale, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AvailabilityBadge } from "@/components/shared/AvailabilityBadge";
import { ProductImage } from "@/components/shared/ProductImage";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { getDictionary, localePath } from "@/lib/i18n/config";
import { categoryLabel, formatAge, formatPrice, formatWeight, localized } from "@/lib/i18n/format";
import { buildProductEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Bird, Locale } from "@/types";

interface BirdCardProps {
  bird: Bird;
  locale: Locale;
  whatsappNumber: string;
  collectionName?: string;
  priority?: boolean;
}

export function BirdCard({ bird, locale, whatsappNumber, collectionName, priority = false }: BirdCardProps) {
  const dict = getDictionary(locale);
  const href = localePath(locale, "/birds/" + bird.id);
  const name = localized(bird.name, locale);
  const secondary = locale === "te" ? "" : bird.name.te;
  const message = buildProductEnquiryMessage({
    name,
    id: bird.id,
    locale,
    template: dict.whatsapp.product,
  });
  const whatsappHref = buildWhatsAppUrl(whatsappNumber, message);

  return (
    <article className="group card-hover flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream shadow-soft">
      <Link href={href} className="relative block aspect-[5/4] overflow-hidden bg-green/5" aria-label={name}>
        <ProductImage
          src={bird.images[0]}
          alt={name}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="img-zoom"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {bird.featured && <Badge variant="gold">{dict.common.featured}</Badge>}
          <Badge variant="cream">{categoryLabel(bird.category, dict)}</Badge>
        </div>
        <div className="absolute right-3 top-3">
          <AvailabilityBadge availability={bird.availability} dict={dict} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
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
            <span className="block font-display text-xl font-semibold text-green">{formatPrice(bird.price)}</span>
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink/60">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-gold" />
            {formatAge(bird.age, dict)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Scale className="size-3.5 text-gold" />
            {formatWeight(bird.weightKg, locale)}
          </span>
          {collectionName && <span className="text-ink/45">· {collectionName}</span>}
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

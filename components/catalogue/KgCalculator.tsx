"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, Scale } from "lucide-react";
import { AnimatedNumber } from "@/components/shared/AnimatedNumber";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { Input } from "@/components/ui/input";
import { calculateKgTotal } from "@/lib/catalogue/queries";
import { getDictionary } from "@/lib/i18n/config";
import { formatPrice, localized } from "@/lib/i18n/format";
import { buildKgEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { KgSale, Locale } from "@/types";

interface KgCalculatorProps {
  item: KgSale;
  locale: Locale;
  whatsappNumber: string;
}

export function KgCalculator({ item, locale, whatsappNumber }: KgCalculatorProps) {
  const dict = getDictionary(locale);
  const min = item.minimumWeightKg;
  const [weight, setWeight] = useState(min);
  const max = Math.max(min + 4, 5);
  const total = useMemo(() => calculateKgTotal(weight, item.pricePerKg), [weight, item.pricePerKg]);
  const quick = [1, 1.5, 2, 3].filter((value) => value >= min);
  const name = localized(item.name, locale);
  const message = buildKgEnquiryMessage({
    name,
    id: item.id,
    weightKg: weight,
    total,
    locale,
    template: dict.whatsapp.kg,
  });
  const whatsappHref = buildWhatsAppUrl(whatsappNumber, message);

  const setSafeWeight = (next: number) => {
    if (!Number.isFinite(next)) return;
    setWeight(Math.min(max, Math.max(min, Math.round(next * 100) / 100)));
  };

  return (
    <div className="rounded-2xl border border-ink/10 bg-cream/80 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-green">
          <Scale className="size-3.5" /> {dict.kg.calculatorTitle}
        </span>
        <span className="text-[11px] text-ink/45">{formatPrice(item.pricePerKg)} / {dict.common.perKg}</span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          aria-label="Decrease weight"
          onClick={() => setSafeWeight(weight - 0.5)}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/15 text-ink/65 transition-colors hover:border-green hover:text-green"
        >
          <Minus className="size-4" />
        </button>
        <div className="relative flex-1">
          <Input
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={0.1}
            value={weight}
            onChange={(event) => setSafeWeight(Number(event.target.value))}
            className="hide-number-spin h-10 pr-12 text-center font-semibold"
            aria-label={dict.kg.weightLabel}
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-ink/40">{dict.common.kg}</span>
        </div>
        <button
          type="button"
          aria-label="Increase weight"
          onClick={() => setSafeWeight(weight + 0.5)}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/15 text-ink/65 transition-colors hover:border-green hover:text-green"
        >
          <Plus className="size-4" />
        </button>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={0.1}
        value={weight}
        onChange={(event) => setSafeWeight(Number(event.target.value))}
        className="range-gold mt-3 w-full"
        aria-label={dict.kg.weightLabel}
      />

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {quick.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setSafeWeight(value)}
            className={
              "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 " +
              (Math.abs(weight - value) < 0.001
                ? "border-green bg-green text-cream"
                : "border-ink/12 text-ink/55 hover:border-green/40 hover:text-green")
            }
          >
            {value} {dict.common.kg}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-dashed border-ink/12 pt-3">
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">{dict.kg.total}</span>
          <span className="mt-0.5 block text-[11px] text-ink/45">
            {weight} {dict.common.kg} × {formatPrice(item.pricePerKg)}
          </span>
        </div>
        <AnimatedNumber
          value={total}
          prefix="₹"
          duration={450}
          className="font-display text-3xl font-semibold leading-none text-green"
        />
      </div>

      <WhatsAppButton href={whatsappHref} size="sm" className="mt-4 w-full">
        {dict.kg.enquireWithWeight}
      </WhatsAppButton>
      <p className="mt-2 text-center text-[10px] leading-relaxed text-ink/40">{dict.kg.note}</p>
    </div>
  );
}

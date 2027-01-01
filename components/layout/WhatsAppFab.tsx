import { WhatsAppIcon } from "@/components/shared/icons";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

interface WhatsAppFabProps {
  locale: Locale;
  whatsappNumber: string;
  message: string;
}

export function WhatsAppFab({ whatsappNumber, message }: WhatsAppFabProps) {
  const href = buildWhatsAppUrl(whatsappNumber, message);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      className="group fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-40 inline-flex items-center gap-2 sm:right-5 lg:bottom-7 lg:right-7"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-cream opacity-0 shadow-lift transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-block">
        WhatsApp
      </span>
      <span className="pulse-ring relative z-10 grid size-12 place-items-center rounded-full bg-green text-cream shadow-[0_16px_36px_-14px_rgba(14,74,43,0.85)] ring-4 ring-cream transition-transform duration-300 group-hover:scale-105 group-active:scale-95 lg:size-14">
        <WhatsAppIcon className="size-6 lg:size-7" />
      </span>
    </a>
  );
}

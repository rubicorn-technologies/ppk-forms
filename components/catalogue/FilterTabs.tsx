import Link from "next/link";
import { cn } from "@/lib/utils";

export interface FilterTab {
  href: string;
  label: string;
  count?: number;
  active: boolean;
}

export function FilterTabs({ tabs, className }: { tabs: FilterTab[]; className?: string }) {
  return (
    <div className={cn("no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1", className)}>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          scroll={false}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-300",
            tab.active
              ? "border-green bg-green text-cream shadow-[0_10px_22px_-14px_rgba(14,74,43,0.9)]"
              : "border-ink/12 bg-cream text-ink/65 hover:border-green/40 hover:text-green",
          )}
        >
          {tab.label}
          {typeof tab.count === "number" && (
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                tab.active ? "bg-cream/20 text-cream" : "bg-ink/5 text-ink/50",
              )}
            >
              {tab.count}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

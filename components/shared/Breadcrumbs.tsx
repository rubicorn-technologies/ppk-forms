import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex flex-wrap items-center gap-1.5 text-xs text-ink/50", className)}>
      {items.map((item, index) => (
        <span key={item.label + index} className="inline-flex items-center gap-1.5">
          {index > 0 && <ChevronRight className="size-3.5 text-ink/30" />}
          {item.href ? (
            <Link href={item.href} className="transition-colors hover:text-green">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-ink/70">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

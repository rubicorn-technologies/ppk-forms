import type { ReactNode } from "react";
import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  text?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, text, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink/15 bg-cream/60 px-6 py-16 text-center",
        className,
      )}
    >
      <span className="mb-4 grid size-14 place-items-center rounded-full bg-green/10 text-green">
        <Leaf className="size-6" />
      </span>
      <h3 className="font-display text-2xl font-semibold text-ink">{title}</h3>
      {text && <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/60">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

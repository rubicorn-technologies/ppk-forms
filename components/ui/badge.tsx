import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] leading-none",
  {
    variants: {
      variant: {
        default: "bg-green/10 text-green",
        gold: "bg-gold/20 text-ink",
        outline: "border border-ink/15 text-ink/70",
        ink: "bg-ink text-cream",
        cream: "bg-cream/90 text-ink backdrop-blur",
        muted: "bg-ink/5 text-ink/55",
        sold: "bg-ink/10 text-ink/60",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

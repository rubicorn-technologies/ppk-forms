import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
  tone?: "dark" | "light";
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  action,
  className,
  tone = "dark",
}: SectionHeadingProps) {
  const isLight = tone === "light";
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-5 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <div
            className={cn(
              "mb-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em]",
              isLight ? "text-gold" : "text-green",
            )}
          >
            {align !== "center" && (
              <span className={cn("h-px w-7", isLight ? "bg-gold/70" : "bg-green/50")} />
            )}
            {eyebrow}
          </div>
        )}
        <h2
          className={cn(
            "font-display text-balance text-3xl font-semibold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem]",
            isLight ? "text-cream" : "text-ink",
          )}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={cn(
              "mt-4 text-pretty text-[15px] leading-relaxed sm:text-base",
              isLight ? "text-cream/70" : "text-ink/60",
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}

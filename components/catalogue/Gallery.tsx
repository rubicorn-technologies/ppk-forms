"use client";

import { useState } from "react";
import { ProductImage } from "@/components/shared/ProductImage";
import { cn } from "@/lib/utils";

interface GalleryProps {
  images: string[];
  alt: string;
  labels?: { noImage?: string; view?: string };
}

export function Gallery({ images, alt, labels }: GalleryProps) {
  const [active, setActive] = useState(0);
  const safeImages = images.length > 0 ? images : [""];
  const current = safeImages[Math.min(active, safeImages.length - 1)];

  return (
    <div>
      <div className="group relative aspect-square overflow-hidden rounded-[2rem] border border-ink/10 bg-green/5 shadow-soft sm:aspect-[4/3] lg:aspect-square">
        <ProductImage
          src={current || undefined}
          alt={alt}
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="img-zoom"
        />
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-ink/5" />
        {images.length > 1 && (
          <span className="absolute bottom-4 right-4 rounded-full bg-ink/70 px-3 py-1.5 text-[11px] font-semibold text-cream backdrop-blur">
            {Math.min(active, images.length - 1) + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image + index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={(labels?.view ?? "View image") + " " + (index + 1)}
              aria-pressed={active === index}
              className={cn(
                "relative aspect-square w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-green/5 transition-all duration-300 sm:w-24",
                active === index
                  ? "border-green shadow-[0_8px_18px_-12px_rgba(14,74,43,0.8)]"
                  : "border-transparent opacity-65 hover:opacity-100",
              )}
            >
              <ProductImage src={image} alt={alt + " " + (index + 1)} sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

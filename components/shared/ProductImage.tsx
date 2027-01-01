import Image from "next/image";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function ProductImage({ src, alt, className, priority = false, sizes = "(max-width: 768px) 100vw, 33vw" }: ProductImageProps) {
  if (!src) {
    return (
      <div className={cn("flex h-full w-full items-center justify-center bg-green/5 text-ink/25", className)}>
        <ImageOff className="size-8" />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      sizes={sizes}
      className={cn("object-cover", className)}
    />
  );
}

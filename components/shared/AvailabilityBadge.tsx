import { Badge } from "@/components/ui/badge";
import { availabilityLabel } from "@/lib/i18n/format";
import type { Dictionary } from "@/lib/i18n/config";
import type { Availability } from "@/types";
import { cn } from "@/lib/utils";

export function AvailabilityBadge({
  availability,
  dict,
  className,
}: {
  availability: Availability;
  dict: Dictionary;
  className?: string;
}) {
  const variant = availability === "available" ? "default" : availability === "reserved" ? "gold" : "sold";
  const dot = availability === "available" ? "bg-green" : availability === "reserved" ? "bg-gold" : "bg-ink/40";
  return (
    <Badge variant={variant} className={cn("gap-1.5", className)}>
      <span className={cn("size-1.5 rounded-full", dot)} />
      {availabilityLabel(availability, dict)}
    </Badge>
  );
}

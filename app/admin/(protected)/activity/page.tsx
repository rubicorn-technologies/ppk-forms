import { Activity as ActivityIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getActivity } from "@/lib/catalogue/service";
import { formatDateTime } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

const actionVariant: Record<string, "default" | "gold" | "outline" | "muted" | "ink"> = {
  created: "default",
  updated: "outline",
  published: "gold",
  unpublished: "muted",
  deleted: "ink",
  duplicated: "outline",
  uploaded: "default",
  restored: "gold",
  backup: "gold",
};

export default async function AdminActivityPage() {
  const items = await getActivity();

  return (
    <div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Audit trail</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Activity log</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/55">
          Every create, update, publish, upload, backup and restore is recorded here. The latest 500 entries are kept.
        </p>
      </div>

      <div className="mt-7 overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-soft">
        {items.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ActivityIcon className="mx-auto size-6 text-ink/25" />
            <p className="mt-3 font-display text-xl font-semibold text-ink">No activity yet</p>
            <p className="mt-1 text-sm text-ink/50">Actions you take in the admin will appear here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-ink/8">
            {items.map((entry) => (
              <li key={entry.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex w-44 shrink-0 items-center gap-2">
                  <Badge variant={actionVariant[entry.action] ?? "outline"}>{entry.action}</Badge>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-snug text-ink">{entry.summary}</p>
                  <p className="mt-0.5 text-[11px] text-ink/40">
                    {entry.entity} · {entry.entityId} · {entry.actor}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-ink/45">{formatDateTime(entry.at, "en")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

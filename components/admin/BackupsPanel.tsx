"use client";

import { useState } from "react";
import { Archive, Loader2, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmDialog } from "./ConfirmDialog";
import { formatDateTime } from "@/lib/i18n/format";
import type { BackupMeta } from "@/types";

export function BackupsPanel({ initialBackups }: { initialBackups: BackupMeta[] }) {
  const [backups, setBackups] = useState<BackupMeta[]>(initialBackups);
  const [label, setLabel] = useState("");
  const [creating, setCreating] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<BackupMeta | null>(null);
  const [restoring, setRestoring] = useState(false);

  const createBackup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreating(true);
    try {
      const response = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: label.trim() || "Manual backup" }),
      });
      const result = (await response.json()) as { backup?: BackupMeta; error?: string };
      if (!response.ok || !result.backup) throw new Error(result.error || "Could not create backup");
      setBackups((current) => [result.backup!, ...current]);
      setLabel("");
      toast.success("Backup created");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create backup");
    } finally {
      setCreating(false);
    }
  };

  const restore = async () => {
    if (!restoreTarget) return;
    setRestoring(true);
    try {
      const response = await fetch("/api/admin/backups/" + encodeURIComponent(restoreTarget.id) + "/restore", {
        method: "POST",
      });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not restore backup");
      toast.success("Catalogue restored from " + restoreTarget.id);
      setRestoreTarget(null);
      window.setTimeout(() => window.location.reload(), 600);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not restore backup");
      setRestoring(false);
    }
  };

  return (
    <div>
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Safety</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Backups</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/55">
          Snapshots of all catalogue and sales data (settings, collections, categories, birds, eggs, chicks, KG sale, sales and activity).
          Restoring replaces the current data with the snapshot.
        </p>
      </div>

      <form onSubmit={createBackup} className="mt-7 rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
            <Label htmlFor="backup-label">Backup label</Label>
            <Input
              id="backup-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="e.g. Before price update"
              maxLength={80}
            />
          </div>
          <Button type="submit" disabled={creating} className="shrink-0">
            {creating ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {creating ? "Creating..." : "Create backup now"}
          </Button>
        </div>
        <p className="mt-3 text-[11px] text-ink/45">Backups are stored as JSON files in data/backups/ on the server.</p>
      </form>

      <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-soft">
        {backups.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Archive className="mx-auto size-6 text-ink/25" />
            <p className="mt-3 font-display text-xl font-semibold text-ink">No backups yet</p>
            <p className="mt-1 text-sm text-ink/50">Create your first snapshot above before making big changes.</p>
          </div>
        ) : (
          <ul className="divide-y divide-ink/8">
            {backups.map((backup) => (
              <li key={backup.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink">{backup.label}</p>
                    <Badge variant="outline">{backup.id}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink/45">{formatDateTime(backup.createdAt, "en")}</p>
                  <p className="mt-1.5 text-[11px] text-ink/50">
                    {Object.entries(backup.counts)
                      .map(([key, value]) => key + ": " + value)
                      .join(" · ")}
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => setRestoreTarget(backup)} className="shrink-0">
                  <RotateCcw className="size-4" />
                  Restore
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        onOpenChange={(open) => {
          if (!open) setRestoreTarget(null);
        }}
        title="Restore this backup?"
        description={
          "This replaces the current catalogue data with the snapshot from " +
          (restoreTarget ? formatDateTime(restoreTarget.createdAt, "en") : "") +
          ". Consider creating a backup of the current state first."
        }
        confirmLabel="Restore backup"
        tone="default"
        busy={restoring}
        onConfirm={() => void restore()}
      />
    </div>
  );
}

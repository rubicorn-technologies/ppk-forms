"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Check, Copy, ImagePlus, Loader2, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "./ConfirmDialog";
import type { MediaItem } from "@/types";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export function MediaLibrary({ initialItems }: { initialItems: MediaItem[] }) {
  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("all");
  const [folder, setFolder] = useState("all");
  const [uploadFolder, setUploadFolder] = useState("catalogue");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const folders = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) set.add(item.folder.split("/")[0] || "root");
    return Array.from(set).sort();
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q) && !item.path.toLowerCase().includes(q)) return false;
      if (source !== "all" && item.source !== source) return false;
      if (folder !== "all" && !item.folder.startsWith(folder)) return false;
      return true;
    });
  }, [items, query, source, folder]);

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    setUploading(true);
    let uploaded = 0;
    try {
      for (const file of list) {
        const form = new FormData();
        form.append("file", file);
        form.append("folder", uploadFolder);
        const response = await fetch("/api/admin/media", { method: "POST", body: form });
        const payload = (await response.json()) as { item?: { path: string; name: string; size: number }; error?: string };
        if (!response.ok || !payload.item) throw new Error(payload.error || "Upload failed");
        uploaded += 1;
        const newItem: MediaItem = {
          path: payload.item.path,
          name: payload.item.name,
          folder: "uploads/" + uploadFolder,
          size: payload.item.size,
          updatedAt: new Date().toISOString(),
          source: "upload",
        };
        setItems((current) => [newItem, ...current]);
      }
      if (uploaded > 0) toast.success(uploaded + (uploaded === 1 ? " image uploaded" : " images uploaded"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const copyPath = async (path: string) => {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(path);
      toast.success("Image path copied");
      window.setTimeout(() => setCopied((current) => (current === path ? null : current)), 1600);
    } catch {
      toast.error("Could not copy. Copy manually: " + path);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch("/api/admin/media?path=" + encodeURIComponent(deleteTarget.path), { method: "DELETE" });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok) throw new Error(payload.error || "Could not delete image");
      setItems((current) => current.filter((item) => item.path !== deleteTarget.path));
      toast.success("Image deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete image");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Media</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Images</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/55">
            Upload photos for birds, eggs, chicks and KG listings. Uploads are converted to WebP automatically (max 1600px, 8 MB).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={uploadFolder} onChange={(event) => setUploadFolder(event.target.value)} wrapperClassName="w-40" aria-label="Upload folder">
            {["catalogue", "birds", "eggs", "chicks", "kg", "collections"].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </Select>
          <Button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
            {uploading ? "Uploading..." : "Upload images"}
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            className="hidden"
            onChange={(event) => {
              if (event.target.files) void upload(event.target.files);
            }}
          />
        </div>
      </div>

      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (event.dataTransfer.files.length > 0) void upload(event.dataTransfer.files);
        }}
        className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-cream/60 px-4 py-6 text-center transition hover:border-gold/60"
      >
        <ImagePlus className="size-5 text-ink/30" />
        <p className="mt-2 text-sm text-ink/55">Drag and drop images here, or use the upload button.</p>
        <p className="mt-0.5 text-[11px] text-ink/40">JPEG, PNG, WebP or AVIF · up to 8 MB each</p>
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-cream p-3 shadow-soft sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/35" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search images..."
            className="pl-9"
            aria-label="Search images"
          />
        </div>
        <Select value={source} onChange={(event) => setSource(event.target.value)} wrapperClassName="sm:w-40" aria-label="Source">
          <option value="all">All sources</option>
          <option value="upload">Uploaded</option>
          <option value="seed">Illustrations</option>
        </Select>
        <Select value={folder} onChange={(event) => setFolder(event.target.value)} wrapperClassName="sm:w-44" aria-label="Folder">
          <option value="all">All folders</option>
          {folders.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </Select>
        <span className="whitespace-nowrap px-2 text-xs text-ink/45">{filtered.length} of {items.length}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-ink/15 bg-cream/60 px-6 py-14 text-center">
          <p className="font-display text-xl font-semibold text-ink">No images found</p>
          <p className="mt-1.5 text-sm text-ink/50">Upload an image or adjust the filters.</p>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <div key={item.path} className="group overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-soft">
              <div className="relative aspect-[4/3] overflow-hidden bg-green/5">
                <Image src={item.path} alt={item.name} fill unoptimized sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute left-2 top-2">
                  <Badge variant={item.source === "upload" ? "default" : "cream"}>{item.source === "upload" ? "Uploaded" : "Illustration"}</Badge>
                </div>
              </div>
              <div className="p-3.5">
                <p className="truncate text-xs font-semibold text-ink" title={item.name}>{item.name}</p>
                <p className="mt-0.5 truncate text-[11px] text-ink/45">{item.folder} · {formatBytes(item.size)}</p>
                <div className="mt-3 flex items-center gap-1.5">
                  <Button type="button" variant="outline" size="sm" className="flex-1" onClick={() => void copyPath(item.path)}>
                    {copied === item.path ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                    {copied === item.path ? "Copied" : "Copy path"}
                  </Button>
                  {item.source === "upload" && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={"Delete " + item.name}
                      title="Delete image"
                      className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/12 text-ink/50 transition hover:border-ink hover:bg-ink hover:text-cream"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this image?"
        description={
          "This removes " +
          (deleteTarget?.name ?? "the image") +
          " from the uploads folder. Listings that still use it will show a missing image until you replace it."
        }
        confirmLabel="Delete image"
        busy={deleting}
        onConfirm={() => void remove()}
      />
    </div>
  );
}

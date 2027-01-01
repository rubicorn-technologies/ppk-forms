"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { MediaItem } from "@/types";

interface ImagePickerProps {
  value: string[];
  onChange: (next: string[]) => void;
  folder: string;
  max?: number;
}

export function ImagePicker({ value, onChange, folder, max = 8 }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [library, setLibrary] = useState<MediaItem[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [libraryError, setLibraryError] = useState("");

  const images = Array.isArray(value) ? value : [];

  const uploadFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    const room = max - images.length;
    if (room <= 0) {
      toast.error("Maximum " + max + " images allowed. Remove one first.");
      return;
    }
    setUploading(true);
    const added: string[] = [];
    try {
      for (const file of list.slice(0, room)) {
        const form = new FormData();
        form.append("file", file);
        form.append("folder", folder);
        const response = await fetch("/api/admin/media", { method: "POST", body: form });
        const payload = (await response.json()) as { item?: { path: string }; error?: string };
        if (!response.ok || !payload.item) {
          throw new Error(payload.error || "Upload failed");
        }
        added.push(payload.item.path);
      }
      if (added.length > 0) {
        onChange([...images, ...added]);
        toast.success(added.length + (added.length === 1 ? " image uploaded" : " images uploaded"));
      }
    } catch (error) {
      if (added.length > 0) onChange([...images, ...added]);
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const openLibrary = async () => {
    setLibraryOpen(true);
    setLoadingLibrary(true);
    setLibraryError("");
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      const payload = (await response.json()) as { items?: MediaItem[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "Could not load media");
      setLibrary(payload.items ?? []);
    } catch (error) {
      setLibraryError(error instanceof Error ? error.message : "Could not load media");
    } finally {
      setLoadingLibrary(false);
    }
  };

  const addFromLibrary = (path: string) => {
    if (images.includes(path)) {
      toast.info("This image is already added.");
      return;
    }
    if (images.length >= max) {
      toast.error("Maximum " + max + " images allowed.");
      return;
    }
    onChange([...images, path]);
  };

  const removeAt = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const makePrimary = (index: number) => {
    if (index === 0) return;
    const next = [...images];
    const [picked] = next.splice(index, 1);
    onChange([picked, ...next]);
  };

  return (
    <div>
      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((src, index) => (
            <div
              key={src + index}
              className={cn(
                "group relative aspect-square overflow-hidden rounded-2xl border bg-cream",
                index === 0 ? "border-green ring-2 ring-green/15" : "border-ink/10",
              )}
            >
              <Image src={src} alt={"Image " + (index + 1)} fill unoptimized sizes="200px" className="object-cover" />
              {index === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-green px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-cream">
                  Primary
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-ink/75 p-1.5 backdrop-blur">
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Move earlier"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    className="grid size-7 place-items-center rounded-full text-cream transition hover:bg-cream/20 disabled:opacity-30"
                  >
                    <ArrowLeft className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move later"
                    onClick={() => move(index, 1)}
                    disabled={index === images.length - 1}
                    className="grid size-7 place-items-center rounded-full text-cream transition hover:bg-cream/20 disabled:opacity-30"
                  >
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Make primary"
                    onClick={() => makePrimary(index)}
                    disabled={index === 0}
                    className="grid size-7 place-items-center rounded-full text-gold transition hover:bg-cream/20 disabled:opacity-30"
                  >
                    <Star className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() => removeAt(index)}
                    className="grid size-7 place-items-center rounded-full text-cream transition hover:bg-gold hover:text-ink"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-cream/60 px-4 py-8 text-center">
          <ImagePlus className="size-6 text-ink/30" />
          <p className="mt-2 text-sm font-medium text-ink/55">No images yet</p>
          <p className="mt-0.5 text-xs text-ink/40">Upload a photo or pick one from the media library.</p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || images.length >= max}
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          {uploading ? "Uploading..." : "Upload image"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={openLibrary} disabled={images.length >= max}>
          <ImagePlus className="size-4" />
          Media library
        </Button>
        <span className="self-center text-[11px] text-ink/40">
          {images.length} / {max} · first image is primary
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="hidden"
        onChange={(event) => {
          if (event.target.files) void uploadFiles(event.target.files);
        }}
      />

      <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Media library</DialogTitle>
            <DialogDescription>Pick an existing image or upload a new one from the Images page.</DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto px-6 pb-6">
            {loadingLibrary ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="shimmer aspect-square rounded-2xl" />
                ))}
              </div>
            ) : libraryError ? (
              <p className="rounded-2xl bg-ink/5 px-4 py-6 text-center text-sm text-ink/60">{libraryError}</p>
            ) : library.length === 0 ? (
              <p className="rounded-2xl bg-ink/5 px-4 py-6 text-center text-sm text-ink/60">No images found.</p>
            ) : (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {library.map((item) => {
                  const selected = images.includes(item.path);
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => addFromLibrary(item.path)}
                      className={cn(
                        "group relative aspect-square overflow-hidden rounded-2xl border bg-cream text-left transition",
                        selected ? "border-green ring-2 ring-green/20" : "border-ink/10 hover:border-gold",
                      )}
                    >
                      <Image src={item.path} alt={item.name} fill unoptimized sizes="200px" className="object-cover" />
                      <span className="absolute inset-x-0 bottom-0 truncate bg-ink/70 px-2 py-1 text-[10px] font-medium text-cream backdrop-blur">
                        {item.name}
                      </span>
                      {selected && (
                        <span className="absolute right-2 top-2 rounded-full bg-green px-2 py-0.5 text-[10px] font-bold text-cream">
                          Added
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Copy,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "./ConfirmDialog";
import { ImagePicker } from "./ImagePicker";
import type { ColumnDef, EntityUIConfig, FieldDef } from "@/lib/admin/config";
import { formatPrice } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import type { AnyRecord, Bird, Category, Collection, EntityKey, LocalizedText } from "@/types";

interface EntityManagerProps {
  entity: EntityKey;
  config: EntityUIConfig;
  initialItems: AnyRecord[];
  collections: Collection[];
  birds: Pick<Bird, "id" | "name" | "category">[];
  categories: Category[];
}

type FormValues = Record<string, unknown>;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object") return (acc as Record<string, unknown>)[key];
    return undefined;
  }, obj);
}

function setPath(obj: FormValues, path: string, value: unknown): FormValues {
  const keys = path.split(".");
  const next = clone(obj);
  let cursor: Record<string, unknown> = next;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i];
    if (!cursor[key] || typeof cursor[key] !== "object") cursor[key] = {};
    cursor = cursor[key] as Record<string, unknown>;
  }
  cursor[keys[keys.length - 1]] = value;
  return next;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "2-digit" }).format(date);
}

function recordName(item: AnyRecord): string {
  const name = (item as { name?: LocalizedText }).name;
  return name?.en || name?.te || item.id;
}

export function EntityManager({ entity, config, initialItems, collections, birds, categories }: EntityManagerProps) {
  const [items, setItems] = useState<AnyRecord[]>(() =>
    config.fixedCategory
      ? initialItems.filter((item) => (item as { category?: string }).category === config.fixedCategory)
      : initialItems,
  );
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AnyRecord | null>(null);
  const [form, setForm] = useState<FormValues>({});
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AnyRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const visibleFields = useMemo(
    () => config.fields.filter((field) => !(config.hideFields ?? []).includes(field.path)),
    [config.fields, config.hideFields],
  );

  const sections = useMemo(() => {
    const map = new Map<string, FieldDef[]>();
    for (const field of visibleFields) {
      const key = field.section ?? "Details";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(field);
    }
    return Array.from(map.entries());
  }, [visibleFields]);

  const refOptions = useMemo(() => {
    const build = (field: FieldDef) => {
      if (field.refKey === "collections") {
        return collections.map((collection) => ({
          value: collection.id,
          label: collection.name.en + " (" + collection.id + ")",
        }));
      }
      if (field.refKey === "categories") {
        return categories.map((category) => ({ value: category.id, label: category.name.en }));
      }
      if (field.refKey === "birds") {
        return birds.map((bird) => ({ value: bird.id, label: bird.id + " — " + bird.name.en }));
      }
      return [];
    };
    return build;
  }, [collections, birds, categories]);

  const filterDefs = useMemo(
    () =>
      (config.filters ?? []).map((filter) => ({
        ...filter,
        options:
          filter.key === "collectionId"
            ? collections.map((collection) => ({ value: collection.id, label: collection.name.en }))
            : filter.options,
      })),
    [config.filters, collections],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (q) {
        const haystack = config.searchPaths
          .map((path) => String(getPath(item, path) ?? ""))
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      for (const [key, value] of Object.entries(filters)) {
        if (!value || value === "all") continue;
        if (String(getPath(item, key) ?? "") !== value) return false;
      }
      return true;
    });
  }, [items, query, filters, config.searchPaths]);

  const openCreate = () => {
    const defaults = clone(config.createDefaults);
    if (config.fixedCategory) defaults.category = config.fixedCategory;
    if (entity === "birds" && !defaults.collectionId && collections[0]) defaults.collectionId = collections[0].id;
    if ((entity === "chicks" || entity === "kg-sale") && !defaults.collectionId && collections[0]) {
      defaults.collectionId = collections[0].id;
    }
    setEditing(null);
    setForm(defaults);
    setDialogOpen(true);
  };

  const openEdit = (item: AnyRecord) => {
    setEditing(item);
    setForm(clone(item) as unknown as FormValues);
    setDialogOpen(true);
  };

  const updateField = (path: string, value: unknown) => {
    setForm((current) => setPath(current, path, value));
  };

  const validate = (): string | null => {
    for (const field of visibleFields) {
      if (!field.required) continue;
      const value = getPath(form, field.path);
      if (field.type === "localized" || field.type === "localizedTextarea") {
        const text = (value ?? {}) as LocalizedText;
        if (!text.te?.trim() || !text.en?.trim()) return field.label + ": both Telugu and English text are required.";
      } else if (field.type === "age") {
        const age = (value ?? {}) as { value?: number; unit?: string };
        if (!age.value || age.value <= 0 || !age.unit) return field.label + ": enter a valid age.";
      } else if (field.type === "number") {
        if (value === undefined || value === null || value === "" || Number.isNaN(Number(value))) {
          return field.label + ": enter a number.";
        }
      } else if (value === undefined || value === null || String(value).trim() === "") {
        return field.label + " is required.";
      }
    }
    return null;
  };

  const handleSave = async () => {
    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }
    setSaving(true);
    try {
      const payload: FormValues = clone(form);
      if (config.fixedCategory) payload.category = config.fixedCategory;
      if (entity === "birds") payload.currency = "INR";
      if (entity === "chicks") payload.priceUnit = "chick";
      for (const field of visibleFields) {
        if (field.type === "number") {
          const value = getPath(payload, field.path);
          if (value === "" || value === null) {
            if (field.required) {
              // validated above
            } else {
              const keys = field.path.split(".");
              const parent = keys.slice(0, -1).reduce<Record<string, unknown>>((acc, key) => acc[key] as Record<string, unknown>, payload);
              delete parent[keys[keys.length - 1]];
            }
          } else if (typeof value === "string") {
            setPath(payload, field.path, Number(value));
          }
        }
        if (field.type === "ref") {
          const value = getPath(payload, field.path);
          if (value === "" || value === null || value === undefined) {
            const keys = field.path.split(".");
            const parent = keys.slice(0, -1).reduce<Record<string, unknown>>((acc, key) => acc[key] as Record<string, unknown>, payload);
            delete parent[keys[keys.length - 1]];
          }
        }
      }

      const url = editing ? "/api/admin/" + entity + "/" + editing.id : "/api/admin/" + entity;
      const response = await fetch(url, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { item?: AnyRecord; error?: string; details?: string };
      if (!response.ok || !result.item) {
        throw new Error(result.details ? result.error + ": " + result.details : result.error || "Could not save");
      }
      const saved = result.item;
      setItems((current) => {
        if (editing) return current.map((item) => (item.id === saved.id ? saved : item));
        return [...current, saved];
      });
      toast.success(editing ? config.singular + " updated" : config.singular + " created");
      setDialogOpen(false);
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const patchItem = async (item: AnyRecord, patch: Record<string, unknown>, successMessage: string) => {
    setBusyId(item.id);
    try {
      const response = await fetch("/api/admin/" + entity + "/" + item.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const result = (await response.json()) as { item?: AnyRecord; error?: string; details?: string };
      if (!response.ok || !result.item) {
        throw new Error(result.details ? result.error + ": " + result.details : result.error || "Could not update");
      }
      setItems((current) => current.map((entry) => (entry.id === item.id ? result.item! : entry)));
      toast.success(successMessage);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update");
    } finally {
      setBusyId(null);
    }
  };

  const handleDuplicate = async (item: AnyRecord) => {
    setBusyId(item.id);
    try {
      const response = await fetch("/api/admin/" + entity + "/" + item.id + "/duplicate", { method: "POST" });
      const result = (await response.json()) as { item?: AnyRecord; error?: string };
      if (!response.ok || !result.item) throw new Error(result.error || "Could not duplicate");
      setItems((current) => [...current, result.item!]);
      toast.success("Duplicated as " + result.item.id + " (draft)");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not duplicate");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch("/api/admin/" + entity + "/" + deleteTarget.id, { method: "DELETE" });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not delete");
      setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
      toast.success(config.singular + " deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete");
    } finally {
      setDeleting(false);
    }
  };

  const renderCell = (column: ColumnDef, item: AnyRecord) => {
    const value = getPath(item, column.key);
    switch (column.type) {
      case "image": {
        const src = column.key === "images" ? (item as { images?: string[] }).images?.[0] : (value as string | undefined);
        return (
          <div className="relative size-14 overflow-hidden rounded-xl border border-ink/10 bg-green/5">
            {src ? (
              <Image src={src} alt={recordName(item)} fill unoptimized sizes="56px" className="object-cover" />
            ) : (
              <span className="grid h-full w-full place-items-center text-[10px] text-ink/30">None</span>
            )}
          </div>
        );
      }
      case "localized": {
        const text = value as LocalizedText | undefined;
        return (
          <div className="min-w-[180px]">
            <p className="font-semibold text-ink">{text?.en || "—"}</p>
            <p className="mt-0.5 text-xs text-ink/50">{text?.te || "—"}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-ink/35">{item.id}</p>
          </div>
        );
      }
      case "badge": {
        const label = column.options?.find((option) => option.value === String(value))?.label ?? String(value ?? "—");
        return <Badge variant="outline">{label}</Badge>;
      }
      case "price":
        return (
          <span className="whitespace-nowrap font-semibold text-green">
            {formatPrice(Number(value ?? 0))}
            {column.suffix && <span className="block text-[10px] font-normal text-ink/40">{column.suffix}</span>}
          </span>
        );
      case "status": {
        const status = String(value ?? "available");
        const variant = status === "available" ? "default" : status === "reserved" ? "gold" : "sold";
        const label = status === "available" ? "Available" : status === "reserved" ? "Reserved" : "Sold out";
        return <Badge variant={variant}>{label}</Badge>;
      }
      case "date":
        return <span className="whitespace-nowrap text-xs text-ink/55">{formatShortDate(String(value ?? ""))}</span>;
      case "bool":
        return (
          <Badge variant={value ? "default" : "muted"}>{value ? "Published" : "Draft"}</Badge>
        );
      case "age":
        return (
          <span className="whitespace-nowrap text-sm text-ink/70">
            {String(value ?? "—")}
            {column.suffix}
          </span>
        );
      default:
        return <span className="text-sm text-ink/70">{String(value ?? "—")}</span>;
    }
  };

  const renderField = (field: FieldDef) => {
    const value = getPath(form, field.path);
    const id = "field-" + field.path.replace(/\./g, "-");
    const disabled = Boolean(editing && field.disabledOnEdit);

    if (field.type === "localized" || field.type === "localizedTextarea") {
      const text = (value ?? { te: "", en: "" }) as LocalizedText;
      const InputComp = field.type === "localizedTextarea" ? Textarea : Input;
      return (
        <div className="space-y-2">
          <Label>{field.label}{field.required && <span className="ml-1 text-gold">*</span>}</Label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">Telugu</span>
              <InputComp
                value={text.te ?? ""}
                onChange={(event) => updateField(field.path, { ...text, te: event.target.value })}
                placeholder="తెలుగు"
                rows={field.type === "localizedTextarea" ? 3 : undefined}
                lang="te"
              />
            </div>
            <div>
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">English</span>
              <InputComp
                value={text.en ?? ""}
                onChange={(event) => updateField(field.path, { ...text, en: event.target.value })}
                placeholder="English"
                rows={field.type === "localizedTextarea" ? 3 : undefined}
              />
            </div>
          </div>
          {field.help && <p className="text-[11px] text-ink/45">{field.help}</p>}
        </div>
      );
    }

    if (field.type === "age") {
      const age = (value ?? { value: 1, unit: "months" }) as { value: number; unit: string };
      return (
        <div className="space-y-2">
          <Label htmlFor={id}>{field.label}{field.required && <span className="ml-1 text-gold">*</span>}</Label>
          <div className="grid grid-cols-[1fr_1.2fr] gap-2">
            <Input
              id={id}
              type="number"
              min={1}
              step={1}
              value={age.value ?? ""}
              onChange={(event) =>
                updateField(field.path, { ...age, value: event.target.value === "" ? undefined : Number(event.target.value) })
              }
            />
            <Select
              value={age.unit}
              onChange={(event) => updateField(field.path, { ...age, unit: event.target.value })}
            >
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </Select>
          </div>
        </div>
      );
    }

    if (field.type === "switch") {
      return (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-cream px-4 py-3">
          <div>
            <Label htmlFor={id} className="normal-case tracking-normal text-sm text-ink">{field.label}</Label>
            {field.help && <p className="mt-0.5 text-[11px] text-ink/45">{field.help}</p>}
          </div>
          <Switch id={id} checked={Boolean(value)} onCheckedChange={(checked) => updateField(field.path, checked)} />
        </div>
      );
    }

    if (field.type === "images") {
      return (
        <div className="space-y-2">
          <Label>{field.label}</Label>
          <ImagePicker
            value={Array.isArray(value) ? (value as string[]) : []}
            onChange={(next) => updateField(field.path, next)}
            folder={field.folder ?? config.imageFolder}
          />
        </div>
      );
    }

    if (field.type === "image") {
      const single = typeof value === "string" && value ? [value] : [];
      return (
        <div className="space-y-2">
          <Label>{field.label}</Label>
          <ImagePicker
            value={single}
            onChange={(next) => updateField(field.path, next[0] ?? "")}
            folder={field.folder ?? config.imageFolder}
            max={1}
          />
        </div>
      );
    }

    if (field.type === "select") {
      return (
        <div className="space-y-2">
          <Label htmlFor={id}>{field.label}{field.required && <span className="ml-1 text-gold">*</span>}</Label>
          <Select id={id} value={String(value ?? "")} onChange={(event) => updateField(field.path, event.target.value)}>
            <option value="">Select...</option>
            {(field.options ?? []).map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
          {field.help && <p className="text-[11px] text-ink/45">{field.help}</p>}
        </div>
      );
    }

    if (field.type === "ref") {
      const options = refOptions(field);
      return (
        <div className="space-y-2">
          <Label htmlFor={id}>{field.label}{field.required && <span className="ml-1 text-gold">*</span>}</Label>
          <Select id={id} value={String(value ?? "")} onChange={(event) => updateField(field.path, event.target.value)}>
            <option value="">{field.required ? "Select..." : "— None —"}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
          {field.help && <p className="text-[11px] text-ink/45">{field.help}</p>}
        </div>
      );
    }

    if (field.type === "number") {
      return (
        <div className="space-y-2">
          <Label htmlFor={id}>{field.label}{field.required && <span className="ml-1 text-gold">*</span>}</Label>
          <Input
            id={id}
            type="number"
            min={field.min}
            max={field.max}
            step={field.step ?? 1}
            value={value === undefined || value === null ? "" : String(value)}
            onChange={(event) =>
              updateField(field.path, event.target.value === "" ? undefined : Number(event.target.value))
            }
            placeholder={field.placeholder}
          />
          {field.help && <p className="text-[11px] text-ink/45">{field.help}</p>}
        </div>
      );
    }

    if (field.type === "textarea") {
      return (
        <div className="space-y-2">
          <Label htmlFor={id}>{field.label}{field.required && <span className="ml-1 text-gold">*</span>}</Label>
          <Textarea
            id={id}
            value={String(value ?? "")}
            onChange={(event) => updateField(field.path, event.target.value)}
            placeholder={field.placeholder}
            rows={3}
          />
          {field.help && <p className="text-[11px] text-ink/45">{field.help}</p>}
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <Label htmlFor={id}>{field.label}{field.required && <span className="ml-1 text-gold">*</span>}</Label>
        <Input
          id={id}
          value={String(value ?? "")}
          onChange={(event) => updateField(field.path, event.target.value)}
          placeholder={field.placeholder}
          disabled={disabled}
        />
        {field.help && <p className="text-[11px] text-ink/45">{field.help}</p>}
      </div>
    );
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">{config.title}</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/55">{config.description}</p>
        </div>
        <Button type="button" onClick={openCreate} className="shrink-0">
          <Plus className="size-4" />
          Add {config.singular.toLowerCase()}
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-cream p-3 shadow-soft sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/35" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={"Search " + config.title.toLowerCase() + "..."}
            className="pl-9"
            aria-label="Search"
          />
        </div>
        {filterDefs.map((filter) => (
          <Select
            key={filter.key}
            value={filters[filter.key] ?? "all"}
            onChange={(event) => setFilters((current) => ({ ...current, [filter.key]: event.target.value }))}
            wrapperClassName="sm:w-48"
            aria-label={filter.label}
          >
            <option value="all">{filter.label}</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
        ))}
        <span className="whitespace-nowrap px-2 text-xs text-ink/45">
          {filtered.length} of {items.length}
        </span>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-ink/10 bg-ink/[0.03]">
                {config.columns.map((column) => (
                  <th key={column.key} className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/45">
                    {column.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/45">Visibility</th>
                <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-[0.14em] text-ink/45">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const published = Boolean((item as { published?: boolean }).published);
                const featured = Boolean((item as { featured?: boolean }).featured);
                const hasFeatured = "featured" in item;
                const busy = busyId === item.id;
                return (
                  <tr key={item.id} className="border-b border-ink/8 last:border-0 hover:bg-green/[0.025]">
                    {config.columns.map((column) => (
                      <td key={column.key} className="px-4 py-3 align-middle">
                        {renderCell(column, item)}
                      </td>
                    ))}
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={published}
                          disabled={busy}
                          onCheckedChange={(checked) =>
                            void patchItem(
                              item,
                              { published: checked },
                              checked ? "Published " + item.id : "Unpublished " + item.id,
                            )
                          }
                          aria-label={published ? "Unpublish" : "Publish"}
                        />
                        {hasFeatured && (
                          <button
                            type="button"
                            disabled={busy}
                            aria-label={featured ? "Remove from featured" : "Mark as featured"}
                            onClick={() =>
                              void patchItem(
                                item,
                                { featured: !featured },
                                featured ? "Removed from featured" : "Marked as featured",
                              )
                            }
                            className={cn(
                              "grid size-8 place-items-center rounded-full border transition",
                              featured
                                ? "border-gold bg-gold/20 text-gold"
                                : "border-ink/10 text-ink/30 hover:border-gold/50 hover:text-gold",
                            )}
                          >
                            <Star className={cn("size-3.5", featured && "fill-current")} />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={config.previewBase + item.id}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Preview on website"
                          title="Preview on website"
                          className="grid size-8 place-items-center rounded-full text-ink/45 transition hover:bg-green/10 hover:text-green"
                        >
                          <ExternalLink className="size-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={"Edit " + item.id}
                          title="Edit"
                          className="grid size-8 place-items-center rounded-full text-ink/45 transition hover:bg-green/10 hover:text-green"
                        >
                          <Pencil className="size-4" />
                        </button>
                        {config.supportsDuplicate && (
                          <button
                            type="button"
                            onClick={() => void handleDuplicate(item)}
                            disabled={busy}
                            aria-label={"Duplicate " + item.id}
                            title="Duplicate"
                            className="grid size-8 place-items-center rounded-full text-ink/45 transition hover:bg-gold/15 hover:text-gold disabled:opacity-40"
                          >
                            {busy ? <Loader2 className="size-4 animate-spin" /> : <Copy className="size-4" />}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={"Delete " + item.id}
                          title="Delete"
                          className="grid size-8 place-items-center rounded-full text-ink/45 transition hover:bg-ink hover:text-cream"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-xl font-semibold text-ink">
              {items.length === 0 ? "No " + config.title.toLowerCase() + " yet" : "Nothing matches your search"}
            </p>
            <p className="mt-1.5 text-sm text-ink/50">
              {items.length === 0
                ? "Create the first one to see it on the website."
                : "Try a different search term or clear the filters."}
            </p>
            {items.length === 0 && (
              <Button type="button" onClick={openCreate} className="mt-5">
                <Plus className="size-4" />
                Add {config.singular.toLowerCase()}
              </Button>
            )}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={(next) => (!saving ? setDialogOpen(next) : undefined)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit " + config.singular.toLowerCase() + " · " + editing.id : "Add " + config.singular.toLowerCase()}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Changes go live on the website as soon as you save."
                : "Fill in the details below. You can keep it as a draft and publish later."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-6 pb-2">
            <div className="space-y-7">
              {sections.map(([section, fields]) => (
                <section key={section}>
                  <h3 className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green">
                    <span className="h-px w-5 bg-green/40" />
                    {section}
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {fields.map((field) => (
                      <div
                        key={field.path}
                        className={cn(
                          field.type === "images" || field.type === "image" || field.type === "localized" || field.type === "localizedTextarea" || field.type === "switch" || !field.half
                            ? "sm:col-span-2"
                            : "sm:col-span-1",
                        )}
                      >
                        {renderField(field)}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void handleSave()} disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              {editing ? "Save changes" : "Create " + config.singular.toLowerCase()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={"Delete " + (deleteTarget ? recordName(deleteTarget) : "item") + "?"}
        description={
          "This permanently removes " +
          (deleteTarget?.id ?? "the record") +
          " from the catalogue. Linked records may block deletion. Create a backup first if you are unsure."
        }
        confirmLabel="Delete permanently"
        busy={deleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { AnyRecord, DataFile, EntityKey } from "@/types";
import { storage } from "@/lib/storage";
import { invalidateCache } from "@/lib/cache";
import { inputSchemas, formatZodIssues } from "@/lib/validation/schemas";
import { generateId, nowIso, slugify } from "@/lib/utils";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface EntityConfig {
  file: DataFile;
  prefix?: string;
  label: string;
  supportsDuplicate: boolean;
  stock: boolean;
}

export const ENTITY_CONFIG: Record<EntityKey, EntityConfig> = {
  birds: { file: "birds.json", prefix: "BRD", label: "Bird", supportsDuplicate: true, stock: true },
  eggs: { file: "eggs.json", prefix: "EGG", label: "Egg", supportsDuplicate: true, stock: true },
  chicks: { file: "chicks.json", prefix: "CHK", label: "Chick", supportsDuplicate: true, stock: true },
  "kg-sale": { file: "kg-sale.json", prefix: "KG", label: "KG Sale", supportsDuplicate: true, stock: true },
  collections: { file: "collections.json", label: "Collection", supportsDuplicate: false, stock: false },
  categories: { file: "categories.json", label: "Category", supportsDuplicate: false, stock: false },
  sales: { file: "sales.json", prefix: "SALE", label: "Sale", supportsDuplicate: false, stock: false },
};

export function isEntityKey(value: string): value is EntityKey {
  return Object.prototype.hasOwnProperty.call(ENTITY_CONFIG, value);
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body");
  }
}

export function revalidateCatalogue(): void {
  invalidateCache();
  try {
    revalidatePath("/", "layout");
  } catch {
    // Outside a Next.js request (unit tests / scripts) there is no cache to revalidate.
  }
}

function parseInput(entity: EntityKey, input: unknown): Record<string, unknown> {
  const schema = inputSchemas[entity];
  return schema.parse(input) as unknown as Record<string, unknown>;
}

async function readList(entity: EntityKey): Promise<AnyRecord[]> {
  return storage.readData<AnyRecord[]>(ENTITY_CONFIG[entity].file);
}

async function writeList(entity: EntityKey, items: AnyRecord[]): Promise<void> {
  await storage.writeData(ENTITY_CONFIG[entity].file, items);
}

function logActivity(
  action: string,
  entity: EntityKey,
  entityId: string,
  summary: string,
): Promise<unknown> {
  return storage.appendActivity({
    actor: "super-admin",
    action,
    entity,
    entityId,
    summary,
  });
}

export async function listEntities(entity: EntityKey): Promise<AnyRecord[]> {
  return readList(entity);
}

export async function getEntity(entity: EntityKey, id: string): Promise<AnyRecord | null> {
  const list = await readList(entity);
  return list.find((item) => item.id === id) ?? null;
}

export async function createEntity(entity: EntityKey, input: unknown): Promise<AnyRecord> {
  const config = ENTITY_CONFIG[entity];
  const parsed = parseInput(entity, input);
  const list = await readList(entity);
  const now = nowIso();
  let id: string;

  if (entity === "collections") {
    id = slugify(String(parsed.id || (parsed.name as { en?: string })?.en || ""));
    if (!id) throw new ApiError(422, "Collection id or English name is required");
    if (list.some((item) => item.id === id)) throw new ApiError(409, "A collection with this id already exists");
  } else if (entity === "categories") {
    const slug = slugify(String(parsed.slug || parsed.id || (parsed.name as { en?: string })?.en || ""));
    if (!slug) throw new ApiError(422, "Category slug or English name is required");
    id = slugify(String(parsed.id || slug));
    if (list.some((item) => item.id === id)) throw new ApiError(409, "A category with this id already exists");
    parsed.slug = slug;
  } else {
    id = generateId(config.prefix ?? "REC", list.map((item) => item.id));
  }

  const record = {
    ...parsed,
    id,
    createdAt: now,
    updatedAt: now,
    ...(config.stock ? { stockUpdatedAt: now } : {}),
  } as unknown as AnyRecord;

  await writeList(entity, [...list, record]);
  await logActivity("created", entity, id, "Created " + config.label + " " + id);
  revalidateCatalogue();
  return record;
}

export async function updateEntity(
  entity: EntityKey,
  id: string,
  input: unknown,
  partial = false,
): Promise<AnyRecord> {
  const config = ENTITY_CONFIG[entity];
  const list = await readList(entity);
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) throw new ApiError(404, config.label + " not found");
  const existing = list[index] as unknown as Record<string, unknown>;
  const candidate = partial ? { ...existing, ...(input as Record<string, unknown>) } : input;
  const parsed = parseInput(entity, candidate);
  const now = nowIso();
  const stockFields = ["price", "availability", "quantity", "pricePerKg", "minimumWeightKg"];
  const stockChanged = stockFields.some(
    (field) => field in parsed && parsed[field] !== existing[field],
  );

  const next = {
    ...existing,
    ...parsed,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: now,
    ...(config.stock
      ? { stockUpdatedAt: stockChanged ? now : existing.stockUpdatedAt ?? now }
      : {}),
  } as Record<string, unknown>;

  if (entity === "categories") {
    next.slug = (parsed.slug as string | undefined) || (existing.slug as string | undefined) || existing.id;
  }

  const nextList = [...list];
  nextList[index] = next as unknown as AnyRecord;
  await writeList(entity, nextList);

  const publishedChanged = partial && "published" in (input as Record<string, unknown>);
  const action = publishedChanged ? (next.published ? "published" : "unpublished") : "updated";
  const summary = publishedChanged
    ? (next.published ? "Published " : "Unpublished ") + config.label + " " + id
    : "Updated " + config.label + " " + id;
  await logActivity(action, entity, id, summary);
  revalidateCatalogue();
  return next as unknown as AnyRecord;
}

export async function deleteEntity(entity: EntityKey, id: string): Promise<void> {
  const config = ENTITY_CONFIG[entity];
  const list = await readList(entity);
  const target = list.find((item) => item.id === id);
  if (!target) throw new ApiError(404, config.label + " not found");

  if (entity === "birds") {
    const [eggs, chicks, birds] = await Promise.all([
      storage.readData<Array<{ id: string; motherBirdId?: string; fatherBirdId?: string }>>("eggs.json"),
      storage.readData<Array<{ id: string; motherBirdId?: string; fatherBirdId?: string }>>("chicks.json"),
      storage.readData<Array<{ id: string; maleBirdId?: string; femaleBirdId?: string }>>("birds.json"),
    ]);
    const refs = [
      ...eggs.filter((egg) => egg.motherBirdId === id || egg.fatherBirdId === id).map((egg) => egg.id),
      ...chicks.filter((chick) => chick.motherBirdId === id || chick.fatherBirdId === id).map((chick) => chick.id),
      ...birds.filter((bird) => bird.maleBirdId === id || bird.femaleBirdId === id).map((bird) => bird.id),
    ];
    if (refs.length > 0) {
      throw new ApiError(409, "Cannot delete " + id + ": linked to " + refs.join(", ") + ". Remove those links first.");
    }
  }

  if (entity === "collections") {
    const [birds, chicks, kg] = await Promise.all([
      storage.readData<Array<{ id: string; collectionId: string }>>("birds.json"),
      storage.readData<Array<{ id: string; collectionId: string }>>("chicks.json"),
      storage.readData<Array<{ id: string; collectionId: string }>>("kg-sale.json"),
    ]);
    const refs = [
      ...birds.filter((item) => item.collectionId === id).map((item) => item.id),
      ...chicks.filter((item) => item.collectionId === id).map((item) => item.id),
      ...kg.filter((item) => item.collectionId === id).map((item) => item.id),
    ];
    if (refs.length > 0) {
      throw new ApiError(409, "Cannot delete collection " + id + ": used by " + refs.join(", ") + ".");
    }
  }

  if (entity === "categories") {
    const birds = await storage.readData<Array<{ id: string; category: string }>>("birds.json");
    const slug = (target as { slug?: string }).slug;
    const refs = birds.filter((bird) => bird.category === id || (slug ? bird.category === slug : false)).map((bird) => bird.id);
    if (refs.length > 0) {
      throw new ApiError(409, "Cannot delete category " + id + ": used by " + refs.join(", ") + ".");
    }
  }

  await writeList(entity, list.filter((item) => item.id !== id));
  await logActivity("deleted", entity, id, "Deleted " + config.label + " " + id);
  revalidateCatalogue();
}

export async function duplicateEntity(entity: EntityKey, id: string): Promise<AnyRecord> {
  const config = ENTITY_CONFIG[entity];
  if (!config.supportsDuplicate) throw new ApiError(400, config.label + " cannot be duplicated");
  const list = await readList(entity);
  const source = list.find((item) => item.id === id);
  if (!source) throw new ApiError(404, config.label + " not found");
  const now = nowIso();
  const newId = generateId(config.prefix ?? "REC", list.map((item) => item.id));
  const clone = JSON.parse(JSON.stringify(source)) as Record<string, unknown>;
  const name = clone.name as { te: string; en: string };
  clone.id = newId;
  clone.name = { te: name.te + " (కాపీ)", en: name.en + " (Copy)" };
  clone.published = false;
  clone.featured = false;
  clone.createdAt = now;
  clone.updatedAt = now;
  if (config.stock) clone.stockUpdatedAt = now;
  await writeList(entity, [...list, clone as unknown as AnyRecord]);
  await logActivity("duplicated", entity, newId, "Duplicated " + config.label + " " + id + " as " + newId);
  revalidateCatalogue();
  return clone as unknown as AnyRecord;
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Validation failed", details: formatZodIssues(error) },
      { status: 422 },
    );
  }
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error("[api] unexpected error", error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import type { Activity, BackupMeta, DataFile, MediaItem } from "@/types";
import { cacheKey, getCached, invalidateCache, setCached } from "@/lib/cache";
import { generateId, nowIso, slugify } from "@/lib/utils";
import type { StorageAdapter } from "./types";

const DATA_DIR = process.env.PPK_DATA_DIR || path.join(process.cwd(), "data");
const PUBLIC_DIR = process.env.PPK_PUBLIC_DIR || path.join(process.cwd(), "public");
const UPLOAD_DIR = process.env.PPK_UPLOAD_DIR || path.join(PUBLIC_DIR, "uploads");
const SEED_IMAGE_DIR = path.join(PUBLIC_DIR, "images");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const BACKUP_FILES: DataFile[] = [
  "settings.json",
  "collections.json",
  "categories.json",
  "birds.json",
  "eggs.json",
  "chicks.json",
  "kg-sale.json",
  "sales.json",
  "activity.json",
];
const IMAGE_EXTENSIONS = new Set([".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

function dataPath(file: DataFile): string {
  return path.join(DATA_DIR, file);
}

function cacheId(file: DataFile): string {
  return cacheKey("local", file);
}

async function readRaw<T>(file: DataFile): Promise<T> {
  const raw = await fs.readFile(dataPath(file), "utf8");
  return JSON.parse(raw) as T;
}

async function writeRawUnlocked<T>(file: DataFile, data: T): Promise<void> {
  await ensureDir(DATA_DIR);
  const target = dataPath(file);
  const temp = target + "." + process.pid + "." + Date.now() + ".tmp";
  await fs.writeFile(temp, JSON.stringify(data, null, 2) + "\n", "utf8");
  try {
    await fs.rename(temp, target);
  } catch {
    await fs.copyFile(temp, target);
    await fs.unlink(temp).catch(() => undefined);
  }
  invalidateCache("local:");
}

async function walkFiles(dir: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const nested = await Promise.all(
      entries.map(async (entry) => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return walkFiles(full);
        return [full];
      }),
    );
    return nested.flat();
  } catch {
    return [];
  }
}

function toPublicPath(filePath: string): string {
  return "/" + path.relative(PUBLIC_DIR, filePath).split(path.sep).join("/");
}

function sanitizeFolder(folder: string): string {
  return slugify(folder) || "catalogue";
}

export const localStorage: StorageAdapter = {
  mode: "local",

  async readData<T>(file: DataFile): Promise<T> {
    const key = cacheId(file);
    const cached = getCached<T>(key);
    if (cached !== undefined) return cached;
    try {
      const data = await readRaw<T>(file);
      setCached(key, data, 2_000);
      return data;
    } catch (error) {
      if (file === "activity.json" || file === "sales.json") return [] as T;
      throw error;
    }
  },

  async writeData<T>(file: DataFile, data: T): Promise<void> {
    await enqueue(async () => {
      await writeRawUnlocked(file, data);
    });
  },

  async mutateData<T>(file: DataFile, mutator: (current: T) => T | Promise<T>): Promise<T> {
    return enqueue(async () => {
      const current = await readRaw<T>(file);
      const next = await mutator(current);
      await writeRawUnlocked(file, next);
      return next;
    });
  },

  async appendActivity(entry: Omit<Activity, "id" | "at">): Promise<Activity> {
    let created: Activity | null = null;
    await enqueue(async () => {
      let current: Activity[] = [];
      try {
        current = await readRaw<Activity[]>("activity.json");
      } catch {
        current = [];
      }
      const record: Activity = {
        id: generateId("ACT", current.map((item) => item.id)),
        at: nowIso(),
        ...entry,
      };
      const next = [...current, record].slice(-500);
      await writeRawUnlocked("activity.json", next);
      created = record;
    });
    return created as unknown as Activity;
  },

  async listBackups(): Promise<BackupMeta[]> {
    try {
      const entries = await fs.readdir(BACKUP_DIR);
      const metas = await Promise.all(
        entries
          .filter((name) => name.endsWith(".json"))
          .map(async (name) => {
            try {
              const raw = await fs.readFile(path.join(BACKUP_DIR, name), "utf8");
              const parsed = JSON.parse(raw) as { meta?: BackupMeta };
              return parsed.meta ?? null;
            } catch {
              return null;
            }
          }),
      );
      return metas
        .filter((meta): meta is BackupMeta => Boolean(meta))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch {
      return [];
    }
  },

  async createBackup(label = "Manual backup"): Promise<BackupMeta> {
    const data: Partial<Record<DataFile, unknown>> = {};
    for (const file of BACKUP_FILES) {
      try {
        data[file] = await readRaw(file);
      } catch {
        data[file] = file === "activity.json" || file === "sales.json" ? [] : null;
      }
    }
    const createdAt = nowIso();
    const id = "backup-" + createdAt.replace(/[:.]/g, "-");
    const counts: Record<string, number> = {};
    for (const key of ["birds", "eggs", "chicks", "kg-sale", "collections", "categories", "sales"] as const) {
      const value = data[(key + ".json") as DataFile];
      counts[key] = Array.isArray(value) ? value.length : 0;
    }
    const meta: BackupMeta = { id, createdAt, label, counts };
    await ensureDir(BACKUP_DIR);
    await fs.writeFile(path.join(BACKUP_DIR, id + ".json"), JSON.stringify({ meta, data }, null, 2) + "\n", "utf8");
    return meta;
  },

  async restoreBackup(id: string): Promise<void> {
    if (!/^backup-[0-9A-Za-z-]+$/.test(id)) throw new Error("Invalid backup id");
    const raw = await fs.readFile(path.join(BACKUP_DIR, id + ".json"), "utf8");
    const parsed = JSON.parse(raw) as { meta: BackupMeta; data: Partial<Record<DataFile, unknown>> };
    await enqueue(async () => {
      for (const file of BACKUP_FILES) {
        const value = parsed.data[file];
        if (value !== null && value !== undefined) {
          await writeRawUnlocked(file, value);
        }
      }
    });
    await this.appendActivity({
      actor: "super-admin",
      action: "restored",
      entity: "backup",
      entityId: id,
      summary: "Restored catalogue from backup " + id,
    });
  },

  async saveImage(file: File, folder = "catalogue"): Promise<{ path: string; name: string; size: number }> {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      throw new Error("Unsupported image type. Use JPEG, PNG, WebP or AVIF.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Image is larger than 8 MB.");
    }
    const input = Buffer.from(await file.arrayBuffer());
    const output = await sharp(input)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    const safeFolder = sanitizeFolder(folder);
    const name = Date.now() + "-" + randomBytes(4).toString("hex") + ".webp";
    const relative = safeFolder + "/" + name;
    const target = path.join(UPLOAD_DIR, safeFolder, name);
    await ensureDir(path.dirname(target));
    await fs.writeFile(target, output);
    return { path: "/uploads/" + relative, name, size: output.length };
  },

  async deleteImage(publicPath: string): Promise<void> {
    if (!publicPath.startsWith("/uploads/")) {
      throw new Error("Only uploaded images can be deleted from the media library.");
    }
    const relative = publicPath.replace(/^\/uploads\//, "");
    const target = path.resolve(UPLOAD_DIR, relative);
    const root = path.resolve(UPLOAD_DIR);
    if (!target.startsWith(root + path.sep) && target !== root) {
      throw new Error("Invalid image path.");
    }
    await fs.unlink(target).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  },

  async listImages(): Promise<MediaItem[]> {
    const [seedFiles, uploadFiles] = await Promise.all([walkFiles(SEED_IMAGE_DIR), walkFiles(UPLOAD_DIR)]);
    const items: MediaItem[] = [];
    for (const file of [...seedFiles, ...uploadFiles]) {
      const ext = path.extname(file).toLowerCase();
      if (!IMAGE_EXTENSIONS.has(ext)) continue;
      const stat = await fs.stat(file);
      const publicPath = toPublicPath(file);
      items.push({
        path: publicPath,
        name: path.basename(file),
        folder: path.dirname(publicPath).replace(/^\//, ""),
        size: stat.size,
        updatedAt: stat.mtime.toISOString(),
        source: publicPath.startsWith("/uploads/") ? "upload" : "seed",
      });
    }
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
};

import { randomBytes } from "node:crypto";
import sharp from "sharp";
import type { Activity, BackupMeta, DataFile, MediaItem } from "@/types";
import { cacheKey, getCached, invalidateCache, setCached } from "@/lib/cache";
import { generateId, nowIso, slugify } from "@/lib/utils";
import type { StorageAdapter } from "./types";

const OWNER = process.env.GITHUB_OWNER || "";
const REPO = process.env.GITHUB_REPO || "";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const TOKEN = process.env.GITHUB_TOKEN || "";
const API = "https://api.github.com";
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
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

class GitHubError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function assertConfig(): void {
  if (!OWNER || !REPO || !TOKEN) {
    throw new Error("GitHub storage requires GITHUB_OWNER, GITHUB_REPO and GITHUB_TOKEN.");
  }
}

async function gh(path: string, init: RequestInit = {}): Promise<Response> {
  assertConfig();
  return fetch(API + path, {
    ...init,
    headers: {
      Authorization: "Bearer " + TOKEN,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "palle-pandhem-kodi",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

async function getFile(path: string): Promise<{ content: string; sha: string } | null> {
  const res = await gh("/repos/" + OWNER + "/" + REPO + "/contents/" + path + "?ref=" + encodeURIComponent(BRANCH));
  if (res.status === 404) return null;
  if (!res.ok) throw new GitHubError("GitHub read failed: " + res.status, res.status);
  const json = (await res.json()) as { content?: string; sha?: string; type?: string };
  if (!json.content || !json.sha || json.type === "dir") return null;
  return { content: Buffer.from(json.content.replace(/\n/g, ""), "base64").toString("utf8"), sha: json.sha };
}

async function putFile(path: string, base64: string, message: string, sha?: string): Promise<void> {
  const res = await gh("/repos/" + OWNER + "/" + REPO + "/contents/" + path, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: base64,
      branch: BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new GitHubError("GitHub write failed: " + res.status + " " + text.slice(0, 200), res.status);
  }
}

async function deleteFile(path: string, sha: string, message: string): Promise<void> {
  const res = await gh("/repos/" + OWNER + "/" + REPO + "/contents/" + path, {
    method: "DELETE",
    body: JSON.stringify({ message, sha, branch: BRANCH }),
  });
  if (!res.ok && res.status !== 404) {
    throw new GitHubError("GitHub delete failed: " + res.status, res.status);
  }
}

async function putJson(file: DataFile, data: unknown, message: string): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const existing = await getFile("data/" + file);
    try {
      await putFile(
        "data/" + file,
        Buffer.from(JSON.stringify(data, null, 2) + "\n", "utf8").toString("base64"),
        message,
        existing?.sha,
      );
      invalidateCache("github:");
      return;
    } catch (error) {
      if (error instanceof GitHubError && (error.status === 409 || error.status === 422) && attempt < 3) continue;
      throw error;
    }
  }
}

function cacheId(file: DataFile): string {
  return cacheKey("github", file);
}

function rawUrl(repoPath: string): string {
  return "https://raw.githubusercontent.com/" + OWNER + "/" + REPO + "/" + BRANCH + "/" + repoPath;
}

function repoPathFromPublic(publicPath: string): string | null {
  if (publicPath.startsWith("/uploads/") || publicPath.startsWith("/images/")) {
    return "public" + publicPath;
  }
  const marker = "/" + BRANCH + "/public/";
  const index = publicPath.indexOf(marker);
  if (index >= 0) return publicPath.slice(index + marker.length - "public/".length);
  return null;
}

export const githubStorage: StorageAdapter = {
  mode: "github",

  async readData<T>(file: DataFile): Promise<T> {
    const key = cacheId(file);
    const cached = getCached<T>(key);
    if (cached !== undefined) return cached;
    const existing = await getFile("data/" + file);
    if (!existing) {
      if (file === "activity.json" || file === "sales.json") return [] as T;
      throw new Error("Missing data file in GitHub: data/" + file);
    }
    const data = JSON.parse(existing.content) as T;
    setCached(key, data, 15_000);
    return data;
  },

  async writeData<T>(file: DataFile, data: T): Promise<void> {
    await putJson(file, data, "chore(data): update " + file);
  },

  async mutateData<T>(file: DataFile, mutator: (current: T) => T | Promise<T>): Promise<T> {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const existing = await getFile("data/" + file);
      const current = existing
        ? (JSON.parse(existing.content) as T)
        : ((file === "activity.json" || file === "sales.json" ? [] : null) as T);
      const next = await mutator(current);
      try {
        await putFile(
          "data/" + file,
          Buffer.from(JSON.stringify(next, null, 2) + "\n", "utf8").toString("base64"),
          "chore(data): update " + file,
          existing?.sha,
        );
        invalidateCache("github:");
        return next;
      } catch (error) {
        if (error instanceof GitHubError && (error.status === 409 || error.status === 422) && attempt < 3) continue;
        throw error;
      }
    }
    throw new Error("Could not save " + file + " after several conflict retries.");
  },

  async appendActivity(entry: Omit<Activity, "id" | "at">): Promise<Activity> {
    let created: Activity | null = null;
    await this.mutateData<Activity[]>("activity.json", (current) => {
      const list = Array.isArray(current) ? current : [];
      created = { id: generateId("ACT", list.map((item) => item.id)), at: nowIso(), ...entry };
      return [...list, created].slice(-500);
    });
    return created as unknown as Activity;
  },

  async listBackups(): Promise<BackupMeta[]> {
    const res = await gh("/repos/" + OWNER + "/" + REPO + "/contents/data/backups?ref=" + encodeURIComponent(BRANCH));
    if (res.status === 404) return [];
    if (!res.ok) throw new GitHubError("GitHub backup list failed: " + res.status, res.status);
    const files = (await res.json()) as Array<{ name: string; type: string }>;
    const metas: BackupMeta[] = [];
    for (const file of files) {
      if (file.type !== "file" || !file.name.endsWith(".json")) continue;
      const existing = await getFile("data/backups/" + file.name);
      if (!existing) continue;
      try {
        const parsed = JSON.parse(existing.content) as { meta?: BackupMeta };
        if (parsed.meta) metas.push(parsed.meta);
      } catch {
        // skip malformed backup
      }
    }
    return metas.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createBackup(label = "Manual backup"): Promise<BackupMeta> {
    const data: Partial<Record<DataFile, unknown>> = {};
    for (const file of BACKUP_FILES) {
      const existing = await getFile("data/" + file);
      data[file] = existing
        ? JSON.parse(existing.content)
        : file === "activity.json" || file === "sales.json"
          ? []
          : null;
    }
    const createdAt = nowIso();
    const id = "backup-" + createdAt.replace(/[:.]/g, "-");
    const counts: Record<string, number> = {};
    for (const key of ["birds", "eggs", "chicks", "kg-sale", "collections", "categories", "sales"] as const) {
      const value = data[(key + ".json") as DataFile];
      counts[key] = Array.isArray(value) ? value.length : 0;
    }
    const meta: BackupMeta = { id, createdAt, label, counts };
    await putFile(
      "data/backups/" + id + ".json",
      Buffer.from(JSON.stringify({ meta, data }, null, 2) + "\n", "utf8").toString("base64"),
      "chore(backup): " + label,
    );
    return meta;
  },

  async restoreBackup(id: string): Promise<void> {
    if (!/^backup-[0-9A-Za-z-]+$/.test(id)) throw new Error("Invalid backup id");
    const existing = await getFile("data/backups/" + id + ".json");
    if (!existing) throw new Error("Backup not found");
    const parsed = JSON.parse(existing.content) as { meta: BackupMeta; data: Partial<Record<DataFile, unknown>> };
    for (const file of BACKUP_FILES) {
      const value = parsed.data[file];
      if (value !== null && value !== undefined) await putJson(file, value, "chore(restore): " + id);
    }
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
    if (!allowed.includes(file.type)) throw new Error("Unsupported image type. Use JPEG, PNG, WebP or AVIF.");
    if (file.size > MAX_IMAGE_BYTES) throw new Error("Image is larger than 8 MB.");
    const input = Buffer.from(await file.arrayBuffer());
    const output = await sharp(input)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    const safeFolder = slugify(folder) || "catalogue";
    const name = Date.now() + "-" + randomBytes(4).toString("hex") + ".webp";
    const repoPath = "public/uploads/" + safeFolder + "/" + name;
    await putFile(repoPath, output.toString("base64"), "chore(media): upload " + name);
    return { path: rawUrl(repoPath), name, size: output.length };
  },

  async deleteImage(publicPath: string): Promise<void> {
    const repoPath = repoPathFromPublic(publicPath);
    if (!repoPath || !repoPath.startsWith("public/uploads/")) {
      throw new Error("Only uploaded images can be deleted from the media library.");
    }
    const existing = await getFile(repoPath);
    if (!existing) return;
    await deleteFile(repoPath, existing.sha, "chore(media): delete " + repoPath);
  },

  async listImages(): Promise<MediaItem[]> {
    const res = await gh("/repos/" + OWNER + "/" + REPO + "/git/trees/" + encodeURIComponent(BRANCH) + "?recursive=1");
    if (!res.ok) throw new GitHubError("GitHub tree failed: " + res.status, res.status);
    const json = (await res.json()) as { tree?: Array<{ path: string; type: string; size?: number }> };
    const items: MediaItem[] = [];
    for (const entry of json.tree ?? []) {
      if (entry.type !== "blob") continue;
      if (!entry.path.startsWith("public/images/") && !entry.path.startsWith("public/uploads/")) continue;
      const publicPath = "/" + entry.path.replace(/^public\//, "");
      items.push({
        path: publicPath,
        name: publicPath.split("/").pop() ?? publicPath,
        folder: publicPath.split("/").slice(1, -1).join("/"),
        size: entry.size ?? 0,
        updatedAt: nowIso(),
        source: publicPath.startsWith("/uploads/") ? "upload" : "seed",
      });
    }
    return items;
  },
};

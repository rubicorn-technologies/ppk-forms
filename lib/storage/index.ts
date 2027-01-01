import { localStorage } from "./local";
import { githubStorage } from "./github";
import type { StorageAdapter } from "./types";

export const storage: StorageAdapter =
  process.env.STORAGE_DRIVER === "github" ? githubStorage : localStorage;

export function getStorageMode(): "local" | "github" {
  return storage.mode;
}

export type { StorageAdapter } from "./types";

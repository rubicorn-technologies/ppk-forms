import type { Activity, BackupMeta, DataFile, MediaItem } from "@/types";

export interface StorageAdapter {
  mode: "local" | "github";
  readData<T>(file: DataFile): Promise<T>;
  writeData<T>(file: DataFile, data: T): Promise<void>;
  mutateData<T>(file: DataFile, mutator: (current: T) => T | Promise<T>): Promise<T>;
  appendActivity(entry: Omit<Activity, "id" | "at">): Promise<Activity>;
  listBackups(): Promise<BackupMeta[]>;
  createBackup(label?: string): Promise<BackupMeta>;
  restoreBackup(id: string): Promise<void>;
  saveImage(file: File, folder?: string): Promise<{ path: string; name: string; size: number }>;
  deleteImage(publicPath: string): Promise<void>;
  listImages(): Promise<MediaItem[]>;
}

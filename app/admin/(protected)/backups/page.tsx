import { BackupsPanel } from "@/components/admin/BackupsPanel";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function AdminBackupsPage() {
  const backups = await storage.listBackups();
  return <BackupsPanel initialBackups={backups} />;
}

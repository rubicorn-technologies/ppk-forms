import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const items = await storage.listImages();
  return <MediaLibrary initialItems={items} />;
}

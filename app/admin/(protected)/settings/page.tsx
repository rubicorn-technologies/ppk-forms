import { SettingsForm } from "@/components/admin/SettingsForm";
import { getAdminCatalogue } from "@/lib/catalogue/service";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const data = await getAdminCatalogue();
  return <SettingsForm initialSettings={data.settings} />;
}

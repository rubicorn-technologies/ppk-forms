import { EntityManager } from "@/components/admin/EntityManager";
import { ENTITY_UI } from "@/lib/admin/config";
import { getAdminCatalogue } from "@/lib/catalogue/service";

export const dynamic = "force-dynamic";

export default async function AdminEggsPage() {
  const data = await getAdminCatalogue();
  return (
    <EntityManager
      entity="eggs"
      config={ENTITY_UI.eggs}
      initialItems={data.eggs}
      collections={data.collections}
      birds={data.birds.map(({ id, name, category }) => ({ id, name, category }))}
      categories={data.categories}
    />
  );
}

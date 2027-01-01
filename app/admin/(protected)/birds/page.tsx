import { EntityManager } from "@/components/admin/EntityManager";
import { ENTITY_UI } from "@/lib/admin/config";
import { getAdminCatalogue } from "@/lib/catalogue/service";

export const dynamic = "force-dynamic";

export default async function AdminBirdsPage() {
  const data = await getAdminCatalogue();
  return (
    <EntityManager
      entity="birds"
      config={ENTITY_UI.birds}
      initialItems={data.birds}
      collections={data.collections}
      birds={data.birds.map(({ id, name, category }) => ({ id, name, category }))}
      categories={data.categories}
    />
  );
}

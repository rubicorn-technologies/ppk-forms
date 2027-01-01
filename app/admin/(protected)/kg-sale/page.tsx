import { EntityManager } from "@/components/admin/EntityManager";
import { ENTITY_UI } from "@/lib/admin/config";
import { getAdminCatalogue } from "@/lib/catalogue/service";

export const dynamic = "force-dynamic";

export default async function AdminKgSalePage() {
  const data = await getAdminCatalogue();
  return (
    <EntityManager
      entity="kg-sale"
      config={ENTITY_UI["kg-sale"]}
      initialItems={data.kg}
      collections={data.collections}
      birds={data.birds.map(({ id, name, category }) => ({ id, name, category }))}
      categories={data.categories}
    />
  );
}

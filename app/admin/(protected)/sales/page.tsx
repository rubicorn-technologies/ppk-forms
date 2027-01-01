import { SalesManager, type CatalogueOption } from "@/components/admin/SalesManager";
import { getAdminCatalogue } from "@/lib/catalogue/service";
import { istDateKey } from "@/lib/catalogue/overview";

export const dynamic = "force-dynamic";

export default async function AdminSalesPage() {
  const data = await getAdminCatalogue();
  const catalogue: CatalogueOption[] = [
    ...data.birds.map((bird) => ({
      id: bird.id,
      type: "bird" as const,
      name: bird.name.en,
      price: bird.price,
      unit: bird.category === "breeder" ? "pair" : "bird",
    })),
    ...data.eggs.map((egg) => ({
      id: egg.id,
      type: "egg" as const,
      name: egg.name.en,
      price: egg.price,
      unit: egg.priceUnit,
    })),
    ...data.chicks.map((chick) => ({
      id: chick.id,
      type: "chick" as const,
      name: chick.name.en,
      price: chick.price,
      unit: "chick",
    })),
    ...data.kg.map((item) => ({
      id: item.id,
      type: "kg-sale" as const,
      name: item.name.en,
      price: item.pricePerKg,
      unit: "kg",
    })),
  ];
  return <SalesManager initialSales={data.sales} catalogue={catalogue} today={istDateKey(new Date())} />;
}

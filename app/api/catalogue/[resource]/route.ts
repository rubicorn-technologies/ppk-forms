import { NextRequest, NextResponse } from "next/server";
import { getPublicCatalogue } from "@/lib/catalogue/service";
import { filterBirds, filterChicksByAge } from "@/lib/catalogue/queries";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> },
) {
  const { resource } = await context.params;
  const data = await getPublicCatalogue();
  const params = request.nextUrl.searchParams;

  switch (resource) {
    case "birds": {
      const items = filterBirds(data.birds, {
        collectionId: params.get("collection") || undefined,
        category: params.get("category") || undefined,
        featured: params.get("featured") === "true" ? true : undefined,
      });
      return NextResponse.json({ items });
    }
    case "eggs": {
      const eggType = params.get("type");
      const items = eggType ? data.eggs.filter((egg) => egg.eggType === eggType) : data.eggs;
      return NextResponse.json({ items });
    }
    case "chicks": {
      const collectionId = params.get("collection");
      const age = params.get("age");
      let items = collectionId ? data.chicks.filter((chick) => chick.collectionId === collectionId) : data.chicks;
      items = filterChicksByAge(items, age);
      return NextResponse.json({ items });
    }
    case "kg-sale": {
      const collectionId = params.get("collection");
      const saleType = params.get("saleType");
      const items = data.kg.filter(
        (item) =>
          (!collectionId || item.collectionId === collectionId) &&
          (!saleType || item.saleType === saleType),
      );
      return NextResponse.json({ items });
    }
    case "collections":
      return NextResponse.json({ items: data.collections });
    case "categories":
      return NextResponse.json({ items: data.categories });
    case "settings":
      return NextResponse.json({ settings: data.settings });
    default:
      return NextResponse.json({ error: "Unknown catalogue resource" }, { status: 404 });
  }
}

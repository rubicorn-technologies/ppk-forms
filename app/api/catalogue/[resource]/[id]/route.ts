import { NextRequest, NextResponse } from "next/server";
import { getPublicCatalogue } from "@/lib/catalogue/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ resource: string; id: string }> },
) {
  const { resource, id } = await context.params;
  const data = await getPublicCatalogue();
  let item: unknown = undefined;
  if (resource === "birds") item = data.birds.find((entry) => entry.id === id);
  else if (resource === "eggs") item = data.eggs.find((entry) => entry.id === id);
  else if (resource === "chicks") item = data.chicks.find((entry) => entry.id === id);
  else if (resource === "kg-sale") item = data.kg.find((entry) => entry.id === id);
  else return NextResponse.json({ error: "Unknown catalogue resource" }, { status: 404 });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item });
}

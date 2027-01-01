import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import {
  createEntity,
  handleApiError,
  isEntityKey,
  listEntities,
  readJsonBody,
} from "@/lib/api/crud";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ entity: string }> },
) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  const { entity } = await context.params;
  if (!isEntityKey(entity)) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  try {
    const items = await listEntities(entity);
    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ entity: string }> },
) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  const { entity } = await context.params;
  if (!isEntityKey(entity)) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  try {
    const body = await readJsonBody(request);
    const item = await createEntity(entity, body);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

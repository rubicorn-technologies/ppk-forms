import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import {
  deleteEntity,
  getEntity,
  handleApiError,
  isEntityKey,
  readJsonBody,
  updateEntity,
} from "@/lib/api/crud";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ entity: string; id: string }> };

export async function GET(request: NextRequest, context: Context) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  const { entity, id } = await context.params;
  if (!isEntityKey(entity)) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  try {
    const item = await getEntity(entity, id);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest, context: Context) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  const { entity, id } = await context.params;
  if (!isEntityKey(entity)) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  try {
    const body = await readJsonBody(request);
    const item = await updateEntity(entity, id, body, false);
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  const { entity, id } = await context.params;
  if (!isEntityKey(entity)) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  try {
    const body = await readJsonBody(request);
    const item = await updateEntity(entity, id, body, true);
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  const { entity, id } = await context.params;
  if (!isEntityKey(entity)) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  try {
    await deleteEntity(entity, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}

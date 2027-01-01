import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { duplicateEntity, handleApiError, isEntityKey } from "@/lib/api/crud";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ entity: string; id: string }> },
) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  const { entity, id } = await context.params;
  if (!isEntityKey(entity)) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
  try {
    const item = await duplicateEntity(entity, id);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

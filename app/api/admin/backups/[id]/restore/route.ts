import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { handleApiError, revalidateCatalogue } from "@/lib/api/crud";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const { id } = await context.params;
    await storage.restoreBackup(id);
    revalidateCatalogue();
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && !("status" in error)) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return handleApiError(error);
  }
}

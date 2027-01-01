import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { handleApiError, readJsonBody } from "@/lib/api/crud";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const items = await storage.listBackups();
    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const body = (await readJsonBody(request)) as { label?: unknown };
    const label = typeof body.label === "string" && body.label.trim() ? body.label.trim().slice(0, 80) : "Manual backup";
    const backup = await storage.createBackup(label);
    await storage.appendActivity({
      actor: "super-admin",
      action: "backup",
      entity: "backup",
      entityId: backup.id,
      summary: "Created backup " + backup.id,
    });
    return NextResponse.json({ backup }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

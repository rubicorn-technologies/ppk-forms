import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { handleApiError, readJsonBody, revalidateCatalogue } from "@/lib/api/crud";
import { storage } from "@/lib/storage";
import { settingsSchema } from "@/lib/validation/schemas";
import type { Settings } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const settings = await storage.readData<Settings>("settings.json");
    return NextResponse.json({ settings });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const body = await readJsonBody(request);
    const parsed = settingsSchema.parse(body) as Settings;
    await storage.writeData("settings.json", parsed);
    await storage.appendActivity({
      actor: "super-admin",
      action: "updated",
      entity: "settings",
      entityId: "settings",
      summary: "Updated business settings",
    });
    revalidateCatalogue();
    return NextResponse.json({ settings: parsed });
  } catch (error) {
    return handleApiError(error);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { ApiError, handleApiError } from "@/lib/api/crud";
import { storage } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const items = await storage.listImages();
    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new ApiError(400, "No image file was provided.");
    const folder = typeof form.get("folder") === "string" ? String(form.get("folder")) : "catalogue";
    const saved = await storage.saveImage(file, folder);
    await storage.appendActivity({
      actor: "super-admin",
      action: "uploaded",
      entity: "media",
      entityId: saved.name,
      summary: "Uploaded image " + saved.name,
    });
    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && !(error instanceof ApiError)) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const publicPath = request.nextUrl.searchParams.get("path") || "";
    if (!publicPath) throw new ApiError(400, "Image path is required.");
    await storage.deleteImage(publicPath);
    await storage.appendActivity({
      actor: "super-admin",
      action: "deleted",
      entity: "media",
      entityId: publicPath,
      summary: "Deleted image " + publicPath,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && !(error instanceof ApiError)) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }
    return handleApiError(error);
  }
}

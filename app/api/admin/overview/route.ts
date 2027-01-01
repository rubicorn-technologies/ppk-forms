import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { handleApiError } from "@/lib/api/crud";
import { getAdminCatalogue } from "@/lib/catalogue/service";
import { buildOverview } from "@/lib/catalogue/overview";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const data = await getAdminCatalogue();
    return NextResponse.json({ overview: buildOverview(data) });
  } catch (error) {
    return handleApiError(error);
  }
}

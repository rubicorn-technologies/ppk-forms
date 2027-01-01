import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guard";
import { handleApiError } from "@/lib/api/crud";
import { getActivity } from "@/lib/catalogue/service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (!auth.session) return auth.response as NextResponse;
  try {
    const items = await getActivity();
    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error);
  }
}

import { NextResponse } from "next/server";
import { getStorageMode } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "palle-pandhem-kodi",
    storage: getStorageMode(),
    time: new Date().toISOString(),
  });
}

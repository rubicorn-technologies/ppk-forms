import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale } from "@/lib/i18n/config";

export default async function RootPage() {
  const store = await cookies();
  const saved = store.get("pnk_locale")?.value || "";
  redirect("/" + (isLocale(saved) ? saved : defaultLocale));
}

import { getSession } from "@/lib/auth/session";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  const { error } = await searchParams;
  const errorCode = typeof error === "string" ? error : undefined;
  // Always render the sign-in page so a signed-in admin can see who they are
  // and switch accounts; a failed sign-in never bounces back into /admin.
  return <LoginForm errorCode={errorCode} sessionEmail={session?.email} />;
}

"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, LogOut, ShieldAlert, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/shared/Logo";

const ERROR_MESSAGES: Record<string, string> = {
  config: "Google sign-in is not configured on the server yet. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and ADMIN_EMAILS.",
  denied: "Google sign-in was cancelled.",
  state: "Sign-in session expired. Please try again.",
  verify: "Google sign-in could not be verified. Please try again.",
  exchange: "Google sign-in failed. Please try again.",
  google: "Google sign-in failed. Please try again.",
  not_allowed: "You don't have access. Only the registered admin Google accounts can sign in.",
  throttled: "Too many attempts. Please try again in a few minutes.",
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.94H1.3v3.09A11.99 11.99 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.3A7.2 7.2 0 0 1 4.92 12c0-.8.14-1.57.38-2.3V6.61H1.3A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.3 5.39l4-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.3 6.61l4 3.09C6.24 6.87 8.88 4.76 12 4.76z"
      />
    </svg>
  );
}

export function LoginForm({
  errorCode,
  sessionEmail,
  deniedEmail,
}: {
  errorCode?: string;
  sessionEmail?: string;
  deniedEmail?: string;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const error = errorCode ? ERROR_MESSAGES[errorCode] || "Could not sign in. Please try again." : "";

  const signOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
    } catch {
      setSigningOut(false);
    }
  };

  return (
    <div className="bg-paper relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-kolam opacity-30 [mask-image:radial-gradient(circle_at_center,black,transparent_75%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 bottom-10 size-80 rounded-full bg-green/10 blur-3xl" aria-hidden="true" />

      <div className="relative w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Logo locale="en" href="/te" />
          <Link href="/te" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/50 transition hover:text-green">
            <ArrowLeft className="size-3.5" />
            Website
          </Link>
        </div>

        <div className="animate-fade-up rounded-[2rem] border border-ink/10 bg-cream p-6 shadow-lift sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="grid size-24 place-items-center overflow-hidden rounded-[1.75rem] bg-[#FEF8E9] p-1.5 shadow-soft ring-2 ring-gold/60">
              <Image src="/logo.webp" alt="Palle Pandhem Kodi Farm" width={88} height={88} unoptimized priority className="size-full object-contain" />
            </span>
            <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-ink">Admin sign in</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink/55">
              Use your Google account to manage the Palle Pandhem Kodi catalogue.
            </p>
          </div>

          {sessionEmail && !error && (
            <div className="mt-6 rounded-xl border border-green/15 bg-green/5 px-3.5 py-3 text-xs leading-relaxed text-ink/70">
              <p className="font-semibold text-ink">Signed in as {sessionEmail}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full bg-green px-3 py-1.5 text-[11px] font-semibold text-cream transition hover:bg-green/90"
                >
                  Continue to admin
                  <ArrowRight className="size-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  disabled={signingOut}
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 text-[11px] font-semibold text-ink/70 transition hover:border-ink/30 hover:text-ink disabled:opacity-50"
                >
                  <LogOut className="size-3" />
                  {signingOut ? "Signing out..." : "Sign out to switch account"}
                </button>
              </div>
            </div>
          )}

          {error &&
            (errorCode === "not_allowed" ? (
              <div
                role="alert"
                className="animate-fade-in mt-6 rounded-xl border border-red/25 bg-red/8 px-4 py-3 text-xs leading-relaxed text-ink/75"
              >
                <p className="flex items-center gap-2 text-sm font-bold text-red">
                  <ShieldAlert className="size-4 shrink-0" />
                  You don&apos;t have access
                </p>
                <p className="mt-1.5">
                  {deniedEmail ? (
                    <>
                      <span className="font-semibold text-ink">{deniedEmail}</span> is not a registered admin
                      account.{" "}
                    </>
                  ) : null}
                  Only the registered admin Google accounts can sign in to this admin.
                </p>
              </div>
            ) : (
              <p
                role="alert"
                className="animate-fade-in mt-6 rounded-xl border border-ink/10 bg-ink/5 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-ink/75"
              >
                {error}
              </p>
            ))}

          <form action="/api/auth/google" method="get" className="mt-7">
            <button
              type="submit"
              className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-ink/15 bg-cream px-5 text-sm font-semibold text-ink shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-green/40 hover:shadow-lift active:translate-y-0"
            >
              <GoogleIcon />
              Continue with Google
            </button>
          </form>

          <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-ink/40">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-gold" />
            Only the registered admin Google accounts can sign in. Sessions expire after 8 hours.
          </p>
        </div>
      </div>
    </div>
  );
}

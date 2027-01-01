"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/shared/Logo";

const ERROR_MESSAGES: Record<string, string> = {
  config: "Google sign-in is not configured on the server yet. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and ADMIN_EMAILS.",
  denied: "Google sign-in was cancelled.",
  state: "Sign-in session expired. Please try again.",
  verify: "Google sign-in could not be verified. Please try again.",
  exchange: "Google sign-in failed. Please try again.",
  google: "Google sign-in failed. Please try again.",
  not_allowed: "This Google account is not allowed to access the admin. Ask the owner to add it to ADMIN_EMAILS.",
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

export function LoginForm({ errorCode, redirectUri }: { errorCode?: string; redirectUri?: string }) {
  const error = errorCode ? ERROR_MESSAGES[errorCode] || "Could not sign in. Please try again." : "";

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

          {error && (
            <p role="alert" className="animate-fade-in mt-6 rounded-xl border border-ink/10 bg-ink/5 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-ink/75">
              {error}
            </p>
          )}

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

          {redirectUri && (
            <details className="mt-4 rounded-xl border border-ink/10 bg-cream px-3.5 py-2.5 text-[11px] leading-relaxed text-ink/55">
              <summary className="cursor-pointer select-none font-semibold text-ink/65">Sign-in help</summary>
              <p className="mt-2">
                If Google shows <strong>redirect_uri_mismatch</strong>, add this exact Authorized redirect URI in Google Cloud Console → APIs &amp; Services → Credentials → your OAuth client:
              </p>
              <code className="mt-1.5 block break-all rounded-lg bg-ink/5 px-2 py-1.5 font-mono text-[10px] text-ink/75">
                {redirectUri}
              </code>
              <p className="mt-2">
                If Google says the app is blocked, add your Gmail as a test user on the OAuth consent screen (or publish the app).
              </p>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

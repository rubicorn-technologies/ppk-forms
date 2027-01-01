"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/shared/Logo";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password) {
      setError("Please enter the admin password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        remainingAttempts?: number;
        retryAfterSeconds?: number;
      };
      if (!response.ok) {
        if (response.status === 429) {
          setError("Too many attempts. Try again in " + Math.ceil((result.retryAfterSeconds ?? 60) / 60) + " minute(s).");
        } else if (response.status === 401 && typeof result.remainingAttempts === "number") {
          setError("Incorrect password. " + result.remainingAttempts + " attempt(s) left before a temporary lock.");
        } else {
          setError(result.error || "Could not sign in.");
        }
        setLoading(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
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
              Single super-admin access for the Palle Natu Kodi catalogue.
            </p>
          </div>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Input
                  id="admin-password"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  autoFocus
                  className="pr-11"
                  aria-invalid={Boolean(error)}
                />
                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-ink/40 transition hover:bg-ink/5 hover:text-ink"
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="animate-fade-in rounded-xl border border-ink/10 bg-ink/5 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-ink/75">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-ink/40">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-gold" />
            Sessions expire after 8 hours. Repeated failed attempts are temporarily throttled.
          </p>
        </div>
      </div>
    </div>
  );
}

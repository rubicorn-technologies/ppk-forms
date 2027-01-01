import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/Logo";

export default function NotFound() {
  return (
    <div className="bg-paper flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo locale="te" />
      <p className="mt-10 text-[11px] font-bold uppercase tracking-[0.24em] text-gold">404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">పేజీ కనుగొనబడలేదు</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/60">
        మీరు వెతుకుతున్న పేజీ ఇక్కడ లేదు. · The page you are looking for does not exist.
      </p>
      <Button asChild className="mt-8">
        <Link href="/te">హోమ్‌కు వెళ్లండి · Go home</Link>
      </Button>
    </div>
  );
}

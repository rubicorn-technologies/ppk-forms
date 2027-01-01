"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Archive,
  Bird,
  ChevronRight,
  Egg,
  ExternalLink,
  Feather,
  FolderTree,
  Image as ImageIcon,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Scale,
  Settings as SettingsIcon,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/shared/Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/sales", label: "Sales", icon: IndianRupee },
  { href: "/admin/birds", label: "Birds", icon: Bird },
  { href: "/admin/collections", label: "Collections", icon: FolderTree },
  { href: "/admin/breeders", label: "Breeder Pairs", icon: Users },
  { href: "/admin/eggs", label: "Eggs", icon: Egg },
  { href: "/admin/chicks", label: "Chicks", icon: Feather },
  { href: "/admin/kg-sale", label: "KG Sale", icon: Scale },
  { href: "/admin/media", label: "Images", icon: ImageIcon },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
  { href: "/admin/activity", label: "Activity", icon: Activity },
  { href: "/admin/backups", label: "Backups", icon: Archive },
];

export function AdminShell({ children, email }: { children: React.ReactNode; email?: string }) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
      setLoggingOut(false);
    }
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-cream/10 px-5">
        <Logo locale="en" href="/admin" tone="light" />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="grid size-9 place-items-center rounded-full text-cream/60 transition hover:bg-cream/10 hover:text-cream lg:hidden"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin">
        {NAV.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-gold text-ink shadow-[0_10px_24px_-16px_rgba(242,165,22,0.9)]"
                  : "text-cream/70 hover:bg-cream/8 hover:text-cream",
              )}
            >
              <item.icon className={cn("size-4 shrink-0", active ? "text-ink" : "text-cream/50 group-hover:text-gold")} />
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRight className="size-3.5" />}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-cream/10 p-3">
        {email && (
          <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-cream/55">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold/20 text-[11px] font-bold uppercase text-gold">
              {email.slice(0, 1)}
            </span>
            <span className="truncate" title={email}>
              {email}
            </span>
          </div>
        )}
        <Link
          href="/te"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-cream/70 transition hover:bg-cream/8 hover:text-cream"
        >
          <ExternalLink className="size-4 text-cream/50" />
          View website
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-cream/70 transition hover:bg-cream/8 hover:text-cream disabled:opacity-50"
        >
          <LogOut className="size-4 text-cream/50" />
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-green lg:block">
        <div className="pointer-events-none absolute inset-0 bg-kolam-light opacity-25" aria-hidden="true" />
        <div className="relative h-full">{sidebar}</div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <aside className="animate-slide-in-right absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-green shadow-lift">
            <div className="pointer-events-none absolute inset-0 bg-kolam-light opacity-25" aria-hidden="true" />
            <div className="relative h-full">{sidebar}</div>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink/10 bg-cream/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid size-10 place-items-center rounded-full border border-ink/12 text-ink/65 transition hover:border-green hover:text-green lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </button>
            <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#FEF8E9] p-0.5 ring-1 ring-gold/60 lg:hidden">
              <Image src="/logo-mark.webp" alt="" width={34} height={34} unoptimized className="size-full object-contain" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal">Admin ERP</p>
              <p className="text-sm font-semibold text-ink">Palle Pandhem Kodi</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-green/15 bg-green/5 px-3 py-1.5 text-[11px] font-semibold text-green sm:inline-flex">
              <span className="size-1.5 rounded-full bg-green" />
              Super admin
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-green text-xs font-bold text-cream">SA</span>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}

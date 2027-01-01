"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { LocalizedText, Settings } from "@/types";

type LocalizedKey = "businessName" | "tagline" | "description" | "address" | "hours" | "seoTitle" | "seoDescription";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function SettingsForm({ initialSettings }: { initialSettings: Settings }) {
  const [settings, setSettings] = useState<Settings>(() => clone(initialSettings));
  const [saving, setSaving] = useState(false);

  const setLocalized = (key: LocalizedKey, lang: keyof LocalizedText, value: string) => {
    setSettings((current) => ({ ...current, [key]: { ...current[key], [lang]: value } }));
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const result = (await response.json()) as { settings?: Settings; error?: string; details?: string };
      if (!response.ok || !result.settings) {
        throw new Error(result.details ? result.error + ": " + result.details : result.error || "Could not save settings");
      }
      setSettings(result.settings);
      toast.success("Settings saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  const localizedField = (key: LocalizedKey, label: string, textarea = false, help?: string) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">Telugu</span>
          {textarea ? (
            <Textarea value={settings[key].te} onChange={(event) => setLocalized(key, "te", event.target.value)} rows={3} lang="te" />
          ) : (
            <Input value={settings[key].te} onChange={(event) => setLocalized(key, "te", event.target.value)} lang="te" />
          )}
        </div>
        <div>
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">English</span>
          {textarea ? (
            <Textarea value={settings[key].en} onChange={(event) => setLocalized(key, "en", event.target.value)} rows={3} />
          ) : (
            <Input value={settings[key].en} onChange={(event) => setLocalized(key, "en", event.target.value)} />
          )}
        </div>
      </div>
      {help && <p className="text-[11px] text-ink/45">{help}</p>}
    </div>
  );

  return (
    <form onSubmit={save}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Configuration</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Business settings</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink/55">
            Contact details, WhatsApp number, social links and SEO text used across the website.
          </p>
        </div>
        <Button type="submit" disabled={saving} className="shrink-0">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? "Saving..." : "Save settings"}
        </Button>
      </div>

      <div className="mt-7 space-y-6">
        <section className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green">
            <span className="h-px w-5 bg-green/40" /> Business identity
          </h2>
          <div className="space-y-4">
            {localizedField("businessName", "Business name")}
            {localizedField("tagline", "Tagline")}
            {localizedField("description", "Short description", true)}
          </div>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green">
            <span className="h-px w-5 bg-green/40" /> Contact & WhatsApp
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="settings-whatsapp">WhatsApp number</Label>
              <Input
                id="settings-whatsapp"
                value={settings.whatsappNumber}
                onChange={(event) => setSettings((current) => ({ ...current, whatsappNumber: event.target.value.replace(/[^\d]/g, "") }))}
                placeholder="917093585710"
                inputMode="numeric"
              />
              <p className="text-[11px] text-ink/45">10–15 digits with country code, no + or spaces. Used for every WhatsApp enquiry link.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-phone">Phone number</Label>
              <Input
                id="settings-phone"
                value={settings.phone}
                onChange={(event) => setSettings((current) => ({ ...current, phone: event.target.value }))}
                placeholder="+91 70935 85710"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-email">Email</Label>
              <Input
                id="settings-email"
                type="email"
                value={settings.email}
                onChange={(event) => setSettings((current) => ({ ...current, email: event.target.value }))}
                placeholder="hello@example.com"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="settings-location">Google Maps location URL</Label>
              <Input
                id="settings-location"
                type="url"
                value={settings.locationUrl}
                onChange={(event) => setSettings((current) => ({ ...current, locationUrl: event.target.value }))}
                placeholder="https://maps.app.goo.gl/..."
              />
              <p className="text-[11px] text-ink/45">Opens from the footer, contact page and mobile menu address.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-locale">Default website language</Label>
              <Select
                id="settings-locale"
                value={settings.defaultLocale}
                onChange={(event) => setSettings((current) => ({ ...current, defaultLocale: event.target.value as Settings["defaultLocale"] }))}
              >
                <option value="te">Telugu (default)</option>
                <option value="en">English</option>
              </Select>
            </div>
          </div>
          <div className="mt-4 space-y-4">
            {localizedField("address", "Address")}
            {localizedField("hours", "Working hours")}
          </div>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green">
            <span className="h-px w-5 bg-green/40" /> Social links
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="settings-instagram">Instagram URL</Label>
              <Input id="settings-instagram" value={settings.social.instagram} onChange={(event) => setSettings((current) => ({ ...current, social: { ...current.social, instagram: event.target.value } }))} placeholder="https://instagram.com/..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-facebook">Facebook URL</Label>
              <Input id="settings-facebook" value={settings.social.facebook} onChange={(event) => setSettings((current) => ({ ...current, social: { ...current.social, facebook: event.target.value } }))} placeholder="https://facebook.com/..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settings-youtube">YouTube URL</Label>
              <Input id="settings-youtube" value={settings.social.youtube} onChange={(event) => setSettings((current) => ({ ...current, social: { ...current.social, youtube: event.target.value } }))} placeholder="https://youtube.com/@..." />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-cream p-5 shadow-soft sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green">
            <span className="h-px w-5 bg-green/40" /> Search engine text
          </h2>
          <div className="space-y-4">
            {localizedField("seoTitle", "SEO title")}
            {localizedField("seoDescription", "SEO description", true)}
          </div>
        </section>
      </div>

      <div className="mt-6 flex justify-end">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? "Saving..." : "Save settings"}
        </Button>
      </div>
    </form>
  );
}

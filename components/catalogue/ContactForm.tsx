"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getDictionary } from "@/lib/i18n/config";
import { buildContactMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Locale } from "@/types";

export function ContactForm({ locale, whatsappNumber }: { locale: Locale; whatsappNumber: string }) {
  const dict = getDictionary(locale);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!message.trim()) {
      toast.error(locale === "te" ? "దయచేసి మీకు ఏమి కావాలో రాయండి." : "Please tell us what you need.");
      return;
    }
    setSending(true);
    const text = buildContactMessage({
      name: name.trim(),
      phone: phone.trim(),
      message: message.trim(),
      locale,
      template: dict.whatsapp.contact,
    });
    const url = buildWhatsAppUrl(whatsappNumber, text);
    window.open(url, "_blank", "noopener,noreferrer");
    window.setTimeout(() => setSending(false), 600);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-[2rem] border border-ink/10 bg-cream p-6 shadow-soft sm:p-8">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{dict.contact.formTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/55">{dict.contact.formText}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">{dict.contact.formName}</Label>
          <Input
            id="contact-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={dict.contact.placeholderName}
            autoComplete="name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-phone">{dict.contact.formPhone}</Label>
          <Input
            id="contact-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder={dict.contact.placeholderPhone}
            inputMode="tel"
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <Label htmlFor="contact-message">{dict.contact.formMessage}</Label>
        <Textarea
          id="contact-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={dict.contact.placeholderMessage}
          rows={4}
          required
        />
      </div>

      <Button type="submit" size="lg" className="mt-6 w-full" disabled={sending}>
        <Send className="size-4" />
        {sending ? dict.common.loading : dict.contact.formSubmit}
      </Button>
      <p className="mt-3 text-center text-[11px] leading-relaxed text-ink/40">{dict.contact.formNote}</p>
    </form>
  );
}

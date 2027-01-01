import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocaleSync } from "@/components/layout/LocaleSync";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { getCollections, getSettings } from "@/lib/catalogue/service";
import { getDictionary, isLocale, locales } from "@/lib/i18n/config";
import { localized } from "@/lib/i18n/format";
import type { Locale } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};
  const locale = raw as Locale;
  const settings = await getSettings();
  const title = localized(settings.seoTitle, locale);
  const description = localized(settings.seoDescription, locale);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: "/" + locale,
      languages: { te: "/te", en: "/en" },
    },
    openGraph: {
      title,
      description,
      locale: locale === "te" ? "te_IN" : "en_IN",
      alternateLocale: locale === "te" ? ["en_IN"] : ["te_IN"],
      type: "website",
    },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const [settings, collections] = await Promise.all([getSettings(), getCollections()]);
  const publishedCollections = collections.filter((collection) => collection.published);

  return (
    <>
      <LocaleSync locale={locale} />
      <SiteHeader
        locale={locale}
        whatsappNumber={settings.whatsappNumber}
        phone={settings.phone}
        email={settings.email}
        address={settings.address}
        locationUrl={settings.locationUrl}
        collections={publishedCollections}
      />
      <main className="min-h-[60vh]">{children}</main>
      <SiteFooter locale={locale} settings={settings} collections={publishedCollections} />
      <div className="h-[calc(68px+env(safe-area-inset-bottom))] lg:hidden" aria-hidden="true" />
      <MobileBottomNav locale={locale} collections={publishedCollections} />
      <WhatsAppFab
        locale={locale}
        whatsappNumber={settings.whatsappNumber}
        message={dict.whatsapp.general}
      />
    </>
  );
}

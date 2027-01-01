"use client";

import { useEffect } from "react";
import type { Locale } from "@/types";

export function LocaleSync({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem("pnk_locale", locale);
      document.cookie = "pnk_locale=" + locale + "; path=/; max-age=31536000; samesite=lax";
    } catch {
      // storage can be unavailable in private mode
    }
  }, [locale]);
  return null;
}

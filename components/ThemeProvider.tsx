"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useEffect } from "react";
import { metaLeituraKey, migrateStorageItem } from "@/lib/storage-keys";

const THEME_STORAGE_KEY = metaLeituraKey("theme");

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    migrateStorageItem("theme", THEME_STORAGE_KEY);
  }, []);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
      storageKey={THEME_STORAGE_KEY}
    >
      {children}
    </NextThemesProvider>
  );
}

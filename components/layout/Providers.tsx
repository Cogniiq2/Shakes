"use client";

import dynamic from "next/dynamic";
import { MotionConfig } from "motion/react";
import type React from "react";
import { UIProvider } from "./UIProvider";
import { Header } from "./Header";
import { MobileMenu } from "./MobileMenu";
import { RevealObserver } from "@/components/ui/RevealObserver";

// Die Suche wird erst beim Öffnen geladen (inkl. Katalogindex)
const SearchOverlay = dynamic(() => import("./SearchOverlay").then((m) => m.SearchOverlay), { ssr: false });

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <UIProvider>
        <Header />
        <MobileMenu />
        {children}
        <SearchOverlay />
        <RevealObserver />
      </UIProvider>
    </MotionConfig>
  );
}

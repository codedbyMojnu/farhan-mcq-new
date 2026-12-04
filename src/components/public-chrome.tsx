"use client";

import { usePathname } from "next/navigation";

import { LandingHeader } from "@/components/landing-header";
import { PublicFooter } from "@/components/public-footer";
import { ScrollToTop } from "@/components/scroll-to-top";

export function PublicChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <>
      <ScrollToTop />
      {!isLanding && <LandingHeader />}
      <main className="min-h-[60vh]">{children}</main>
      {!isLanding && <PublicFooter />}
    </>
  );
}

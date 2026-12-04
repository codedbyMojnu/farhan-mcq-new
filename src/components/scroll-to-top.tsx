"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

/** Forces every client-side route change to open at the top of the new page. */
export function ScrollToTop() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const html = document.documentElement;
    const previous = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = previous;
  }, [pathname]);

  return null;
}

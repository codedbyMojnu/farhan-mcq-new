"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

/** Forces every client-side route change to open at the very top of the new page. */
export function ScrollToTop() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    // Stop the browser from restoring an old offset on back/forward navigation.
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const reset = () => {
      const html = document.documentElement;
      const previous = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      html.style.scrollBehavior = previous;
    };

    reset();
    // Next.js restores scroll after paint, so keep resetting for a few frames.
    let second = 0;
    const first = requestAnimationFrame(() => {
      reset();
      second = requestAnimationFrame(reset);
    });
    const timer = window.setTimeout(reset, 150);

    return () => {
      cancelAnimationFrame(first);
      if (second) cancelAnimationFrame(second);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}

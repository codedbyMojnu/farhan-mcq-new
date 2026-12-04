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

    let stopped = false;
    const onUserScroll = () => { stopped = true; };
    window.addEventListener("wheel", onUserScroll, { passive: true });
    window.addEventListener("touchstart", onUserScroll, { passive: true });

    // Next.js can restore scroll after paint. Keep forcing the top for a short
    // window, but stop the moment the visitor intentionally scrolls.
    const guard = window.setInterval(() => {
      if (stopped || window.scrollY === 0) return;
      reset();
    }, 40);
    const stopGuard = window.setTimeout(() => window.clearInterval(guard), 900);

    return () => {
      window.removeEventListener("wheel", onUserScroll);
      window.removeEventListener("touchstart", onUserScroll);
      window.clearInterval(guard);
      window.clearTimeout(stopGuard);
    };
  }, [pathname]);

  return null;
}

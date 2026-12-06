import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_ORIGIN || "http://localhost:3002";

// Route protection stub — replace with real auth (e.g., NextAuth) later
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/courses",
  "/messages",
  "/profile",
  "/subscriptions",
];

const ADMIN_PREFIXES = ["/admin"];

// Search engine-এ যে path কখনো যাবে না
const NOINDEX_PREFIXES = [
  // Deactivated exam categories must never be indexed, even if an old URL
  // is still linked somewhere.
  "/exams/central-job-solution",
  "/exams/subject-wise-preparation",
  "/exams/topic-wise-preparation",
  "/exams/somaj-seba-niyog-prostuti",
  "/exams/teacher-nibondon-preparation",
  "/exams/bcs-preparation",
  "/exams/job-solution",
  "/exams/teacher-recruitment",
  "/exams/bank-recruitment",
  "/admin",
];

// ─── Security Headers ──────────────────────────────────────────────────────
const securityHeaders = {
  // Prevent MIME-type sniffing
  "X-Content-Type-Options": "nosniff",
  // Prevent clickjacking
  "X-Frame-Options": "DENY",
  // DNS prefetch for performance
  "X-DNS-Prefetch-Control": "on",
  // Strict referrer policy
  "Referrer-Policy": "strict-origin-when-cross-origin",
  // Enforce HTTPS (1 year)
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  // Disable browser features that aren't needed
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  // Prevent XSS attacks in older browsers
  "X-XSS-Protection": "1; mode=block",
  // Content Security Policy — strict but allows required resources
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https: blob:",
    "font-src 'self' https://fonts.gstatic.com",
    `connect-src 'self' ${API_ORIGIN} https://generativelanguage.googleapis.com`,
    "frame-src 'self' https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; "),
  // Prevent cross-origin information leakage
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip processing for static assets early
  if (pathname.startsWith("/_next") || pathname.includes(".")) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);
  const host = (request.headers.get("host") ?? "").split(":")[0]!.toLowerCase();
  if (host.endsWith(".farhanmcq.com")) {
    const sub = host.slice(0, -".farhanmcq.com".length);
    if (sub && sub !== "www" && sub !== "farhanmcq") {
      requestHeaders.set("x-shop-slug", sub);
    }
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  // Apply all security headers
  for (const [key, value] of Object.entries(securityHeaders)) {
    response.headers.set(key, value);
  }

  // Admin-only exam category: Google যেন কোনোভাবেই index না করে
  // (backend সবসময় 404 দেয়, এটা বাড়তি নিরাপত্তা)
  if (NOINDEX_PREFIXES.some((p) => pathname.startsWith(p))) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  // In mock mode, allow all routes
  // When real auth is implemented, check session here
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAdmin = ADMIN_PREFIXES.some((p) => pathname.startsWith(p));

  if (isProtected || isAdmin) {
    // TODO: Check auth session
    // const session = await getSession(request);
    // if (!session) return NextResponse.redirect(new URL("/login", request.url));
    // if (isAdmin && session.role !== "admin") return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};

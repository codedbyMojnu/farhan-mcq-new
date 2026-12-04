// app/layout.tsx
import { RouteProgress } from "@/components/shared/route-progress";
import type { Metadata, Viewport } from "next";
import { Hind_Siliguri } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import "./cinematic.css";
import "./landing-vanilla.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0d1b2e" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1b2e" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.farhanmcq.com"),
  alternates: {
    canonical: "https://www.farhanmcq.com",
  },

  title: {
    default: "Farhan MCQ — সঠিক প্রস্তুতি, নিশ্চিত চাকরি",
    template: "%s | Farhan MCQ",
  },

  description:
    "BCS, ব্যাংক ও প্রাইমারি শিক্ষক নিয়োগসহ সকল সরকারি চাকরির প্রস্তুতি নিন। বিষয়ভিত্তিক Live MCQ অনুশীলন, বিগত বছরের প্রশ্ন সমাধান এবং লাইভ মডেল টেস্টে অংশ নিন।",

  keywords: [
    "BCS Preli প্রস্তুতি",
    "সরকারি চাকরি",
    "Live MCQ অনুশীলন",
    "বিসিএস প্রিলি",
    "ব্যাংক জব প্রস্তুতি",
    "প্রাইমারি শিক্ষক নিয়োগ",
    "বিগত বছরের প্রশ্ন",
    "লাইভ মডেল টেস্ট",
    "Farhan MCQ",
    "শিক্ষক নিবন্ধন NTRCA",
  ],

  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: "Farhan MCQ",
    title: "Farhan MCQ — সঠিক প্রস্তুতি, নিশ্চিত চাকরি",
    description:
      "বিষয়ভিত্তিক MCQ, Live পরীক্ষা ও বিগত বছরের প্রশ্ন সমাধান — সব এক জায়গায়।",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }], // ✅ og-image বানালে uncomment করো
  },

  twitter: {
    card: "summary_large_image",
    title: "Farhan MCQ — সঠিক প্রস্তুতি, নিশ্চিত চাকরি",
    description:
      "BCS, ব্যাংক ও সরকারি চাকরির Live MCQ অনুশীলন ও লাইভ মডেল টেস্ট।",
    images: ["https://farhanmcq.com/og-image.png"], // ✅ og-image বানালে uncomment করো
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      {/* ✅ <head> ব্লক লাগবে না — Next.js নিজেই সব inject করবে */}
      <body className={`${hindSiliguri.variable} font-hind antialiased`}>
        <Suspense>
          <RouteProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}

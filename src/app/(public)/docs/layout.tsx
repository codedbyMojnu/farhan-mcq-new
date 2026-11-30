import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "প্রশ্নপত্র Docx তৈরি করুন | Farhan MCQ",
  description:
    "লগইন করা ব্যবহারকারীরা নিজেদের ব্র্যান্ডে প্রিন্ট-রেডি Word ফাইল তৈরি করতে পারেন।",
  alternates: {
    canonical: "https://farhanmcq.com/docs",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

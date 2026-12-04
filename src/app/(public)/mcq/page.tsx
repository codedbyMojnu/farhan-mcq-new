import type { Metadata } from "next";

import { GuestCategoryPage } from "@/components/guest-practice";

export const metadata: Metadata = {
  title: "ফ্রি MCQ প্রশ্ন ও উত্তর | Farhan MCQ",
  description: "লগইন ছাড়াই ফ্রি প্রশ্নসেট বেছে নিয়ে পরীক্ষা দিন বা উত্তর-ব্যাখ্যা দেখুন।",
  alternates: { canonical: "https://www.farhanmcq.com/mcq" },
};

export default function McqIndexPage() {
  return <GuestCategoryPage />;
}

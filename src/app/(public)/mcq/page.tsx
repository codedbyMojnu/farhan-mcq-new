import type { Metadata } from "next";

import { GuestExamHub } from "@/components/guest-exam-hub";

export const metadata: Metadata = {
  title: "ফ্রি MCQ প্রশ্ন ও উত্তর | Farhan MCQ",
  description:
    "লগইন ছাড়াই ফ্রি প্রশ্নসেট বেছে নিয়ে পরীক্ষা দিন বা উত্তর-ব্যাখ্যা দেখুন। দ্রুত, স্মার্ট এবং সম্পূর্ণ ফ্রি।",
  alternates: { canonical: "https://www.farhanmcq.com/mcq" },
};

export default function McqIndexPage() {
  return <GuestExamHub />;
}

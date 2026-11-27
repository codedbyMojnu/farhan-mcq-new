import BookLanding from "./book-landing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "সরকারি চাকরি জয়ের টপিক রোডম্যাপ — Farhan MCQ",
  description:
    "১,০৩,৫২৮ প্রশ্নের ডেটা-বিশ্লেষণ থেকে বানানো বই—কোন টপিক আগে পড়বেন, কোনটা বারবার আসে, সব এক জায়গায়।",
  alternates: { canonical: "https://www.farhanmcq.com" },
  openGraph: {
    title: "সরকারি চাকরি জয়ের টপিক রোডম্যাপ — Farhan MCQ",
    description: "প্রমাণ-ভিত্তিক প্রস্তুতি: ৪২ টপিক, সুপার ১০০ ও ৯০ দিনের রোডম্যাপ।",
    url: "https://www.farhanmcq.com",
    type: "website",
    locale: "bn_BD",
    siteName: "Farhan MCQ",
    images: ["/book/cover.jpg"],
  },
};

export default function Home() {
  return <BookLanding />;
}

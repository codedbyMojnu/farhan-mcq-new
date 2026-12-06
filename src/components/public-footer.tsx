"use client";

import { ArrowRight, Download, MessageCircle, Sparkles } from "lucide-react";
import Link from "next/link";

const WA =
  "https://wa.me/8801788262433?text=%E0%A6%AC%E0%A6%87%20%E0%A6%85%E0%A6%A8%E0%A7%8D%E0%A6%A4%E0%A6%BF%E0%A6%9A%E0%A7%8D%E0%A6%B7%E0%A6%BE";

const FOOT_LINKS = [
  { href: "/mcq", label: "ফ্রি প্রশ্ন" },
  { href: "/pdf-library", label: "PDF লাইব্রেরি" },
  { href: "/routines", label: "রুটিন" },
  { href: "/docs", label: "Docx তৈরি" },
  { href: "/job-circular", label: "জব সার্কুলার" },
  { href: "/videos", label: "ভিডিও" },
  { href: "/syllabus", label: "সিলেবাস" },
  { href: "/teacher/onboarding", label: "শিক্ষক শপ" },
];

export function PublicFooter() {
  return (
    <footer className="cine-footer mt-16 sm:mt-20">
      <div className="mx-auto w-full max-w-[1180px] px-4 py-12 sm:px-5">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5fe6f0]">
              শেষ নয়, শুরু
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              পরীক্ষার প্রস্তুতি এখন <span className="text-[#f4b942]">স্মার্ট</span> করুন
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#9fb3c8]">
              বই, প্রশ্নব্যাংক, PDF, রুটিন ও Docx—এক জায়গায়। আজই শুরু করুন এবং
              পরীক্ষার আগে সবার আগে থাকুন।
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={WA} target="_blank" rel="noreferrer" className="cine-btn">
                <MessageCircle className="size-4" /> বই অর্ডার করুন
              </a>
              <Link href="/mcq" className="cine-btn ghost">
                <Sparkles className="size-4" /> ফ্রি MCQ দিন
              </Link>
              <Link href="/book/demo-book.pdf" download="Demo_Book_Sample.pdf" className="cine-btn ghost">
                <Download className="size-4" /> ডেমো PDF
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#f4b94233] bg-[#0f2a52]/70 p-6 shadow-[0_0_60px_-25px_#f4b942]">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f4b942]">
              লঞ্চ অফার
            </p>
            <p className="mt-2 text-4xl font-extrabold text-white">৳১৯৯</p>
            <p className="mt-1 text-sm text-[#9fb3c8]">
              বাংলা · ইংরেজি · গণিত · সাধারণ জ্ঞান — ১,৪২৭ প্রশ্নের ব্যাখ্যাসহ বই।
            </p>
            <a href={WA} target="_blank" rel="noreferrer" className="cine-btn wa mt-5 w-full">
              হোয়াটসঅ্যাপে অর্ডার <ArrowRight className="size-4" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-6 text-sm">
          {FOOT_LINKS.map((l) => (
            <Link key={l.href} href={l.href} scroll={false}>{l.label}</Link>
          ))}
        </div>
        <p className="mt-4 text-xs text-[#7e93ad]">
          © ২০২৬ Farhan MCQ · farhanmcq.com · সর্বস্বত্ব সংরক্ষিত
        </p>
      </div>
    </footer>
  );
}

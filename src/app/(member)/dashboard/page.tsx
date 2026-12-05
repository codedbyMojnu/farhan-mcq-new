"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import type { ExamCategory } from "@/features/exam-categories";
import { examCategoryService } from "@/features/exam-categories";
import {
  questionSetService,
  type FreeTierStatus,
} from "@/features/question-sets";
import { useSubscription } from "@/features/subscriptions";
import {
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  Flame,
  Gift,
  LayoutGrid,
  Sparkles,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const quotes = [
  "প্রতিদিন একটু একটু করে এগিয়ে যান — সফলতা আসবেই! 🚀",
  "আজকের প্রস্তুতি আগামীর সাফল্যের চাবিকাঠি! ✨",
  "ধারাবাহিক চর্চাই সফলতার সিঁড়ি! 📈",
  "আপনি পারবেন — শুধু চেষ্টা চালিয়ে যান! 💪",
];

const shortcuts = [
  { label: "পিডিএফ", href: ROUTES.pdf, icon: FileText },
  { label: "রুটিন", href: ROUTES.routine, icon: CalendarDays },
  { label: "ডক্স", href: ROUTES.docs, icon: BookOpen },
  { label: "ভিডিও", href: ROUTES.videos, icon: Video },
  { label: "জব", href: ROUTES.jobCircular, icon: BriefcaseBusiness },
  { label: "আমার সেকশন", href: ROUTES.exams, icon: LayoutGrid },
];

export default function DashboardPage() {
  const { user, isLoading, isAdmin } = useAuth();
  const { activePackage, isLoading: subLoading } = useSubscription();
  const [categories, setCategories] = useState<ExamCategory[]>([]);
  const [freeTier, setFreeTier] = useState<FreeTierStatus | null>(null);
  const router = useRouter();

  useEffect(() => {
    examCategoryService.getAll().then(setCategories).catch(console.error);
    questionSetService.getFreeTierStatus().then(setFreeTier).catch(() => setFreeTier(null));
  }, []);

  if (!isLoading && !user) {
    router.push("/login");
    return null;
  }

  const quote = quotes[new Date().getDate() % quotes.length];

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Welcome — the first thing a user sees */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5 sm:p-6">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">আসসালামু আলাইকুম,</p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">
            {user?.name || "ব্যবহারকারী"}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Sparkles className="size-4 shrink-0 text-primary" />
            {quote}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin">অ্যাডমিন প্যানেল</Link>
            </Button>
          )}
          <Button asChild>
            <Link href={ROUTES.exams}>পরীক্ষা দিন</Link>
          </Button>
        </div>
      </section>

      {/* Featured book — compact, one banner instead of a long list */}
      <Link href="/exams/farhan-mcq-book">
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300/50 bg-gradient-to-r from-amber-50 via-orange-50/50 to-teal-50 p-5 dark:border-amber-900/40 dark:from-amber-950/20 dark:via-orange-950/10 dark:to-teal-950/20">
          <div className="flex items-center gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/70 text-2xl dark:bg-white/10">📘</span>
            <div>
              <h2 className="text-base font-semibold">Farhan MCQ book — অনলাইন প্রশ্নব্যাংক</h2>
              <p className="text-xs text-muted-foreground">
                ৪২ টপিক · ১,৪২৭টি বাছাই করা প্রশ্ন · টপিক অনুযায়ী পরীক্ষা ও উত্তর
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="shrink-0">বইয়ের প্রশ্ন দেখুন</Button>
        </section>
      </Link>

      {/* All exam categories, directly under the book card */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">সব পরীক্ষা / ক্যাটাগরি</h2>
          <Link href={ROUTES.exams} className="text-xs font-medium text-primary hover:underline">সব দেখুন →</Link>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/exams/${c.slug}`}
              className="card-hover-lift flex items-center gap-3 rounded-xl border bg-card p-3 transition hover:border-primary/40 hover:text-primary"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-lg">
                {c.icon || "📘"}
              </span>
              <span className="min-w-0 truncate text-sm font-medium">{c.name}</span>
            </Link>
          ))}
          {!categories.length && (
            <p className="col-span-full text-sm text-muted-foreground">কোনো ক্যাটাগরি পাওয়া যায়নি।</p>
          )}
        </div>
      </section>

      {/* Compact status cards — one glance, no stacking */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="card-hover-lift">
          <CardContent className="flex items-center gap-3 p-4">
            <Gift className="size-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">ফ্রি সেট</p>
              <p className="text-sm font-semibold">
                {freeTier ? `${freeTier.remaining} / ${freeTier.limit} বাকি` : "—"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="card-hover-lift">
          <CardContent className="flex items-center gap-3 p-4">
            <LayoutGrid className="size-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">ক্যাটাগরি</p>
              <p className="text-sm font-semibold">{categories.length}টি</p>
            </div>
          </CardContent>
        </Card>
        <Card className="card-hover-lift">
          <CardContent className="flex items-center gap-3 p-4">
            <Sparkles className="size-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">প্যাকেজ</p>
              <p className="truncate text-sm font-semibold">
                {subLoading ? "লোড হচ্ছে…" : activePackage ? "সক্রিয়" : "নেই"}
              </p>
            </div>
          </CardContent>
        </Card>
        <Link href={ROUTES.earn}>
          <Card className="card-hover-lift h-full">
            <CardContent className="flex items-center gap-3 p-4">
              <Flame className="size-5 shrink-0 text-orange-500" />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">দৈনিক স্ট্রিক</p>
                <p className="text-sm font-semibold">চেক-ইন করুন</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Quick shortcuts — one tidy row, no long sections */}
      <section>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">শিখুন ও অন্যান্য</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {shortcuts.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="card-hover-lift flex flex-col items-center gap-2 rounded-xl border bg-card px-2 py-3 text-center text-xs font-medium hover:text-primary"
            >
              <Icon className="size-5 text-primary/80" />
              {label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

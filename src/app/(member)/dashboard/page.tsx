"use client";

import { AnimateIn } from "@/components/ui/animate-in";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import type { ExamCategory } from "@/features/exam-categories";
import { examCategoryService } from "@/features/exam-categories";
import { CategoryGrid } from "@/features/exam-categories/components/category-grid";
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
  Send,
  Sparkles,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const motivationalQuotes = [
  "প্রতিদিন একটু একটু করে এগিয়ে যান — সফলতা আসবেই! 🚀",
  "আজকের প্রস্তুতি আগামীর সাফল্যের চাবিকাঠি! ✨",
  "ধারাবাহিক চর্চাই সফলতার সিঁড়ি! 📈",
  "আপনি পারবেন — শুধু চেষ্টা চালিয়ে যান! 💪",
];

const studyLinks = [
  { label: "পিডিএফ লাইব্রেরি", href: ROUTES.pdf, icon: FileText },
  { label: "রুটিন", href: ROUTES.routine, icon: CalendarDays },
  { label: "ডক্স জেনারেটর", href: ROUTES.docs, icon: BookOpen },
  { label: "ভিডিও", href: ROUTES.videos, icon: Video },
  { label: "জব সার্কুলার", href: ROUTES.jobCircular, icon: BriefcaseBusiness },
  { label: "আমার সেকশন", href: ROUTES.exams, icon: LayoutGrid },
];

// Skeleton for active package card
function ActivePackageSkeleton() {
  return (
    <Card className="mt-4">
      <CardContent className="py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-7 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-8 w-24 rounded-md" />
        </div>
      </CardContent>
    </Card>
  );
}

// Skeleton for category grid
function CategoryGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card p-4 space-y-3">
          <Skeleton className="size-10 rounded-lg" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user, isLoading, isAdmin } = useAuth();
  const { activePackage, isLoading: subLoading } = useSubscription();
  const [categories, setCategories] = useState<ExamCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [freeTier, setFreeTier] = useState<FreeTierStatus | null>(null);
  const router = useRouter();

  useEffect(() => {
    examCategoryService
      .getAll()
      .then(setCategories)
      .catch(console.error)
      .finally(() => setCategoriesLoading(false));

    questionSetService
      .getFreeTierStatus()
      .then(setFreeTier)
      .catch(() => setFreeTier(null));
  }, []);

  if (!isLoading && !user) {
    router.push("/login");
    return null;
  }

  const dailyQuote =
    motivationalQuotes[new Date().getDate() % motivationalQuotes.length];

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 page-enter">
      {/* Welcome Header */}
      <AnimateIn variant="fade-up" duration={400}>
        <div className="flex items-center justify-between">
          {isAdmin && (
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin">অ্যাডমিন প্যানেল</Link>
            </Button>
          )}
        </div>
      </AnimateIn>

      {/* Active Package — skeleton while loading */}
      {isLoading || subLoading ? (
        <ActivePackageSkeleton />
      ) : !activePackage ? (
        <Card className="mt-4">
          <CardContent className="py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-lg">⚡</span>
                <div>
                  <p className="text-sm font-medium">
                    কোনো সক্রিয় প্যাকেজ নেই
                  </p>
                </div>
              </div>
              <Button size="sm" asChild>
                <Link href="/subscriptions">
                  <Send className="size-3.5 mr-1.5" />
                  প্যাকেজ কিনুন
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* New-user trial: 5 paid question sets are free */}
      {freeTier && !activePackage ? (
        <Card className="mt-4 border-primary/20 bg-primary/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-2.5">
              <Gift className="size-5 text-primary" />
              <div>
                <p className="text-sm font-medium">
                  নতুন ব্যবহারকারী হিসেবে {freeTier.limit}টি পেইড প্রশ্নসেট ফ্রি
                </p>
                <p className="text-xs text-muted-foreground">
                  {freeTier.remaining > 0
                    ? `এখনো ${freeTier.remaining}টি ব্যবহার করা যাবে`
                    : "আপনার ফ্রি সেট শেষ হয়ে গেছে — প্যাকেজ কিনুন"}
                </p>
              </div>
            </div>
            <Button size="sm" variant="outline" asChild>
              <Link href="/subscriptions">প্যাকেজ দেখুন</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card className="mt-4 border-orange-200 bg-orange-50/50 dark:border-orange-900 dark:bg-orange-950/20">
        <CardContent className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2.5">
            <Flame className="size-5 text-orange-500" />
            <div>
              <p className="text-sm font-medium">দৈনিক স্ট্রিক</p>
              <p className="text-xs text-muted-foreground">
                চেক-ইন করে পয়সা জমান
              </p>
            </div>
          </div>
          <Button size="sm" asChild>
            <Link href={ROUTES.earn}>আয় করুন</Link>
          </Button>
        </CardContent>
      </Card>

      {/* Daily Motivation */}
      <AnimateIn variant="fade-up" delay={100} duration={500}>
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-primary/10 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 p-4">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Sparkles className="size-4 text-primary" />
          </div>
          <p className="text-sm leading-normal text-muted-foreground">
            {dailyQuote}
          </p>
        </div>
      </AnimateIn>

      {/* Exam Section — mirrors the member home of Web Live MCQ */}
      <AnimateIn variant="fade-up" delay={200} duration={500}>
        <section className="mt-8" aria-labelledby="exam-section-title">
          <h2
            id="exam-section-title"
            className="rounded-t-lg bg-primary px-4 py-2 text-center text-sm font-semibold tracking-wide text-primary-foreground"
          >
            Exam Section <span className="opacity-80">· পরীক্ষা সেকশন</span>
          </h2>
          <div className="rounded-b-lg border border-t-0 bg-card p-3 sm:p-4">
            {categoriesLoading ? (
              <CategoryGridSkeleton />
            ) : (
              <CategoryGrid categories={categories} />
            )}
          </div>
        </section>
      </AnimateIn>

      {/* Study Section */}
      <AnimateIn variant="fade-up" delay={250} duration={500}>
        <section className="mt-6" aria-labelledby="study-section-title">
          <h2
            id="study-section-title"
            className="rounded-t-lg bg-primary px-4 py-2 text-center text-sm font-semibold tracking-wide text-primary-foreground"
          >
            Study Section <span className="opacity-80">· স্টাডি সেকশন</span>
          </h2>
          <div className="rounded-b-lg border border-t-0 bg-card p-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {studyLinks.map(({ label, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="card-hover-lift flex items-center gap-2 rounded-lg border bg-background px-3 py-2.5 text-sm font-medium hover:border-primary/40 hover:text-primary"
                >
                  <Icon className="size-4 text-primary/80" aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </AnimateIn>
    </div>
  );
}

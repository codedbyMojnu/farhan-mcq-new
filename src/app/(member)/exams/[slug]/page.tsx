"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContentSkeleton } from "@/components/ui/loading-skeleton";
import type { ExamCategory } from "@/features/exam-categories";
import { examCategoryService } from "@/features/exam-categories";
import type {
  SubExamCategory,
  UserCategorySummary,
} from "@/features/sub-exam-categories";
import { subExamCategoryService } from "@/features/sub-exam-categories";
import { ArrowLeft, ChevronRight, Target, Trophy } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";

export default function ExamCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [category, setCategory] = useState<ExamCategory | null>(null);
  const [subCategories, setSubCategories] = useState<SubExamCategory[]>([]);
  const [summary, setSummary] = useState<UserCategorySummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [cat, subs] = await Promise.all([
          examCategoryService.getBySlug(slug),
          subExamCategoryService.getByCategorySlug(slug),
        ]);
        setCategory(cat);
        setSubCategories(subs);
        try {
          const s = await subExamCategoryService.getUserSummary(slug);
          if (s.totalQuestionsFaced > 0) setSummary(s);
        } catch {
          // no summary available — fine
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <ContentSkeleton />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <p className="py-12 text-center text-muted-foreground">ক্যাটাগরি পাওয়া যায়নি</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard"><ArrowLeft className="size-5" /></Link>
        </Button>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <span className="text-3xl">{category.icon || "📝"}</span>
          {category.name}
        </h1>
      </div>

      {summary && (
        <Card className="mt-6 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="grid grid-cols-2 gap-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                <Target className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{summary.totalQuestionsFaced}</p>
                <p className="text-xs text-muted-foreground">মোট প্রশ্নের সম্মুখীন</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/10">
                <Trophy className="size-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-600">{summary.totalCorrect}</p>
                <p className="text-xs text-muted-foreground">সঠিক উত্তর</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="mt-6">
        <h2 className="mb-3 text-lg font-semibold tracking-tight">পরীক্ষার তালিকা</h2>
        {subCategories.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-sm text-muted-foreground">এই ক্যাটাগরিতে এখনো কোনো সাব-ক্যাটাগরি যোগ হয়নি</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
            {subCategories.map((sub) => (
              <Link key={sub.id} href={`/exams/${slug}/${sub.slug}`}>
                <Card className="card-hover-lift glow-on-hover cursor-pointer">
                  <CardHeader className="py-4">
                    <div className="flex flex-row items-center justify-between">
                      <CardTitle className="truncate text-base font-medium">{sub.name}</CardTitle>
                      <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

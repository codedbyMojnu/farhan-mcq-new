"use client";

import { AnimateIn } from "@/components/ui/animate-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ListSkeleton } from "@/components/ui/loading-skeleton";
import { Pagination } from "@/components/ui/pagination";
import { ROUTES } from "@/config/routes";
import type { QuestionSet } from "@/features/question-sets";
import { questionSetService } from "@/features/question-sets";
import {
  QuestionSetAccessBadge,
  QuestionSetMeta,
} from "@/features/question-sets/components/question-set-meta";
import { ArrowLeft, BookOpen, FileText, PlayCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";

const PAGE_SIZE = 12;
const bn = (n: number) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

export default function ArchivePage({
  params,
}: {
  params: Promise<{ slug: string; subSlug: string }>;
}) {
  const { slug, subSlug } = use(params);
  const [sets, setSets] = useState<QuestionSet[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const res = await questionSetService.getArchiveBySubCategorySlugPaged(
          subSlug,
          page,
          PAGE_SIZE,
        );
        if (!alive) return;
        setSets(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      } catch (err) {
        console.error(err);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [subSlug, page]);

  return (
    <div className="cine page-enter relative min-h-[60vh] px-4 py-6 sm:px-6 lg:px-8">
      {/* Cinematic scene label — consistent with the landing page */}
      <span className="mb-3 inline-block border-b border-teal-400/40 pb-1 text-[11px] font-semibold tracking-[.2em] text-teal-500">
        দৃশ্য ০২ · আর্কাইভ
      </span>

      <AnimateIn variant="fade-up" duration={400}>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href={ROUTES.subExamDashboard(slug, subSlug)}>
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
              <span className="text-2xl">📚</span>
              আর্কাইভ প্রশ্নসেট
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {loading ? "লোড হচ্ছে…" : `মোট ${bn(total)}টি সেট · পৃষ্ঠা ${bn(page)} / ${bn(totalPages)}`}
            </p>
          </div>
        </div>
      </AnimateIn>

      {loading ? (
        <div className="mt-6">
          <ListSkeleton count={4} />
        </div>
      ) : sets.length === 0 ? (
        <AnimateIn variant="scale-up" duration={500}>
          <Card className="mt-6 border-teal-500/20">
            <CardContent className="py-12 text-center">
              <FileText className="mx-auto mb-3 size-12 text-muted-foreground/50 animate-float" />
              <p className="text-muted-foreground">কোনো আর্কাইভ প্রশ্নসেট নেই</p>
            </CardContent>
          </Card>
        </AnimateIn>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {sets.map((set, index) => (
              <AnimateIn
                key={set.id}
                variant="fade-up"
                delay={Math.min(index * 45, 400)}
                duration={420}
              >
                <Card className="group relative overflow-hidden rounded-2xl border-teal-500/15 bg-gradient-to-br from-teal-500/[.06] to-amber-400/[.04] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/40 hover:shadow-[0_10px_36px_-12px_rgba(15,163,177,.35)]">
                  {/* gold/teal top rule — same accent as the landing page */}
                  <div className="h-0.5 w-full bg-gradient-to-r from-amber-400 via-teal-400 to-amber-400 opacity-70 transition-opacity group-hover:opacity-100" />
                  <CardContent className="flex h-full flex-col gap-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500/20 to-amber-400/20 text-xs font-bold text-teal-600">
                        {bn((page - 1) * PAGE_SIZE + index + 1)}
                      </span>
                      <QuestionSetAccessBadge set={set} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover:text-teal-600">
                        {set.title}
                      </h3>
                      {set.topics ? (
                        <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                          <Sparkles className="mr-1 inline size-3 text-amber-500" />
                          {set.topics.split("\n").filter(Boolean).slice(1).join(" · ") || set.topics}
                        </p>
                      ) : null}
                      <div className="mt-2">
                        <QuestionSetMeta set={set} compact />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button size="sm" asChild className="h-9 w-full">
                        <Link href={ROUTES.exam(set.id)}>
                          <PlayCircle className="mr-1 size-3.5" /> পরীক্ষা দিন
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline" asChild className="h-9 w-full hover:border-teal-400 hover:bg-teal-500/10">
                        <Link href={ROUTES.examAnswers(set.id)}>
                          <BookOpen className="mr-1 size-3.5" /> উত্তর দেখুন
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </AnimateIn>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <Badge variant="outline" className="border-teal-500/30 text-teal-600">
              {bn(total)}টি সেট · {bn(totalPages)} পৃষ্ঠা
            </Badge>
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
            <p className="text-center text-xs text-muted-foreground/70">
              🎯 নিয়মিত অনুশীলন করুন — সাফল্য আসবেই!
            </p>
          </div>
        </>
      )}
    </div>
  );
}

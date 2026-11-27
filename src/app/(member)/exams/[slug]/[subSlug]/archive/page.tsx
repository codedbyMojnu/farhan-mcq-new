"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { ArrowLeft, BookOpen, FileText, PlayCircle } from "lucide-react";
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
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError(false);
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
        // Older cached clients / API hiccup: fall back to the plain list so
        // the archive never looks empty just because paging failed.
        try {
          const all = await questionSetService.getArchiveBySubCategorySlug(subSlug);
          if (!alive) return;
          const start = (page - 1) * PAGE_SIZE;
          setSets(all.slice(start, start + PAGE_SIZE));
          setTotal(all.length);
          setTotalPages(Math.max(1, Math.ceil(all.length / PAGE_SIZE)));
        } catch (fallbackErr) {
          console.error(err, fallbackErr);
          if (alive) setError(true);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [subSlug, page]);

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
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
            {loading
              ? "লোড হচ্ছে…"
              : `মোট ${bn(total)}টি সেট · পৃষ্ঠা ${bn(page)} / ${bn(totalPages)}`}
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="mt-6">
          <AlertDescription>
            আর্কাইভ লোড করা যায়নি। রিফ্রেশ করে আবার চেষ্টা করুন।
          </AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="mt-6">
          <ListSkeleton count={4} />
        </div>
      ) : sets.length === 0 && !error ? (
        <Card className="mt-6">
          <CardContent className="py-12 text-center">
            <FileText className="mx-auto mb-3 size-12 text-muted-foreground/50" />
            <p className="text-muted-foreground">কোনো আর্কাইভ প্রশ্নসেট নেই</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {sets.map((set, index) => (
              <Card key={set.id} className="card-hover-lift glow-on-hover flex h-full flex-col">
                <CardContent className="flex h-full flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                      {bn((page - 1) * PAGE_SIZE + index + 1)}
                    </span>
                    <QuestionSetAccessBadge set={set} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{set.title}</h3>
                    {set.topics ? (
                      <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                        {set.topics.split("\n").filter(Boolean).slice(1).join(" · ") || set.topics}
                      </p>
                    ) : null}
                    <div className="mt-2">
                      <QuestionSetMeta set={set} compact />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" className="h-9 w-full" asChild>
                      <Link href={ROUTES.exam(set.id)}>
                        <PlayCircle className="mr-1 size-3.5" /> পরীক্ষা দিন
                      </Link>
                    </Button>
                    <Button size="sm" variant="outline" className="h-9 w-full" asChild>
                      <Link href={ROUTES.examAnswers(set.id)}>
                        <BookOpen className="mr-1 size-3.5" /> উত্তর দেখুন
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <Badge variant="outline">
              {bn(total)}টি সেট · {bn(totalPages)} পৃষ্ঠা
            </Badge>
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          </div>
        </>
      )}
    </div>
  );
}

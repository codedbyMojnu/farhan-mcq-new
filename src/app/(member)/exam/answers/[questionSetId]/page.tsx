"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ContentSkeleton,
  ListSkeleton,
} from "@/components/ui/loading-skeleton";
import { Pagination } from "@/components/ui/pagination";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import type {
  QuestionSet,
  QuestionStats,
  ReviewQuestion,
} from "@/features/question-sets";
import { questionSetService } from "@/features/question-sets";
import { PreviousYearExamTags } from "@/features/questions/components/previous-year-exam-tags";
import {
  QuestionSetAccessBadge,
  QuestionSetMeta,
} from "@/features/question-sets/components/question-set-meta";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  LogIn,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import "./hide-scrollbar.css";

const OPTION_LABELS = ["ক", "খ", "গ", "ঘ"] as const;
const OPTION_KEYS = ["A", "B", "C", "D"] as const;

export default function AnswersPage({
  params,
}: {
  params: Promise<{ questionSetId: string }>;
}) {
  const { questionSetId } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 20;
  const [questionSet, setQuestionSet] = useState<QuestionSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [stats, setStats] = useState<QuestionStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [activeExplanation, setActiveExplanation] = useState<string | null>(
    null,
  );
  const [globalShowAnswers, setGlobalShowAnswers] = useState(true);
  const [hiddenAnswers, setHiddenAnswers] = useState<Set<string>>(new Set());

  // Question-set details load once; questions load per page (bounded DB reads).
  useEffect(() => {
    questionSetService
      .getById(questionSetId)
      .then(setQuestionSet)
      .catch(() => setQuestionSet(null));
  }, [questionSetId]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setLoadError(false);
      // Guests (no login) use the read-only public endpoint — no DB writes.
      if (!user) {
        try {
          const r = await fetch(`/api/v1/question-sets/public/free-answers/${questionSetId}`);
          if (!r.ok) throw new Error(`API error: ${r.status}`);
          const j = (await r.json()) as { data: ReviewQuestion[] };
          if (!alive) return;
          const all = j.data ?? [];
          const start = (page - 1) * PAGE_SIZE;
          setQuestions(all.slice(start, start + PAGE_SIZE));
          setTotal(all.length);
          setTotalPages(Math.max(1, Math.ceil(all.length / PAGE_SIZE)));
          setFavorites(new Set());
          setSubjectFilter(null);
        } catch {
          if (alive) setLoadError(true);
        } finally {
          if (alive) setLoading(false);
        }
        return;
      }
      try {
        const res = await questionSetService.getQuestionsForReviewPaged(
          questionSetId,
          page,
          PAGE_SIZE,
        );
        if (!alive) return;
        setQuestions(res.data);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setFavorites(new Set(res.data.filter((q) => q.isFavorite).map((q) => q.id)));
        setSubjectFilter(null);
      } catch (err) {
        // Paging/API hiccup must not leave the answers page empty — fall back
        // to the unpaged review endpoint and slice locally.
        try {
          const all = await questionSetService.getQuestionsForReview(questionSetId);
          if (!alive) return;
          const start = (page - 1) * PAGE_SIZE;
          setQuestions(all.slice(start, start + PAGE_SIZE));
          setTotal(all.length);
          setTotalPages(Math.max(1, Math.ceil(all.length / PAGE_SIZE)));
          setFavorites(new Set(all.filter((q) => q.isFavorite).map((q) => q.id)));
          setSubjectFilter(null);
        } catch (fallbackErr) {
          console.error(err, fallbackErr);
          if (alive) setLoadError(true);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [questionSetId, page, user]);

  const subjects = useMemo(() => {
    const subjectSet = new Set(
      questions.map((q) => q.subject).filter(Boolean) as string[],
    );
    return Array.from(subjectSet);
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    if (!subjectFilter) return questions;
    return questions.filter((q) => q.subject === subjectFilter);
  }, [questions, subjectFilter]);

  const handleShowStats = useCallback(async (questionId: string) => {
    setShowStats(true);
    setStatsLoading(true);
    try {
      const data = await questionSetService.getQuestionStats(questionId);
      setStats(data);
    } catch {
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const handleToggleFavorite = useCallback(async (questionId: string) => {
    try {
      const isFav = await questionSetService.toggleFavorite(questionId);
      setFavorites((prev) => {
        const next = new Set(prev);
        if (isFav) next.add(questionId);
        else next.delete(questionId);
        return next;
      });
    } catch {
      // ignore
    }
  }, []);

  const handleGlobalToggle = useCallback(() => {
    setGlobalShowAnswers((prev) => {
      const next = !prev;
      // Reset all individual overrides when toggling globally
      setHiddenAnswers(new Set());
      return next;
    });
  }, []);

  const handleToggleIndividual = useCallback((questionId: string) => {
    setHiddenAnswers((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
  }, []);

  const isAnswerVisible = useCallback(
    (questionId: string) => {
      const isIndividuallyToggled = hiddenAnswers.has(questionId);
      // If globally showing, individual toggle hides; if globally hiding, individual toggle shows
      return globalShowAnswers ? !isIndividuallyToggled : isIndividuallyToggled;
    },
    [globalShowAnswers, hiddenAnswers],
  );

  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        setScrollProgress(Math.round((window.scrollY / scrollHeight) * 100));
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="px-4 py-6">
        <ContentSkeleton />
      </div>
    );
  }

  if (!filteredQuestions.length) {
    const loginHref = `${ROUTES.login}?next=${encodeURIComponent(`/exam/answers/${questionSetId}`)}`;
    const registerHref = `${ROUTES.register}?next=${encodeURIComponent(`/exam/answers/${questionSetId}`)}`;
    const needsLogin = !user && questions.length === 0;
    const emptyFilter = questions.length > 0 && Boolean(subjectFilter);

    return (
      <div className="px-4 py-6 sm:px-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="size-4 mr-1" />
          ফিরে যান
        </Button>

        <Card className="mx-auto mt-8 max-w-md border-primary/20 bg-gradient-to-b from-primary/5 to-background">
          <CardContent className="flex flex-col items-center px-6 py-10 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              {needsLogin ? (
                <LogIn className="size-7" />
              ) : (
                <BookOpen className="size-7" />
              )}
            </div>

            {needsLogin ? (
              <>
                <h1 className="text-xl font-semibold tracking-tight">
                  উত্তর দেখতে লগইন করুন
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  সঠিক উত্তর, ব্যাখ্যা ও ফেভারিট সেভ করতে ফ্রি অ্যাকাউন্ট দিন —
                  একবার লগইন করলেই পুরো সেট খুলে যাবে।
                </p>
                <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button asChild className="w-full sm:w-auto">
                    <Link href={loginHref}>লগইন করুন</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full sm:w-auto">
                    <Link href={registerHref}>নতুন একাউন্ট খুলুন</Link>
                  </Button>
                </div>
              </>
            ) : emptyFilter ? (
              <>
                <h1 className="text-xl font-semibold tracking-tight">
                  এই বিষয়ে প্রশ্ন নেই
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  অন্য বিষয় বেছে নিন, অথবা সব প্রশ্ন দেখুন।
                </p>
                <Button
                  className="mt-6"
                  variant="outline"
                  onClick={() => setSubjectFilter(null)}
                >
                  সব প্রশ্ন দেখুন
                </Button>
              </>
            ) : (
              <>
                <h1 className="text-xl font-semibold tracking-tight">
                  এই সেটে প্রশ্ন নেই
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  অন্য প্রশ্নসেট বেছে নিয়ে অনুশীলন চালিয়ে যান।
                </p>
                <Button className="mt-6" asChild>
                  <Link href={ROUTES.exams}>প্রশ্নসেটে যান</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      {loadError && (
        <div className="px-4 pt-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            প্রশ্ন লোড করা যায়নি। রিফ্রেশ করে আবার চেষ্টা করুন।
          </div>
        </div>
      )}
      <div className="page-enter">
        {/* Header */}
        <div className="sticky top-14 z-50 border-b bg-white/80 backdrop-blur-md shadow-sm lg:top-0">
          <div className="flex items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="transition-transform duration-200 hover:scale-110 active:scale-95"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <h1 className="text-lg font-semibold tracking-tight">উত্তরপত্র</h1>
            <Badge variant="secondary" className="ml-1">
              {filteredQuestions.length} প্রশ্ন
            </Badge>
            <div className="ml-auto">
              <Button
                size="sm"
                variant={globalShowAnswers ? "outline" : "default"}
                onClick={handleGlobalToggle}
                className="gap-1.5 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                {globalShowAnswers ? (
                  <>
                    <EyeOff className="size-4" />
                    উত্তর লুকান
                  </>
                ) : (
                  <>
                    <Eye className="size-4" />
                    উত্তর দেখুন
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Scroll Progress */}
          <div className="h-0.5 w-full bg-gray-100">
            <div
              className="h-full scroll-progress-bar transition-all duration-300"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>

          {/* Subject Filter */}
          {subjects.length > 1 && (
            <div className="border-t bg-gray-50">
              <div className="flex gap-1 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8">
                <Button
                  size="sm"
                  variant={subjectFilter === null ? "default" : "ghost"}
                  className="h-7 text-xs shrink-0"
                  onClick={() => setSubjectFilter(null)}
                >
                  সকল ({questions.length})
                </Button>
                {subjects.map((s) => {
                  const count = questions.filter((q) => q.subject === s).length;
                  return (
                    <Button
                      key={s}
                      size="sm"
                      variant={subjectFilter === s ? "default" : "ghost"}
                      className="h-7 text-xs shrink-0"
                      onClick={() => setSubjectFilter(s)}
                    >
                      {s} ({count})
                    </Button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Question-set details — same semantic metadata as live/archive cards */}
        {questionSet ? (
          <div className="px-4 pt-5 sm:px-6 lg:px-8">
            <Card>
              <CardContent className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold tracking-tight">
                    {questionSet.title}
                  </h2>
                  <QuestionSetAccessBadge set={questionSet} />
                </div>
                <QuestionSetMeta set={questionSet} />
              </CardContent>
            </Card>
          </div>
        ) : null}

        {/* Questions - Flat View */}
        <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {filteredQuestions.map((question, qIdx) => (
            <div
              key={question.id}
              className="question-enter"
              style={{ animationDelay: `${Math.min(qIdx * 80, 400)}ms` }}
            >
              {/* Question Card */}
              <Card className="transition-all duration-300 hover:shadow-md card-breathe overflow-hidden">
                <CardContent className="py-5">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white shadow-sm">
                      {question.sortOrder}
                    </span>
                    {question.subject && (
                      <Badge variant="secondary" className="text-xs">
                        {question.subject}
                      </Badge>
                    )}
                  </div>
                  <p className="text-lg leading-relaxed whitespace-pre-wrap">
                    {question.questionText}
                  </p>
                  <PreviousYearExamTags exams={question.previousYearExams} />
                </CardContent>
              </Card>

              {/* Options */}
              <div className="mt-3 space-y-2">
                {isAnswerVisible(question.id)
                  ? OPTION_KEYS.map((key, i) => {
                      const optionText = question[
                        `option${key}` as keyof ReviewQuestion
                      ] as string;
                      const isCorrectAnswer = question.correctAnswer === key;

                      return (
                        <div
                          key={key}
                          className={`answer-reveal flex w-full items-center gap-3 rounded-xl border-2 p-3.5 transition-all duration-300 ${
                            isCorrectAnswer
                              ? "border-green-400 bg-green-50 shadow-sm correct-pulse"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          style={{ animationDelay: `${i * 80}ms` }}
                        >
                          <span
                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-lg font-bold transition-all duration-300 ${
                              isCorrectAnswer
                                ? "bg-green-500 text-white shadow-md shadow-green-500/30"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {OPTION_LABELS[i]}
                          </span>
                          <span className="text-base flex-1">{optionText}</span>
                          {isCorrectAnswer && (
                            <CheckCircle2 className="size-5 text-green-500 animate-[iconBounce_0.4s_ease]" />
                          )}
                        </div>
                      );
                    })
                  : OPTION_KEYS.map((key, i) => {
                      const optionText = question[
                        `option${key}` as keyof ReviewQuestion
                      ] as string;

                      return (
                        <div
                          key={key}
                          className="flex w-full items-center gap-3 rounded-xl border-2 border-gray-200 p-3.5 transition-all duration-200 hover:border-gray-300 hover:bg-gray-50/50"
                          style={{ animationDelay: `${i * 50}ms` }}
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full text-lg font-bold bg-gray-100 text-gray-600">
                            {OPTION_LABELS[i]}
                          </span>
                          <span className="text-base flex-1">{optionText}</span>
                        </div>
                      );
                    })}
              </div>

              {/* Action Buttons */}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={isAnswerVisible(question.id) ? "outline" : "default"}
                  onClick={() => handleToggleIndividual(question.id)}
                  className="gap-1.5 transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  {isAnswerVisible(question.id) ? (
                    <>
                      <EyeOff className="size-4" />
                      উত্তর লুকান
                    </>
                  ) : (
                    <>
                      <Eye className="size-4" />
                      উত্তর দেখুন
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleShowStats(question.id)}
                  className="transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  <BarChart3 className="size-4 mr-1" />
                  বিশ্লেষণ
                </Button>
                {question.explanation && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveExplanation(question.explanation!)}
                    className="transition-all duration-200 hover:scale-105 active:scale-95"
                  >
                    <BookOpen className="size-4 mr-1" />
                    ব্যাখ্যা
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleFavorite(question.id)}
                  className={`transition-all duration-200 hover:scale-105 active:scale-95 ${
                    favorites.has(question.id)
                      ? "text-rose-500 border-rose-200 bg-rose-50"
                      : ""
                  }`}
                >
                  <Heart
                    className={`size-4 mr-1 transition-transform duration-300 ${
                      favorites.has(question.id)
                        ? "fill-rose-500 scale-110 heart-pop"
                        : ""
                    }`}
                  />
                  ফেভারিট
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Explanation Dialog */}
      <Dialog
        open={activeExplanation !== null}
        onOpenChange={(open) => {
          if (!open) setActiveExplanation(null);
        }}
      >
        <DialogContent className="max-h-[80vh] overflow-y-auto w-full sm:max-w-lg p-4 sm:p-6 hide-scrollbar">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="size-5 text-primary" />
              ব্যাখ্যা
            </DialogTitle>
          </DialogHeader>
          <div className="prose prose-sm max-w-none whitespace-pre-wrap page-enter rounded-lg bg-muted/30 p-4">
            {activeExplanation?.replace(/\\r\\n|\\r|\\n/g, "\n")}
          </div>
        </DialogContent>
      </Dialog>

      {/* Stats Dialog */}
      <Dialog open={showStats} onOpenChange={setShowStats}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="size-5" />
              প্রশ্ন বিশ্লেষণ
            </DialogTitle>
          </DialogHeader>
          {statsLoading ? (
            <ListSkeleton count={4} />
          ) : stats ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-lg bg-gray-50">
                <span>মোট উত্তরদাতা</span>
                <span className="font-bold text-lg">{stats.totalAttempts}</span>
              </div>
              {stats.totalAttempts > 0 && (
                <>
                  <div className="flex justify-between items-center p-3 rounded-lg bg-green-50">
                    <span className="text-green-700">সঠিক উত্তর</span>
                    <div className="text-right">
                      <span className="font-bold text-lg text-green-700">
                        {stats.correctCount}
                      </span>
                      <span className="text-sm text-green-600 ml-2">
                        (
                        {Math.round(
                          (stats.correctCount / stats.totalAttempts) * 100,
                        )}
                        %)
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-lg bg-red-50">
                    <span className="text-red-700">ভুল উত্তর</span>
                    <div className="text-right">
                      <span className="font-bold text-lg text-red-700">
                        {stats.wrongCount}
                      </span>
                      <span className="text-sm text-red-600 ml-2">
                        (
                        {Math.round(
                          (stats.wrongCount / stats.totalAttempts) * 100,
                        )}
                        %)
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-lg bg-gray-50">
                    <span className="text-gray-600">উত্তর দেওয়া হয়নি</span>
                    <div className="text-right">
                      <span className="font-bold text-lg text-gray-600">
                        {stats.unansweredCount}
                      </span>
                      <span className="text-sm text-gray-500 ml-2">
                        (
                        {Math.round(
                          (stats.unansweredCount / stats.totalAttempts) * 100,
                        )}
                        %)
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">
              তথ্য পাওয়া যায়নি
            </p>
          )}
        </DialogContent>
      </Dialog>

      {!loading && totalPages > 1 && (
        <div className="mt-6 flex flex-col items-center gap-2">
          <Badge variant="outline" className="border-teal-500/30">
            মোট {total} প্রশ্ন · পৃষ্ঠা {page} / {totalPages}
          </Badge>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
        </div>
      )}
    </>
  );
}

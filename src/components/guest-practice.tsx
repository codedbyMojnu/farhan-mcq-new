"use client";

import { Badge } from "@/components/ui/badge";
import { HiddenBadge } from "@/components/hidden-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ContentSkeleton } from "@/components/ui/loading-skeleton";
import { Progress } from "@/components/ui/progress";
import { examCategoryService } from "@/features/exam-categories";
import type { ExamCategory } from "@/features/exam-categories";
import { apiClient } from "@/lib/api-client";
import { questionSetService } from "@/features/question-sets";
import type { ExamQuestion, QuestionSet, ReviewQuestion } from "@/features/question-sets";
import { subExamCategoryService } from "@/features/sub-exam-categories";
import type { SubExamCategory } from "@/features/sub-exam-categories";
import { useAuth } from "@/features/auth";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, FileText,
  LockKeyhole, Play, Star, Tag, Trophy,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const WA = "https://wa.me/8801788262433?text=%E0%A6%AC%E0%A6%87";
const LABELS = ["ক", "খ", "গ", "ঘ"];
const KEYS = ["A", "B", "C", "D"] as const;
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)] ?? d);
const clean = (s: string) => s.replace(/^\s*[কখগঘ][\).]\s*/, "");
const practicePath = (category: string, sub?: string, set?: string) =>
  `/mcq/practice/${category}${sub ? `/${sub}` : ""}${set ? `/${set}` : ""}`;

// Set topics arrive either newline-separated (book sets) or comma-separated
// (generated sets), sometimes HTML-escaped. Normalize both into clean chips.
function topicList(raw?: string | null): string[] {
  let value = raw ?? "";
  for (let i = 0; i < 4; i++) {
    value = value.replace(/&amp;/gi, "&").replace(/&#38;/g, "&").replace(/&quot;/gi, '"');
  }
  const lines = value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const parts = lines.length > 1
    ? lines
    : lines[0]?.split(/\s*,\s*/).map((x) => x.trim()).filter(Boolean) ?? [];
  return parts.filter((t, i) => parts.indexOf(t) === i);
}

function TopicChips({ topics }: { topics?: string | null }) {
  const items = topicList(topics);
  if (!items.length) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <Tag className="size-3 shrink-0 text-[#5fe6f0]" />
      {items.slice(0, 6).map((t) => (
        <span key={t} className="rounded-full border border-white/12 bg-white/5 px-2 py-0.5 text-[11px] text-[#c9d6ea]">
          {t}
        </span>
      ))}
      {items.length > 6 && <span className="text-[11px] text-[#9fb3c8]">+{items.length - 6}</span>}
    </div>
  );
}

function GuestShell({ step, title, subtitle, back, children }: {
  step: number; title: string; subtitle: string; back?: string; children: React.ReactNode;
}) {
  const { user } = useAuth();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5fe6f0]">ফ্রি প্র্যাকটিস · ধাপ {bn(step)}</p>
          <h1 className="cine-page-title mt-1">{title}</h1>
          <p className="cine-page-sub mt-2 max-w-2xl">{subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a className="cine-btn" href={WA} target="_blank" rel="noreferrer"><BookOpen className="size-4" /> বই অর্ডার ৳১৯৯</a>
          <Link className="cine-btn ghost" href={user ? "/subscriptions" : "/register?next=/mcq"}>
            <Star className="size-4" /> সাবস্ক্রিপশন
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
        {["পরীক্ষা", "সাব-ক্যাটাগরি", "প্রশ্নসেট", "ফলাফল"].map((label, i) => (
          <span key={label} className={`rounded-full border px-3 py-1 ${i + 1 === step ? "border-[#f4b942] bg-[#f4b94218] text-[#ffe0a0]" : "border-white/12 text-[#9fb3c8]"}`}>
            {bn(i + 1)}. {label}
          </span>
        ))}
      </div>

      {back && (
        <Link href={back} className="mt-5 inline-flex items-center gap-2 text-sm text-[#c9d6ea] hover:text-white">
          <ArrowLeft className="size-4" /> আগের ধাপ
        </Link>
      )}

      <div className="mt-5">{children}</div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-[#f4b94233] bg-[#f4b94208] p-6 text-center">
        <Trophy className="size-5 text-[#f4b942]" />
        <p className="text-sm text-[#c9d6ea]">আরও ১,০০০+ প্রশ্ন, ব্যাখ্যা ও সুপার ১০০ চাই?</p>
        <a className="cine-btn sm" href={WA} target="_blank" rel="noreferrer">বই অর্ডার করুন</a>
        <Link className="cine-btn ghost sm" href={user ? "/subscriptions" : "/register?next=/mcq"}>সাবস্ক্রিপশন দেখুন</Link>
      </div>
    </div>
  );
}

export function GuestCategoryPage() {
  const [categories, setCategories] = useState<ExamCategory[]>([]);
  useEffect(() => { examCategoryService.getAll().then(setCategories).catch(() => setCategories([])); }, []);
  return (
    <GuestShell step={1} title="পরীক্ষা বেছে নিন" subtitle="যে পরীক্ষার প্রস্তুতি করছেন, সেটি বেছে নিন। পরের ধাপে সাব-ক্যাটাগরি দেখাবে।">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => (
          <Link key={c.slug} href={practicePath(c.slug)} className="flex items-center gap-3 rounded-xl border border-white/12 bg-white/5 p-4 transition hover:border-[#f4b942] hover:bg-[#f4b94212]">
            <span className="text-xl">{c.icon || "📘"}</span>
            <span className="text-sm font-semibold text-white">{c.name}</span>
            <HiddenBadge isActive={c.isActive} />
          </Link>
        ))}
      </div>
    </GuestShell>
  );
}

export function GuestSubCategoryPage({ categorySlug }: { categorySlug: string }) {
  const [subs, setSubs] = useState<SubExamCategory[]>([]);
  const [category, setCategory] = useState<ExamCategory | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      examCategoryService.getBySlug(categorySlug),
      subExamCategoryService.getByCategorySlug(categorySlug),
    ]).then(([cat, list]) => {
      if (!alive) return;
      setCategory(cat);
      setSubs(list);
    }).catch(() => {
      if (!alive) return;
      setCategory(null);
      setSubs([]);
    }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [categorySlug]);

  const visible = subs.filter((s) => !s.isAdminOnly);
  return (
    <GuestShell
      step={2}
      title={`${category?.name ?? "পরীক্ষা"} — সাব-ক্যাটাগরি`}
      subtitle="এখন আপনার বিষয় বা সাব-ক্যাটাগরি বেছে নিন। প্রতিটি সাব-ক্যাটাগরির ফ্রি প্রশ্নসেট এখানে খেলা যাবে।"
      back="/mcq"
    >
      {loading ? <ContentSkeleton /> : visible.length === 0 ? (
        <div className="rounded-xl border border-white/12 bg-white/5 px-4 py-10 text-center text-sm text-[#9fb3c8]">
          এই ক্যাটাগরিতে এখনো কোনো সাব-ক্যাটাগরি যোগ হয়নি
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {visible.map((s) => (
            <Link key={s.id} href={practicePath(categorySlug, s.slug)}
              className="card-hover-lift flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/5 px-4 py-4 transition hover:border-[#f4b942] hover:bg-[#f4b94212]">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold text-white">{s.name}</span>
                <HiddenBadge isActive={s.isActive} />
              </span>
              <ArrowRight className="size-5 shrink-0 text-[#9fb3c8]" />
            </Link>
          ))}
        </div>
      )}
    </GuestShell>
  );
}

const GUEST_PAGE_SIZE = 12;

function GuestPagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
      <button className="cine-btn ghost sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>আগের</button>
      <Badge variant="outline" className="border-white/15 text-[#c9d6ea]">{bn(page)} / {bn(totalPages)}</Badge>
      <button className="cine-btn ghost sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>পরের</button>
    </div>
  );
}

export function GuestSetListPage({ categorySlug, subSlug }: { categorySlug: string; subSlug: string }) {
  const { isAdmin } = useAuth();
  const [sets, setSets] = useState<QuestionSet[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    (async () => {
      let archive: QuestionSet[] = [];
      let pages = 1;
      let count = 0;
      try {
        const res = await questionSetService.getArchiveBySubCategorySlugPaged(subSlug, page, GUEST_PAGE_SIZE);
        if (!alive) return;
        archive = res.data ?? [];
        pages = res.totalPages ?? 1;
        count = res.total ?? archive.length;
      } catch {
        try {
          const all = await questionSetService.getArchiveBySubCategorySlug(subSlug);
          if (!alive) return;
          const start = (page - 1) * GUEST_PAGE_SIZE;
          archive = all.slice(start, start + GUEST_PAGE_SIZE);
          count = all.length;
          pages = Math.max(1, Math.ceil(count / GUEST_PAGE_SIZE));
        } catch { if (alive) { archive = []; count = 0; pages = 1; } }
      }
      if (!alive) return;
      let live: QuestionSet | null = null;
      try { live = await questionSetService.getLiveBySubCategorySlug(subSlug); } catch { /* no live set */ }
      if (!alive) return;
      setSets(page === 1 && live ? [live, ...archive] : archive);
      setTotal(count);
      setTotalPages(pages);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [subSlug, page]);

  // Admins have free access to every set, paid or inactive.
  const free = useMemo(() => sets.filter((s) => isAdmin || s.isFree), [sets, isAdmin]);
  const paid = useMemo(() => isAdmin ? [] : sets.filter((s) => !s.isFree), [sets, isAdmin]);

  return (
    <GuestShell
      step={3}
      title="প্রশ্নসেট বেছে নিন"
      subtitle="পরীক্ষা দিন অথবা উত্তর-ব্যাখ্যা দেখুন। যেকোনো একটি বেছে নিন—সব কিছু ব্রাউজারেই চলবে, কোনো তথ্য সেভ হবে না।"
      back={practicePath(categorySlug)}
    >
      <div className="mb-4 flex items-center justify-between text-xs text-[#9fb3c8]">
        <span>মোট {bn(total)}টি সেট</span>
        <span>পৃষ্ঠা {bn(page)} / {bn(totalPages)}</span>
      </div>
      {loading ? <ContentSkeleton /> : sets.length === 0 ? (
        <div className="rounded-xl border border-white/12 bg-white/5 px-4 py-10 text-center text-sm text-[#9fb3c8]">
          কোনো প্রশ্নসেট পাওয়া যায়নি
        </div>
      ) : (
        <>
          <div className="grid gap-3 lg:grid-cols-2">
            {free.map((s, i) => (
              <Card key={s.id} className="card-hover-lift border-white/12 bg-white/5">
                <CardContent className="flex h-full flex-col gap-3 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f4b94222] text-xs font-bold text-[#ffe0a0]">
                      {bn((page - 1) * GUEST_PAGE_SIZE + i + 1)}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {s.isLive && <Badge className="bg-emerald-500/20 text-emerald-300">LIVE</Badge>}
                      <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-300">{isAdmin && !s.isFree ? "অ্যাডমিন" : "ফ্রি"}</Badge>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="line-clamp-2 flex flex-wrap items-center gap-2 font-bold text-white">{s.title}<HiddenBadge isActive={s.isActive} /></h2>
                    <p className="mt-1 line-clamp-1 text-xs text-[#9fb3c8]">
                      {topicList(s.topics).slice(1).join(" · ") || topicList(s.topics).join(" · ")}
                    </p>
                    <p className="mt-2 text-xs text-[#9fb3c8]">
                      {s.subject} · {bn(s.duration)} মিনিট · {bn(s.totalMarks)} নম্বর · {bn(s.questionCount ?? 0)} প্রশ্ন
                    </p>
                    <TopicChips topics={s.topics} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button asChild size="sm"><Link href={`${practicePath(categorySlug, subSlug, s.id)}?mode=exam&duration=${s.duration}`}><Play className="mr-1 size-3.5" /> পরীক্ষা দিন</Link></Button>
                    <Button asChild size="sm" variant="outline"><Link href={`${practicePath(categorySlug, subSlug, s.id)}?mode=answers`}><FileText className="mr-1 size-3.5" /> উত্তর দেখুন</Link></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {paid.map((s, i) => (
              <Card key={s.id} className="border-[#f4b94233] bg-[#f4b94208]">
                <CardContent className="flex h-full flex-col gap-3 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f4b94222] text-xs font-bold text-[#ffe0a0]">
                      {bn((page - 1) * GUEST_PAGE_SIZE + free.length + i + 1)}
                    </span>
                    <Badge variant="outline" className="border-[#f4b94255] text-[#ffe0a0]"><LockKeyhole className="mr-1 size-3" />প্রিমিয়াম</Badge>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="line-clamp-2 flex flex-wrap items-center gap-2 font-bold text-white">{s.title}<HiddenBadge isActive={s.isActive} /></h2>
                    <p className="mt-1 text-xs text-[#9fb3c8]">এই সেট আনলক করতে বই বা সাবস্ক্রিপশন নিন।</p>
                    <TopicChips topics={s.topics} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <a className="cine-btn sm justify-center" href={WA} target="_blank" rel="noreferrer">বই নিন</a>
                    <Link className="cine-btn ghost sm justify-center" href="/subscriptions">সাবস্ক্রিপশন</Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <GuestPagination page={page} totalPages={totalPages} onPage={setPage} />
        </>
      )}
    </GuestShell>
  );
}

export function GuestExamPage({ categorySlug, subSlug, setId, mode, duration = 30, backHref, answersHref }: {
  categorySlug?: string; subSlug?: string; setId: string; mode: "exam" | "answers"; duration?: number;
  /** Where the shell and result screen return to. Shop sets pass their own page; platform sets use the practice path. */
  backHref?: string; answersHref?: string;
}) {
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [review, setReview] = useState<ReviewQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const [showAnswers, setShowAnswers] = useState(true);
  const [openExplanation, setOpenExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const back = backHref ?? practicePath(categorySlug ?? "", subSlug);

  useEffect(() => {
    setLoading(true); setError(null); setResult(null); setAnswers({}); setPage(0);
    setTimeLeft(mode === "exam" ? duration * 60 : 0);
    (async () => {
      try {
        const endpoint = mode === "exam"
          ? `/v1/question-sets/public/free-questions/${setId}`
          : `/v1/question-sets/public/free-answers/${setId}`;
        // apiClient attaches the admin token when logged in, so admins can open
        // paid/inactive sets. Guests still use the same read-only public endpoints.
        const j = await apiClient.get<{ data: ExamQuestion[] | ReviewQuestion[] }>(endpoint);
        if (mode === "exam") setQuestions(j.data as ExamQuestion[]);
        else setReview(j.data as ReviewQuestion[]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "প্রশ্ন লোড করা যায়নি।");
      } finally { setLoading(false); }
    })();
  }, [setId, mode, duration]);

  useEffect(() => {
    if (mode !== "exam" || result || loading || timeLeft <= 0) return;
    const t = window.setInterval(() => setTimeLeft((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(t);
  }, [mode, result, loading, timeLeft]);

  useEffect(() => {
    if (mode === "exam" && timeLeft === 0 && loading === false && duration > 0 && !result && questions.length > 0) {
      void submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const submit = async () => {
    setLoading(true);
    try {
      const j = await apiClient.get<{ data: ReviewQuestion[] }>(`/v1/question-sets/public/free-answers/${setId}`);
      const key = j.data || [];
      let correct = 0;
      questions.forEach((q, i) => {
        const shown = answers[q.id];
        const pos = shown ? KEYS.indexOf(shown as (typeof KEYS)[number]) : -1;
        const original = pos >= 0 ? q.optionOrder?.[pos] : undefined;
        if (original && original === key[i]?.correctAnswer) correct++;
      });
      setResult({ correct, total: questions.length });
    } catch { setError("ফলাফল হিসাব করা যায়নি।"); }
    finally { setLoading(false); }
  };

  const minute = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const second = (timeLeft % 60).toString().padStart(2, "0");
  const answered = Object.keys(answers).length;

  return (
    <GuestShell
      step={4}
      title={mode === "exam" ? "পরীক্ষা দিন" : "উত্তর ও ব্যাখ্যা"}
      subtitle={mode === "exam" ? "সময় শেষ হলে বা জমা দিলে ফলাফল দেখাবে। কোনো উত্তর ডাটাবেসে সেভ হবে না।" : "সঠিক উত্তর সবুজে দেখানো হয়েছে। নিচে ব্যাখ্যাও পড়ুন।"}
      back={back}
    >
      {error && <div className="mb-4 rounded-xl border border-[#ef6f6c55] bg-[#ef6f6c18] px-4 py-3 text-sm text-[#ffd7d5]">{error}</div>}
      {loading ? <ContentSkeleton /> : mode === "exam" ? (
        result ? (
          <Card className="border-[#f4b94255] bg-[#f4b9420d]">
            <CardContent className="py-10 text-center">
              <Trophy className="mx-auto size-12 text-[#f4b942]" />
              <h2 className="mt-3 text-2xl font-extrabold text-white">আপনার ফলাফল</h2>
              <p className="mt-2 text-4xl font-extrabold text-[#f4b942]">{bn(result.correct)} / {bn(result.total)}</p>
              <p className="mt-1 text-sm text-[#9fb3c8]">এটি শুধু একটি ফ্রি প্র্যাকটিস—কোনো ফলাফল সেভ করা হয়নি।</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild variant="outline"><Link href={answersHref ?? `${back}/${setId}?mode=answers`}><FileText className="size-4" /> উত্তর-ব্যাখ্যা দেখুন</Link></Button>
                <a className="cine-btn" href={WA} target="_blank" rel="noreferrer">পুরো বই নিন <ArrowRight className="size-4" /></a>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <Badge className="bg-[#0fa3b1] text-white"><Clock className="mr-1 size-3" />{minute}:{second}</Badge>
              <span className="text-xs text-[#9fb3c8]">{bn(answered)}/{bn(questions.length)} উত্তর</span>
            </div>
            <Progress value={questions.length ? (answered / questions.length) * 100 : 0} />
            <div className="mt-5 space-y-3">
              {questions.map((q, i) => (
                <Card key={q.id} className="card-breathe">
                  <CardContent className="py-5">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-full bg-[#f4b942] text-sm font-extrabold text-[#0b1a33]">{bn(i + 1)}</span>
                      <p className="whitespace-pre-wrap font-semibold text-white">{q.questionText}</p>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {KEYS.map((k, idx) => (
                        <button key={k} onClick={() => setAnswers((a) => ({ ...a, [q.id]: k }))}
          data-testid={`option-${k}`}
                          className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${answers[q.id] === k ? "border-[#f4b942] bg-[#f4b94218] text-white ring-2 ring-[#f4b94255]" : "border-white/12 bg-white/5 text-[#dbe7f6]"}`}>
                          <span className="flex size-7 items-center justify-center rounded-full bg-white/10 font-bold">{LABELS[idx]}</span>
                          <span>{q[`option${k}` as keyof ExamQuestion] as string}</span>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="sticky bottom-20 z-30 mt-6 flex justify-center">
              <Button size="lg" className="bg-[#f4b942] text-[#0b1a33]" onClick={submit} data-testid="guest-submit" disabled={!questions.length}>
                <Trophy className="size-4" /> পরীক্ষা জমা দিন
              </Button>
            </div>
          </>
        )
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Badge variant="secondary" className="bg-[#0fa3b122] text-[#c9d6ea]">{bn(review.length)} প্রশ্ন</Badge>
            <Button variant="outline" size="sm" onClick={() => setShowAnswers((v) => !v)}>
              {showAnswers ? "উত্তর লুকান" : "উত্তর দেখুন"}
            </Button>
          </div>
          <Progress value={((page + 1) / Math.max(1, Math.ceil(review.length / 20))) * 100} />
          <div className="mt-5 space-y-3">
            {review.slice(page * 20, page * 20 + 20).map((q, i) => (
              <Card key={q.id} className="card-breathe">
                <CardContent className="py-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-full bg-[#f4b942] text-sm font-extrabold text-[#0b1a33]">{bn(page * 20 + i + 1)}</span>
                    <p className="whitespace-pre-wrap font-semibold text-white">{q.questionText}</p>
                    <span className="ml-auto text-xs text-[#9fb3c8]">{q.subject}</span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {KEYS.map((k, idx) => {
                      const ok = showAnswers && q.correctAnswer === k;
                      return (
                        <div key={k} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${ok ? "border-emerald-400 bg-emerald-500/10 text-white" : "border-white/10 text-[#9fb3c8]"}`}>
                          <span className="font-bold">{LABELS[idx]}</span>
                          <span>{clean(q[`option${k}` as keyof ReviewQuestion] as string)}</span>
                          {ok && <CheckCircle2 className="ml-auto size-4 shrink-0 text-emerald-400" />}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => setOpenExplanation((v) => (v === q.id ? null : q.id))}>
                      <FileText className="mr-1 size-3.5" /> ব্যাখ্যা
                    </Button>
                  </div>
                  {openExplanation === q.id && q.explanation && (
                    <p className="mt-3 whitespace-pre-wrap rounded-lg bg-white/5 p-3 text-sm leading-relaxed text-[#c9d6ea]">
                      {q.explanation.replace(/\\r\\n|\\r|\\n/g, "\n")}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          <GuestPagination page={page + 1} totalPages={Math.max(1, Math.ceil(review.length / 20))} onPage={(p) => setPage(p - 1)} />
        </>
      )}
    </GuestShell>
  );
}

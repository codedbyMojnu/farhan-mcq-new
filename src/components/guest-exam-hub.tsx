"use client";

import { AnimateIn } from "@/components/ui/animate-in";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ContentSkeleton } from "@/components/ui/loading-skeleton";
import { Progress } from "@/components/ui/progress";
import { examCategoryService } from "@/features/exam-categories";
import type { ExamCategory } from "@/features/exam-categories";
import { questionSetService } from "@/features/question-sets";
import type { ExamQuestion, QuestionSet, ReviewQuestion } from "@/features/question-sets";
import { subExamCategoryService } from "@/features/sub-exam-categories";
import type { SubExamCategory } from "@/features/sub-exam-categories";
import { useAuth } from "@/features/auth";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, FileText,
  LockKeyhole, Play, Sparkles, Star, Trophy, XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

const WA = "https://wa.me/8801788262433?text=%E0%A6%AC%E0%A6%87";
const LABELS = ["ক", "খ", "গ", "ঘ"];
const KEYS = ["A", "B", "C", "D"] as const;
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)] ?? d);
const clean = (s: string) => s.replace(/^\s*[কখগঘ][\).]\s*/, "");

type Mode = "select" | "exam" | "answers";

export function GuestExamHub() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<ExamCategory[]>([]);
  const [subs, setSubs] = useState<SubExamCategory[]>([]);
  const [sets, setSets] = useState<QuestionSet[]>([]);
  const [catSlug, setCatSlug] = useState("");
  const [subSlug, setSubSlug] = useState("");
  const [selected, setSelected] = useState<QuestionSet | null>(null);
  const [mode, setMode] = useState<Mode>("select");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [review, setReview] = useState<ReviewQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    examCategoryService.getAll().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!catSlug) return;
    subExamCategoryService.getByCategorySlug(catSlug).then(setSubs).catch(() => setSubs([]));
    setSubSlug(""); setSets([]); setSelected(null);
  }, [catSlug]);

  useEffect(() => {
    if (!subSlug) return;
    Promise.all([
      questionSetService.getLiveBySubCategorySlug(subSlug),
      questionSetService.getArchiveBySubCategorySlug(subSlug),
    ]).then(([live, archive]) => setSets(live ? [live, ...archive] : archive)).catch(() => setSets([]));
    setSelected(null);
  }, [subSlug]);

  useEffect(() => {
    if (mode !== "exam" || result || timeLeft <= 0) return;
    const t = window.setInterval(() => setTimeLeft((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(t);
  }, [mode, result, timeLeft]);

  const freeSets = useMemo(() => sets.filter((s) => s.isFree), [sets]);
  const paidSets = useMemo(() => sets.filter((s) => !s.isFree), [sets]);

  const startExam = async (set: QuestionSet) => {
    setSelected(set); setMode("exam"); setLoading(true); setError(null);
    setAnswers({}); setResult(null); setTimeLeft(set.duration * 60); setPage(0);
    try {
      const r = await fetch(`/api/v1/question-sets/public/free-questions/${set.id}`);
      if (!r.ok) throw new Error("এই সেট এখন উপলব্ধ নয়।");
      const json = (await r.json()) as { data: ExamQuestion[] };
      setQuestions(json.data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "প্রশ্ন লোড করা যায়নি।");
      setQuestions([]);
    } finally { setLoading(false); }
  };

  const showAnswers = async (set: QuestionSet) => {
    setSelected(set); setMode("answers"); setLoading(true); setError(null); setPage(0);
    try {
      const r = await fetch(`/api/v1/question-sets/public/free-answers/${set.id}`);
      if (!r.ok) throw new Error("উত্তর লোড করা যায়নি।");
      const json = (await r.json()) as { data: ReviewQuestion[] };
      setReview(json.data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "উত্তর লোড করা যায়নি।");
      setReview([]);
    } finally { setLoading(false); }
  };

  const submit = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/v1/question-sets/public/free-answers/${selected.id}`);
      const json = (await r.json()) as { data: ReviewQuestion[] };
      const key = json.data || [];
      let correct = 0;
      questions.forEach((q, i) => {
        const shown = answers[q.id];
        if (!shown || !key[i]) return;
        const pos = KEYS.indexOf(shown as (typeof KEYS)[number]);
        const original = pos >= 0 ? q.optionOrder?.[pos] : undefined;
        if (original && original === key[i]!.correctAnswer) correct++;
      });
      setResult({ correct, total: questions.length });
    } catch {
      setError("ফলাফল হিসাব করা যায়নি।");
    } finally { setLoading(false); }
  };

  const backToSelect = () => {
    setMode("select"); setSelected(null); setQuestions([]); setReview([]); setResult(null); setError(null);
  };

  const minute = Math.floor(timeLeft / 60).toString().padStart(2, "0");
  const second = (timeLeft % 60).toString().padStart(2, "0");
  const answeredCount = Object.keys(answers).length;

  const questionCard = (q: ExamQuestion, i: number) => (
    <Card key={q.id} className="question-enter card-breathe" style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}>
      <CardContent className="py-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-[#f4b942] text-sm font-extrabold text-[#0b1a33]">{bn(i + 1)}</span>
          {q.subject && <Badge variant="secondary" className="text-xs">{q.subject}</Badge>}
          <span className="ml-auto text-xs text-[#9fb3c8]">{answeredCount}/{questions.length} উত্তর</span>
        </div>
        <p className="whitespace-pre-wrap text-lg leading-relaxed text-white">{q.questionText}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {KEYS.map((k, idx) => {
            const text = q[`option${k}` as keyof ExamQuestion] as string;
            const chosen = answers[q.id] === k;
            return (
              <button
                key={k}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: k }))}
                className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                  chosen ? "border-[#f4b942] bg-[#f4b94218] text-white ring-2 ring-[#f4b94255]" : "border-white/12 bg-white/5 text-[#dbe7f6] hover:border-[#0fa3b1]"
                }`}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/10 font-bold">{LABELS[idx]}</span>
                <span>{text}</span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <AnimateIn variant="fade-up">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5fe6f0]">ফ্রি প্র্যাকটিস</p>
            <h1 className="cine-page-title mt-1">এখনই পরীক্ষা দিন — লগইন লাগবে না</h1>
            <p className="cine-page-sub mt-2 max-w-2xl">বেছে নিন পরীক্ষা, সাব-ক্যাটাগরি ও ফ্রি প্রশ্নসেট। উত্তর দিন অথবা উত্তর-ব্যাখ্যা দেখুন—সব কিছু ব্রাউজারেই, কোনো তথ্য সেভ না করে।</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className="cine-btn" href={WA} target="_blank" rel="noreferrer"><BookOpen className="size-4" /> বই অর্ডার ৳১৯৯</a>
            <Link className="cine-btn ghost" href={user ? "/subscriptions" : "/register?next=/mcq"}><Star className="size-4" /> সাবস্ক্রিপশন</Link>
          </div>
        </div>
      </AnimateIn>

      {error && <div className="mt-6 rounded-xl border border-[#ef6f6c55] bg-[#ef6f6c18] px-4 py-3 text-sm text-[#ffd7d5]">{error}</div>}

      {mode === "select" && (
        <div className="mt-8 space-y-6">
          <section>
            <div className="mb-3 flex items-center gap-2"><Step n={1} /><h2 className="text-lg font-bold text-white">পরীক্ষা বেছে নিন</h2></div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {categories.map((c) => (
                <button
                  key={c.slug}
                  onClick={() => setCatSlug(c.slug)}
                  className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${catSlug === c.slug ? "border-[#f4b942] bg-[#f4b94212]" : "border-white/12 bg-white/5 hover:border-[#0fa3b1]"}`}
                >
                  <span className="text-xl">{c.icon || "📘"}</span>
                  <span className="text-sm font-semibold text-white">{c.name}</span>
                </button>
              ))}
            </div>
          </section>

          {catSlug && (
            <section>
              <div className="mb-3 flex items-center gap-2"><Step n={2} /><h2 className="text-lg font-bold text-white">সাব-ক্যাটাগরি</h2></div>
              <div className="flex flex-wrap gap-2">
                {subs.filter((s) => !s.isAdminOnly).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSubSlug(s.slug)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${subSlug === s.slug ? "border-[#f4b942] bg-[#f4b94218] text-[#ffe0a0]" : "border-white/12 bg-white/5 text-[#c9d6ea] hover:border-[#0fa3b1]"}`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </section>
          )}

          {subSlug && (
            <section>
              <div className="mb-3 flex items-center gap-2"><Step n={3} /><h2 className="text-lg font-bold text-white">প্রশ্নসেট বেছে নিন</h2><Badge className="bg-[#0fa3b1] text-white">{bn(freeSets.length)} ফ্রি</Badge></div>
              {loading ? <ContentSkeleton /> : (
                <div className="space-y-3">
                  {freeSets.map((s) => (
                    <Card key={s.id} className="card-hover-lift">
                      <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2"><Badge variant="secondary" className="bg-emerald-500/15 text-emerald-300">ফ্রি</Badge><span className="text-xs text-[#9fb3c8]">{bn(s.questionCount ?? 0)} প্রশ্ন</span></div>
                          <h3 className="mt-1 font-bold text-white">{s.title}</h3>
                          <p className="text-xs text-[#9fb3c8]">{s.subject} · {s.duration} মিনিট · {s.totalMarks} নম্বর</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => startExam(s)}><Play className="size-4" /> পরীক্ষা দিন</Button>
                          <Button size="sm" variant="outline" onClick={() => showAnswers(s)}><FileText className="size-4" /> উত্তর দেখুন</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {paidSets.map((s) => (
                    <Card key={s.id} className="border-[#f4b94233] bg-[#f4b94208]">
                      <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2"><LockKeyhole className="size-4 text-[#f4b942]" /><Badge variant="outline" className="border-[#f4b94255] text-[#ffe0a0]">প্রিমিয়াম</Badge></div>
                          <h3 className="mt-1 font-bold text-white">{s.title}</h3>
                          <p className="text-xs text-[#9fb3c8]">এই সেট আনলক করতে বই বা সাবস্ক্রিপশন নিন।</p>
                        </div>
                        <div className="flex gap-2">
                          <a className="cine-btn sm" href={WA} target="_blank" rel="noreferrer">বই নিন</a>
                          <Link className="cine-btn ghost sm" href={user ? "/subscriptions" : "/register?next=/mcq"}>সাবস্ক্রিপশন</Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {mode !== "select" && selected && (
        <div className="mt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" onClick={backToSelect}><ArrowLeft className="size-4" /> সেট বদলান</Button>
            <div className="flex items-center gap-3">
              {mode === "exam" && !result && <Badge className={`${timeLeft < 60 ? "bg-[#ef6f6c]" : "bg-[#0fa3b1]"} text-white`}><Clock className="mr-1 size-3" />{minute}:{second}</Badge>}
              <Badge variant="secondary">{bn(selected.questionCount ?? 0)} প্রশ্ন</Badge>
            </div>
          </div>

          {mode === "exam" && !result && (
            <>
              <div className="mb-4"><Progress value={questions.length ? (answeredCount / questions.length) * 100 : 0} /><p className="mt-1 text-xs text-[#9fb3c8]">{bn(answeredCount)}/{bn(questions.length)} উত্তর দিয়েছেন</p></div>
              {loading ? <ContentSkeleton /> : questions.map(questionCard)}
              <div className="sticky bottom-20 z-30 mt-6 flex justify-center">
                <Button size="lg" className="bg-[#f4b942] text-[#0b1a33] hover:bg-[#ffd36e]" onClick={submit} disabled={loading || !questions.length}>
                  <Trophy className="size-4" /> পরীক্ষা জমা দিন
                </Button>
              </div>
            </>
          )}

          {mode === "exam" && result && (
            <Card className="border-[#f4b94255] bg-[#f4b9420d]">
              <CardContent className="py-10 text-center">
                <Trophy className="mx-auto size-12 text-[#f4b942]" />
                <h2 className="mt-3 text-2xl font-extrabold text-white">আপনার ফলাফল</h2>
                <p className="mt-2 text-4xl font-extrabold text-[#f4b942]">{bn(result.correct)} / {bn(result.total)}</p>
                <p className="mt-1 text-sm text-[#9fb3c8]">এটি শুধু একটি ফ্রি প্র্যাকটিস—কোনো ফলাফল সেভ করা হয়নি।</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button variant="outline" onClick={() => showAnswers(selected)}><FileText className="size-4" /> উত্তর-ব্যাখ্যা দেখুন</Button>
                  <a className="cine-btn" href={WA} target="_blank" rel="noreferrer">পুরো বই নিন <ArrowRight className="size-4" /></a>
                </div>
              </CardContent>
            </Card>
          )}

          {mode === "answers" && (
            <>
              {loading ? <ContentSkeleton /> : (
                <>
                  {review.slice(page * 10, page * 10 + 10).map((q, i) => (
                    <Card key={q.id} className="mb-3">
                      <CardContent className="py-5">
                        <div className="mb-2 flex items-center gap-2"><Badge variant="secondary" className="text-xs">{bn(page * 10 + i + 1)}</Badge><span className="text-xs text-[#9fb3c8]">{q.subject}</span></div>
                        <p className="whitespace-pre-wrap font-semibold text-white">{q.questionText}</p>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {KEYS.map((k, idx) => {
                            const chosen = q.correctAnswer === k;
                            return (
                              <div key={k} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${chosen ? "border-emerald-400 bg-emerald-500/10 text-white" : "border-white/10 text-[#9fb3c8]"}`}>
                                <span className="font-bold">{LABELS[idx]}</span><span>{clean(q[`option${k}` as keyof ReviewQuestion] as string)}</span>
                                {chosen && <CheckCircle2 className="ml-auto size-4 text-emerald-400" />}
                              </div>
                            );
                          })}
                        </div>
                        {q.explanation && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-white/5 p-3 text-sm text-[#c9d6ea]">{q.explanation}</p>}
                      </CardContent>
                    </Card>
                  ))}
                  <div className="mt-4 flex items-center justify-center gap-3">
                    <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}><ArrowLeft className="size-4" /> আগের</Button>
                    <span className="text-sm text-[#9fb3c8]">পৃষ্ঠা {bn(page + 1)} / {bn(Math.max(1, Math.ceil(review.length / 10)))}</span>
                    <Button variant="outline" size="sm" disabled={(page + 1) * 10 >= review.length} onClick={() => setPage((p) => p + 1)}>পরের <ArrowRight className="size-4" /></Button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-[#f4b94233] bg-[#f4b94208] p-6 text-center">
        <Sparkles className="size-5 text-[#f4b942]" />
        <p className="text-sm text-[#c9d6ea]">আরও ১,০০০+ প্রশ্ন, ব্যাখ্যা ও সুপার ১০০ চাই?</p>
        <a className="cine-btn sm" href={WA} target="_blank" rel="noreferrer">বই অর্ডার করুন</a>
        <Link className="cine-btn ghost sm" href={user ? "/subscriptions" : "/register?next=/mcq"}>সাবস্ক্রিপশন দেখুন</Link>
      </div>
    </div>
  );
}

function Step({ n }: { n: number }) {
  return <span className="flex size-7 items-center justify-center rounded-full bg-[#f4b942] text-sm font-extrabold text-[#0b1a33]">{bn(n)}</span>;
}

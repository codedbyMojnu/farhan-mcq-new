"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth";
import {
  searchQuestions,
  type QuestionSearchHit,
  type QuestionSearchMode,
  type QuestionSearchScope,
} from "@/features/admin-search";
import {
  createDocxJobByQuestions,
  createSeedJobByQuestions,
  DEFAULT_SEARCH_DOCX_STYLE,
  type SearchDocxStyleInput,
  downloadSeedJob,
  getSeedJob,
  type SeedJobStatus,
} from "@/features/admin-topic-download";
import { questionSetService } from "@/features/question-sets";
import { examCategoryService } from "@/features/exam-categories";
import type { ExamCategory } from "@/features/exam-categories";
import { subExamCategoryService } from "@/features/sub-exam-categories";
import type { SubExamCategory } from "@/features/sub-exam-categories";
import {
  ChevronDown,
  ChevronRight,
  Database,
  Eye,
  EyeOff,
  FileCode2,
  FileQuestion,
  FileText,
  Filter,
  Heart,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

const OPTION_KEYS = ["A", "B", "C", "D"] as const;
const OPTION_LABELS = ["ক", "খ", "গ", "ঘ"] as const;
const PAGE_SIZE = 20;
const DEBOUNCE_MS = 450;

/** Wrap every matched term in <mark> without ever injecting HTML. */
function Highlight({ text, terms }: { text: string; terms: string[] }) {
  const parts = useMemo(() => {
    const clean = terms.filter((t) => t.length > 0);
    if (!clean.length) return [text];
    const escaped = [...clean]
      .sort((a, b) => b.length - a.length)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const re = new RegExp(`(${escaped.join("|")})`, "gi");
    return text.split(re);
  }, [text, terms]);

  return (
    <>
      {parts.map((part, i) =>
        terms.some((t) => t.toLocaleLowerCase() === part.toLocaleLowerCase()) ? (
          <mark
            key={i}
            className="rounded bg-amber-200/80 px-0.5 text-foreground dark:bg-amber-500/40"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

function ResultCard({
  hit,
  terms,
  expanded,
  onToggle,
  showAnswer,
  selected,
  onSelect,
  isFavorite,
  onToggleFavorite,
}: {
  hit: QuestionSearchHit;
  terms: string[];
  expanded: boolean;
  onToggle: () => void;
  showAnswer: boolean;
  selected: boolean;
  onSelect: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const set = hit.questionSet;
  const sub = set.subExamCategory;
  const cat = sub.examCategory;
  const options = [hit.optionA, hit.optionB, hit.optionC, hit.optionD];

  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-3 py-4">
        {/* Hierarchy: main category → sub category → question set */}
        <nav
          aria-label="ফলাফলের অবস্থান"
          className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
        >
          <span className="font-medium text-foreground">{cat.name}</span>
          <ChevronRight className="size-3" aria-hidden="true" />
          <span className="font-medium text-foreground">{sub.name}</span>
          <ChevronRight className="size-3" aria-hidden="true" />
          <Link
            href={`/exams/${cat.slug}`}
            className="truncate hover:text-primary hover:underline"
            title={set.title}
          >
            {set.title}
          </Link>
          <Badge variant={set.isLive ? "default" : "secondary"} className="ml-1 font-normal">
            {set.isLive ? "লাইভ" : "আর্কাইভ"}
          </Badge>
          {set.isFree && (
            <Badge variant="outline" className="font-normal text-emerald-600">
              ফ্রি
            </Badge>
          )}
        </nav>

        {set.topics && (
          <p className="whitespace-pre-line rounded-md bg-muted/40 p-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">টপিক: </span>
            {hit.matchedIn.includes("topics") && (
              <Badge variant="outline" className="mr-1 font-normal">
                টপিকে মিল
              </Badge>
            )}
            <Highlight text={set.topics} terms={terms} />
          </p>
        )}

        {/* Question */}
        <div>
          <div className="mb-1 flex items-center gap-2">
            <input
              type="checkbox"
              checked={selected}
              onChange={onSelect}
              className="size-4 accent-primary"
              aria-label="এই প্রশ্নটি সিড ফাইলে যোগ করুন"
            />
            <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {hit.sortOrder}
            </span>
            {hit.matchedIn.includes("question") && (
              <Badge variant="outline" className="font-normal">
                প্রশ্নে মিল
              </Badge>
            )}
          </div>
          <p className="whitespace-pre-line text-sm font-medium leading-relaxed">
            <Highlight text={hit.questionText} terms={terms} />
          </p>
        </div>

        {/* Options */}
        <ol className="grid gap-1.5 sm:grid-cols-2">
          {options.map((option, idx) => {
            const correct = showAnswer && OPTION_KEYS[idx] === hit.correctAnswer;
            return (
              <li
                key={OPTION_KEYS[idx]}
                className={`flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-sm ${
                  correct
                    ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
                    : "bg-background"
                }`}
              >
                <span
                  className={`font-semibold ${correct ? "text-emerald-600" : "text-muted-foreground"}`}
                >
                  {OPTION_LABELS[idx]})
                </span>
                <span className="min-w-0">
                  <Highlight text={option} terms={terms} />
                </span>
              </li>
            );
          })}
        </ol>
        {!showAnswer && (
          <p className="text-[11px] text-muted-foreground">
            উত্তর লুকানো আছে — দেখতে উপরের &quot;উত্তর দেখুন&quot; বাটন টিপুন।
          </p>
        )}

        {/* Explanation — hidden until clicked */}
        <div className="border-t pt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? "ফেভারিট থেকে সরান" : "ফেভারিটে যোগ করুন"}
            aria-pressed={isFavorite}
            className={`mr-2 h-8 gap-1.5 px-2 text-xs ${
              isFavorite ? "text-rose-500 hover:text-rose-600" : ""
            }`}
          >
            <Heart className={`size-3.5 ${isFavorite ? "fill-rose-500" : ""}`} />
            {isFavorite ? "ফেভারিটে আছে" : "ফেভারিট"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToggle}
            aria-expanded={expanded}
            className="h-8 gap-1.5 px-2 text-xs"
          >
            {expanded ? (
              <ChevronDown className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
            {expanded ? "ব্যাখ্যা লুকান" : "ব্যাখ্যা দেখুন"}
            {hit.matchedIn.includes("explanation") && !expanded && (
              <Badge variant="outline" className="ml-1 font-normal">
                ব্যাখ্যায় মিল
              </Badge>
            )}
          </Button>
          {expanded && (
            <div className="mt-2 whitespace-pre-line rounded-md border bg-muted/20 p-3 text-sm leading-relaxed">
              {hit.explanation ? (
                <Highlight text={hit.explanation} terms={terms} />
              ) : (
                <span className="text-muted-foreground">কোনো ব্যাখ্যা নেই</span>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminSearchPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, isAdmin } = useAuth();

  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<QuestionSearchScope>("all");
  const [mode, setMode] = useState<QuestionSearchMode>("partial");
  const [anyWord, setAnyWord] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [seedJob, setSeedJob] = useState<SeedJobStatus | null>(null);
  const [seedBusy, setSeedBusy] = useState(false);
  const [docxBusy, setDocxBusy] = useState(false);
  const [docxStyle, setDocxStyle] = useState<SearchDocxStyleInput>(DEFAULT_SEARCH_DOCX_STYLE);
  const [items, setItems] = useState<QuestionSearchHit[]>([]);
  const [total, setTotal] = useState(0);
  const [totalCapped, setTotalCapped] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const [categories, setCategories] = useState<ExamCategory[]>([]);
  const [subCategories, setSubCategories] = useState<SubExamCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");

  useEffect(() => {
    if (!authLoading && user && !isAdmin) router.replace("/dashboard");
  }, [authLoading, user, isAdmin, router]);

  useEffect(() => {
    examCategoryService
      .getAll()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Load the current admin's existing favourites so result cards show state.
  useEffect(() => {
    if (!user) return;
    questionSetService
      .getFavoriteQuestions()
      .then((list) => setFavorites(new Set(list.map((q) => q.id))))
      .catch(() => setFavorites(new Set()));
  }, [user]);

  const toggleFavorite = useCallback(async (questionId: string) => {
    try {
      const isFav = await questionSetService.toggleFavorite(questionId);
      setFavorites((prev) => {
        const next = new Set(prev);
        if (isFav) next.add(questionId);
        else next.delete(questionId);
        return next;
      });
    } catch {
      // keep the previous state on failure
    }
  }, []);

  const selectedCategory = categories.find((c) => c.id === categoryId);
  useEffect(() => {
    if (!selectedCategory) {
      setSubCategories([]);
      setSubCategoryId("");
      return;
    }
    let cancelled = false;
    subExamCategoryService
      .getByCategorySlug(selectedCategory.slug)
      .then((rows) => {
        if (!cancelled) setSubCategories(rows);
      })
      .catch(() => {
        if (!cancelled) setSubCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  // Debounce typing so we don't hit the database on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(input.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [input]);

  const doSearch = useCallback(
    async (cursor?: string) => {
      if (query.length < 2) {
        setItems([]);
        setTotal(0);
        setTotalCapped(false);
        setNextCursor(null);
        return;
      }
      if (cursor) setLoadingMore(true);
      else setLoading(true);
      setError(null);
      try {
        const result = await searchQuestions({
          query,
          scope,
          mode,
          anyWord,
          limit: PAGE_SIZE,
          ...(cursor && { cursor }),
          ...(categoryId && { categoryId }),
          ...(subCategoryId && { subCategoryId }),
        });
        if (cursor) {
          setItems((prev) => [...prev, ...result.items]);
        } else {
          setItems(result.items);
          setExpanded({});
          setSelectedIds(new Set());
        }
        setTotal(result.total);
        setTotalCapped(result.totalCapped);
        setNextCursor(result.nextCursor);
      } catch (err) {
        setError(err instanceof Error ? err.message : "সার্চ ব্যর্থ হয়েছে");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [query, scope, mode, anyWord, categoryId, subCategoryId],
  );

  useEffect(() => {
    void doSearch();
  }, [doSearch]);

  const terms = useMemo(
    () => (mode === "exact" ? [query] : query.split(/\s+/).filter(Boolean).slice(0, 8)),
    [query, mode],
  );

  function toggleSelected(id: string) {
    setSelectedIds(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }

  async function downloadSelectedSeed() {
    if (!selectedIds.size) return;
    setSeedBusy(true);
    try {
      const r = await createSeedJobByQuestions([...selectedIds]);
      setSeedJob({ id: r.jobId, status: 'PENDING', total: r.questionCount, processed: 0, fileName: null, error: null, createdAt: new Date().toISOString() });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'সিড জব শুরু ব্যর্থ');
    } finally {
      setSeedBusy(false);
    }
  }

  async function downloadSelectedDocx() {
    if (!selectedIds.size) return;
    setDocxBusy(true);
    try {
      const r = await createDocxJobByQuestions([...selectedIds], docxStyle);
      setSeedJob({ id: r.jobId, status: 'PENDING', total: r.questionCount, processed: 0, fileName: null, error: null, createdAt: new Date().toISOString() });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'ওয়ার্ড জব শুরু ব্যর্থ');
    } finally {
      setDocxBusy(false);
    }
  }

  const seedJobId = seedJob?.id;
  const seedJobStatus = seedJob?.status;
  useEffect(() => {
    if (!seedJobId || (seedJobStatus !== 'PENDING' && seedJobStatus !== 'PROCESSING')) return;
    const t = setInterval(async () => {
      try {
        const next = await getSeedJob(seedJobId);
        setSeedJob(next);
        if (next.status === 'DONE' || next.status === 'FAILED') {
          clearInterval(t);
          if (next.status === 'DONE') void downloadSeedJob(next.id);
        }
      } catch { /* keep polling */ }
    }, 1500);
    return () => clearInterval(t);
  }, [seedJobId, seedJobStatus]);

  function clearAll() {
    setInput("");
    setQuery("");
    setMode("partial");
    setAnyWord(false);
    setCategoryId("");
    setSubCategoryId("");
    setItems([]);
    setTotal(0);
    setTotalCapped(false);
    setNextCursor(null);
    setError(null);
  }

  if (authLoading) {
    return (
      <div className="space-y-3 px-4 py-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 page-enter">
      <header className="mb-5 flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Database className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">অ্যাডমিন সার্চ</h1>
          <p className="text-sm text-muted-foreground">
            সম্পূর্ণ ডাটাবেসে প্রশ্ন, ব্যাখ্যা ও টপিকে আংশিক শব্দ বা নির্ণায়ক শব্দক্রম
            দিয়ে খুঁজুন — ক্যাটাগরি, সাব-ক্যাটাগরি ও প্রশ্নসেটসহ ফলাফল দেখুন।
          </p>
        </div>
      </header>

      {/* Search + filters */}
      <Card>
        <CardContent className="space-y-3 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setQuery(input.trim());
              }}
              placeholder={
                mode === "exact"
                  ? "নির্ণায়ক মিল: পুরো বাক্য/শব্দক্রম লিখুন (যেভাবে আছে)"
                  : scope === "topics"
                    ? "শুধু টপিকে খুঁজুন — টপিকের যেকোনো অংশ লিখুন"
                    : scope === "question"
                      ? "প্রশ্নের যেকোনো অংশ লিখুন (বাংলা বা ইংরেজি)"
                      : scope === "explanation"
                        ? "ব্যাখ্যার যেকোনো অংশ লিখুন"
                        : "প্রশ্ন, ব্যাখ্যা বা টপিকের যেকোনো অংশ লিখুন"
              }
              className="h-11 pl-9 pr-9"
              aria-label="প্রশ্ন ও ব্যাখ্যা সার্চ"
            />
            {input && (
              <button
                type="button"
                onClick={clearAll}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted"
                aria-label="সার্চ পরিষ্কার করুন"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="size-4 text-muted-foreground" />
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as QuestionSearchMode)}
              className="h-9 min-w-44 rounded-md border border-input bg-background px-2 text-sm"
              aria-label="মিলের ধরন"
            >
              <option value="partial">আংশিক শব্দ (Partial)</option>
              <option value="exact">নির্ণায়ক ক্রম (Exact)</option>
            </select>
            {mode === "partial" && (
              <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs">
                <input
                  type="checkbox"
                  checked={anyWord}
                  onChange={(e) => setAnyWord(e.target.checked)}
                  className="size-3.5 accent-primary"
                />
                যেকোনো শব্দ
              </label>
            )}
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value as QuestionSearchScope)}
              className="h-9 min-w-40 rounded-md border border-input bg-background px-2 text-sm"
              aria-label="সার্চ ক্ষেত্র"
            >
              <option value="all">সব ক্ষেত্রে</option>
              <option value="question">শুধু প্রশ্নে</option>
              <option value="explanation">শুধু ব্যাখ্যায়</option>
              <option value="topics">শুধু টপিকে</option>
            </select>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setSubCategoryId("");
              }}
              className="h-9 min-w-44 rounded-md border border-input bg-background px-2 text-sm"
              aria-label="মূল ক্যাটাগরি ফিল্টার"
            >
              <option value="">সব মূল ক্যাটাগরি</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={subCategoryId}
              onChange={(e) => setSubCategoryId(e.target.value)}
              disabled={!categoryId}
              className="h-9 min-w-44 rounded-md border border-input bg-background px-2 text-sm disabled:opacity-50"
              aria-label="সাব-ক্যাটাগরি ফিল্টার"
            >
              <option value="">সব সাব-ক্যাটাগরি</option>
              {subCategories.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!items.length}
              onClick={() =>
                setSelectedIds((prev) => {
                  const all = items.every((i) => prev.has(i.id));
                  return all ? new Set() : new Set(items.map((i) => i.id));
                })
              }
              className="h-9"
            >
              {items.length > 0 && items.every((i) => selectedIds.has(i.id)) ? "সব বাতিল" : "সব নির্বাচন"}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!selectedIds.size || seedBusy || docxBusy}
              onClick={() => void downloadSelectedSeed()}
              className="h-9 gap-1.5"
            >
              <FileCode2 className="mr-1.5 size-4" />
              {seedBusy ? "তৈরি হচ্ছে..." : `সিড ফাইল (${selectedIds.size})`}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!selectedIds.size || docxBusy || seedBusy}
              onClick={() => void downloadSelectedDocx()}
              className="h-9 gap-1.5"
            >
              <FileText className="mr-1.5 size-4" />
              {docxBusy ? "তৈরি হচ্ছে..." : `ওয়ার্ড (.docx) (${selectedIds.size})`}
            </Button>
            <Button
              type="button"
              variant={showAnswers ? "secondary" : "outline"}
              size="sm"
              onClick={() => setShowAnswers((v) => !v)}
              aria-pressed={showAnswers}
              className="ml-auto h-9 gap-1.5"
            >
              {showAnswers ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              {showAnswers ? "উত্তর লুকান" : "উত্তর দেখুন"}
            </Button>
            <span className="text-xs text-muted-foreground">
              {query.length < 2
                ? "কমপক্ষে ২টি অক্ষর লিখুন"
                : loading
                  ? "খোঁজা হচ্ছে..."
                  : `${totalCapped ? `${total}+` : total}টি মিল পাওয়া গেছে`}
            </span>
          </div>

          {/* Word export options */}
          <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/20 p-2 text-xs">
            <span className="font-medium">ওয়ার্ড অপশন:</span>
            <select
              value={docxStyle.columnCount}
              onChange={(e) =>
                setDocxStyle((s) => ({ ...s, columnCount: Number(e.target.value) as 1 | 2 }))
              }
              className="h-8 rounded-md border border-input bg-background px-2"
              aria-label="ওয়ার্ড কলাম সংখ্যা"
            >
              <option value={1}>১ কলাম</option>
              <option value={2}>২ কলাম</option>
            </select>
            <select
              value={docxStyle.templateStyle}
              onChange={(e) =>
                setDocxStyle((s) => ({
                  ...s,
                  templateStyle: e.target.value as "COLORFUL" | "PLAIN",
                }))
              }
              className="h-8 rounded-md border border-input bg-background px-2"
              aria-label="ওয়ার্ড স্টাইল"
            >
              <option value="COLORFUL">রঙিন</option>
              <option value="PLAIN">সাদা-কালো</option>
            </select>
            {([
              ["showAnswer", "উত্তর"],
              ["showExplanation", "ব্যাখ্যা"],
              ["showAnalysis", "পুনরাবৃত্তি বিশ্লেষণ"],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-1">
                <input
                  type="checkbox"
                  checked={docxStyle[key]}
                  onChange={(e) => setDocxStyle((s) => ({ ...s, [key]: e.target.checked }))}
                  className="size-3.5 accent-primary"
                />
                {label}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading && query.length >= 2 && (
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-lg" />
          ))}
        </div>
      )}

      {!loading && query.length >= 2 && items.length === 0 && !error && (
        <Card className="mt-4">
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <FileQuestion className="size-9 text-muted-foreground/60" />
            <p className="font-medium">কোনো মিল পাওয়া যায়নি</p>
            <p className="text-sm text-muted-foreground">
              অন্য শব্দ বা ফিল্টার দিয়ে আবার চেষ্টা করুন।
            </p>
          </CardContent>
        </Card>
      )}

      {!loading && items.length > 0 && (
        <>
          <div className="mt-4 space-y-3">
            {items.map((hit) => (
              <ResultCard
                key={hit.id}
                hit={hit}
                terms={terms}
                expanded={Boolean(expanded[hit.id])}
                onToggle={() =>
                  setExpanded((prev) => ({ ...prev, [hit.id]: !prev[hit.id] }))
                }
                showAnswer={showAnswers}
                selected={selectedIds.has(hit.id)}
                onSelect={() => toggleSelected(hit.id)}
                isFavorite={favorites.has(hit.id)}
                onToggleFavorite={() => void toggleFavorite(hit.id)}
              />
            ))}
          </div>

          {nextCursor && (
            <div className="mt-5 text-center">
              <Button
                variant="outline"
                onClick={() => void doSearch(nextCursor)}
                disabled={loadingMore}
              >
                {loadingMore ? "লোড হচ্ছে..." : "আরো ফলাফল দেখুন"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth";
import { questionSetService } from "@/features/question-sets";
import {
  searchQuestions,
  type QuestionSearchHit,
  type QuestionSearchMode,
  type QuestionSearchScope,
} from "@/features/admin-search";
import {
  createDocxJobByQuestions,
  createSeedJob,
  DEFAULT_SEARCH_DOCX_STYLE,
  type SearchDocxStyleInput,
  createSeedJobByQuestions,
  createSeedJobByQuery,
  createSeedJobByScope,
  downloadSeedJob,
  downloadSetSeed,
  getSeedJob,
  searchTopicSets,
  type SeedJobStatus,
  type TopicSetHit,
} from "@/features/admin-topic-download";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Download,
  FileArchive,
  FileCode2,
  FileText,
  FolderTree,
  Heart,
  Layers3,
  Search,
  X,
} from "lucide-react";
import { examCategoryService, type ExamCategory } from "@/features/exam-categories";
import {
  subExamCategoryService,
  type SubExamCategory,
} from "@/features/sub-exam-categories";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const PAGE = 30;
const DEBOUNCE = 450;

const bnDate = (d: string) =>
  new Date(d).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" });

export default function AdminTopicDownloadPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, isAdmin } = useAuth();

  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<TopicSetHit[]>([]);
  const [total, setTotal] = useState(0);
  const [capped, setCapped] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());
  const [job, setJob] = useState<SeedJobStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Download mode: topic search vs category/sub-category scope
  const [mode, setMode] = useState<"topic" | "category" | "questions">("topic");

  // Admin-search (question/explanation) inside this page
  const [qInput, setQInput] = useState("");
  const [qQuery, setQQuery] = useState("");
  const [qMode, setQMode] = useState<QuestionSearchMode>("partial");
  const [qAnyWord, setQAnyWord] = useState(false);
  const [qScope, setQScope] = useState<QuestionSearchScope>("all");
  const [qItems, setQItems] = useState<QuestionSearchHit[]>([]);
  const [qSelected, setQSelected] = useState<Set<string>>(new Set());
  const [qFavorites, setQFavorites] = useState<Set<string>>(new Set());
  const [qLoading, setQLoading] = useState(false);
  const [docxStyle, setDocxStyle] = useState<SearchDocxStyleInput>(DEFAULT_SEARCH_DOCX_STYLE);
  const [categories, setCategories] = useState<ExamCategory[]>([]);
  const [subCategories, setSubCategories] = useState<SubExamCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [cap, setCap] = useState(200);

  useEffect(() => {
    if (!authLoading && user && !isAdmin) router.replace("/dashboard");
  }, [authLoading, user, isAdmin, router]);

  useEffect(() => {
    if (!user) return;
    questionSetService
      .getFavoriteQuestions()
      .then((list) => setQFavorites(new Set(list.map((q) => q.id))))
      .catch(() => setQFavorites(new Set()));
  }, [user]);

  const toggleQFavorite = useCallback(async (questionId: string) => {
    try {
      const isFav = await questionSetService.toggleFavorite(questionId);
      setQFavorites((prev) => {
        const next = new Set(prev);
        if (isFav) next.add(questionId);
        else next.delete(questionId);
        return next;
      });
    } catch {
      // keep the previous state on failure
    }
  }, []);

  useEffect(() => {
    examCategoryService
      .getAll()
      .then(setCategories)
      .catch(() => setCategories([]));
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

  useEffect(() => {
    const t = setTimeout(() => setQuery(input.trim()), DEBOUNCE);
    return () => clearTimeout(t);
  }, [input]);

  const doSearch = useCallback(async (cursor?: string) => {
    if (query.length < 2) {
      setItems([]); setTotal(0); setNextCursor(null); setCapped(false);
      return;
    }
    setLoading(true); setError(null);
    try {
      const r = await searchTopicSets(query, PAGE, cursor);
      if (cursor) setItems(prev => [...prev, ...r.items]);
      else { setItems(r.items); setSelected(new Set()); }
      setTotal(r.total); setCapped(r.totalCapped); setNextCursor(r.nextCursor);
    } catch (e) {
      setError(e instanceof Error ? e.message : "সার্চ ব্যর্থ");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => { void doSearch(); }, [doSearch]);

  // debounce question search input
  useEffect(() => {
    const t = setTimeout(() => setQQuery(qInput.trim()), DEBOUNCE);
    return () => clearTimeout(t);
  }, [qInput]);

  const doQuestionSearch = useCallback(async () => {
    if (qQuery.length < 2) { setQItems([]); setQSelected(new Set()); return; }
    setQLoading(true); setError(null);
    try {
      const r = await searchQuestions({ query: qQuery, mode: qMode, anyWord: qAnyWord, scope: qScope, limit: 20 });
      setQItems(r.items);
      setQSelected(new Set());
    } catch (e) {
      setError(e instanceof Error ? e.message : "প্রশ্ন সার্চ ব্যর্থ");
    } finally {
      setQLoading(false);
    }
  }, [qQuery, qMode, qAnyWord, qScope]);

  useEffect(() => { void doQuestionSearch(); }, [doQuestionSearch]);

  function toggleQSelected(id: string) {
    setQSelected(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }

  async function downloadSelectedQuestions() {
    if (!qSelected.size) return;
    setBusy(true); setError(null);
    try {
      const r = await createSeedJobByQuestions([...qSelected]);
      setJob({ id: r.jobId, status: "PENDING", total: r.questionCount, processed: 0, fileName: null, error: null, createdAt: new Date().toISOString() });
    } catch (e) {
      setError(e instanceof Error ? e.message : "জব শুরু ব্যর্থ");
    } finally {
      setBusy(false);
    }
  }

  async function downloadSelectedDocx() {
    if (!qSelected.size) return;
    setBusy(true); setError(null);
    try {
      const r = await createDocxJobByQuestions([...qSelected], docxStyle);
      setJob({ id: r.jobId, status: "PENDING", total: r.questionCount, processed: 0, fileName: null, error: null, createdAt: new Date().toISOString() });
    } catch (e) {
      setError(e instanceof Error ? e.message : "ওয়ার্ড জব শুরু ব্যর্থ");
    } finally {
      setBusy(false);
    }
  }

  const jobId = job?.id;
  const jobStatus = job?.status;
  useEffect(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    if (!jobId || (jobStatus !== "PENDING" && jobStatus !== "PROCESSING")) return;
    pollRef.current = setInterval(async () => {
      try {
        const next = await getSeedJob(jobId);
        setJob(next);
        if (next.status === "DONE" || next.status === "FAILED") {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
        }
      } catch { /* keep polling */ }
    }, 1500);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [jobId, jobStatus]);

  function toggle(id: string) {
    setSelected(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }

  function toggleTopics(id: string) {
    setExpandedTopics(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  }

  async function startSelected() {
    if (!selected.size) return;
    setBusy(true); setError(null);
    try { setJob({ id: await createSeedJob([...selected]), status: "PENDING", total: selected.size, processed: 0, fileName: null, error: null, createdAt: new Date().toISOString() }); }
    catch (e) { setError(e instanceof Error ? e.message : "জব শুরু ব্যর্থ"); }
    finally { setBusy(false); }
  }

  async function startAll() {
    if (query.length < 2) return;
    setBusy(true); setError(null);
    try {
      const r = await createSeedJobByQuery(query, 100);
      setJob({ id: r.jobId, status: "PENDING", total: r.setCount, processed: 0, fileName: null, error: null, createdAt: new Date().toISOString() });
    } catch (e) { setError(e instanceof Error ? e.message : "জব শুরু ব্যর্থ"); }
    finally { setBusy(false); }
  }

  async function startScope(
    scope: "all" | "category" | "subcategory",
  ) {
    setBusy(true);
    setError(null);
    try {
      const r = await createSeedJobByScope({
        scope,
        ...(scope === "category" && { categoryId }),
        ...(scope === "subcategory" && { subCategoryId }),
        cap,
      });
      setJob({
        id: r.jobId,
        status: "PENDING",
        total: r.setCount,
        processed: 0,
        fileName: null,
        error: null,
        createdAt: new Date().toISOString(),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "জব শুরু ব্যর্থ");
    } finally {
      setBusy(false);
    }
  }

  if (authLoading) return <div className="px-4 py-8"><Skeleton className="h-64 w-full" /></div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 page-enter">
      <header className="mb-5 flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <FolderTree className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">টপিক ওয়াইজ প্রশ্নসেট ডাউনলোড</h1>
          <p className="text-sm text-muted-foreground">
            টপিক সার্চ অথবা ক্যাটাগরি/সাব-ক্যাটাগরি বেছে প্রশ্নসেট ডাউনলোড করুন। প্রতিটি প্রশ্নের
            ব্যাখ্যা জব সল্যুশন ডাটাবেসের অনুরূপ প্রশ্ন, পরীক্ষার নাম-সাল ও পরিবর্তন বিশ্লেষণসহ seed-ready ফাইলে।
          </p>
        </div>
      </header>

      {/* Mode selector */}
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setMode("topic")}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
            mode === "topic" ? "border-primary bg-primary/5" : "hover:border-primary/40"
          }`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Search className="size-5 text-primary" />
          </span>
          <span>
            <span className="block font-semibold">টপিক দিয়ে খুঁজুন</span>
            <span className="block text-xs text-muted-foreground">
              টপিকের আংশিক নামে সার্চ করে নির্বাচিত সেট ডাউনলোড
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMode("category")}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
            mode === "category" ? "border-primary bg-primary/5" : "hover:border-primary/40"
          }`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Layers3 className="size-5 text-primary" />
          </span>
          <span>
            <span className="block font-semibold">ক্যাটাগরি দিয়ে ডাউনলোড</span>
            <span className="block text-xs text-muted-foreground">
              সব ক্যাটাগরি বা নির্দিষ্ট সাব-ক্যাটাগরির সব প্রশ্নসেট
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMode("questions")}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
            mode === "questions" ? "border-primary bg-primary/5" : "hover:border-primary/40"
          }`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <FileCode2 className="size-5 text-primary" />
          </span>
          <span>
            <span className="block font-semibold">প্রশ্ন সার্চ → সিড ফাইল</span>
            <span className="block text-xs text-muted-foreground">
              প্রশ্ন/ব্যাখ্যা সার্চ করে নির্বাচিত প্রশ্ন ডাউনলোড
            </span>
          </span>
        </button>
      </div>

      {mode === "topic" && (
      <Card>
        <CardContent className="space-y-3 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="টপিকের নাম লিখুন — যেমন: বাংলাদেশ বিষয়াবলি, সন্ধি, NTRCA"
              className="h-11 pl-9 pr-9"
              aria-label="টপিক সার্চ"
            />
            {input && (
              <button onClick={() => setInput("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 hover:bg-muted" aria-label="পরিষ্কার">
                <X className="size-4" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {query.length < 2 ? "কমপক্ষে ২টি অক্ষর লিখুন" : loading ? "খোঁজা হচ্ছে..." : `${capped ? `${total}+` : total}টি প্রশ্নসেট পাওয়া গেছে`}
            </span>
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="outline" disabled={!selected.size || busy} onClick={() => void startSelected()}>
                <FileCode2 className="mr-1.5 size-4" /> নির্বাচিত ({selected.size})
              </Button>
              <Button size="sm" disabled={query.length < 2 || busy} onClick={() => void startAll()}>
                <FileArchive className="mr-1.5 size-4" /> সব ডাউনলোড
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {mode === "category" && (
        <Card>
          <CardContent className="space-y-4 py-4">
            <div>
              <h2 className="font-semibold">ক্যাটাগরি অনুযায়ী ডাউনলোড</h2>
              <p className="text-xs text-muted-foreground">
                সার্চ ছাড়াই সব ক্যাটাগরি অথবা নির্দিষ্ট মূল ক্যাটাগরি/সাব-ক্যাটাগরির সব প্রশ্নসেট seed-ready ZIP ফাইলে পাবেন।
              </p>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <label className="min-w-52 flex-1 space-y-1">
                <span className="text-xs font-medium">মূল ক্যাটাগরি</span>
                <select
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setSubCategoryId("");
                  }}
                  className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                  aria-label="ডাউনলোড মূল ক্যাটাগরি"
                >
                  <option value="">— বেছে নিন —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className="min-w-52 flex-1 space-y-1">
                <span className="text-xs font-medium">সাব-ক্যাটাগরি</span>
                <select
                  value={subCategoryId}
                  onChange={(e) => setSubCategoryId(e.target.value)}
                  disabled={!categoryId}
                  className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm disabled:opacity-50"
                  aria-label="ডাউনলোড সাব-ক্যাটাগরি"
                >
                  <option value="">সব সাব-ক্যাটাগরি</option>
                  {subCategories.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>
              <label className="w-32 space-y-1">
                <span className="text-xs font-medium">সর্বোচ্চ সেট</span>
                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={cap}
                  onChange={(e) => setCap(Math.min(500, Math.max(1, Number(e.target.value) || 1)))}
                  className="h-9"
                  aria-label="সর্বোচ্চ প্রশ্নসেট সংখ্যা"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 border-t pt-3">
              <Button size="sm" disabled={busy} onClick={() => void startScope("all")}>
                <FileArchive className="mr-1.5 size-4" /> সব ক্যাটাগরির সব সেট
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || !categoryId}
                onClick={() => void startScope("category")}
              >
                <FolderTree className="mr-1.5 size-4" /> নির্বাচিত ক্যাটাগরির সব সেট
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || !subCategoryId}
                onClick={() => void startScope("subcategory")}
              >
                <FileCode2 className="mr-1.5 size-4" /> নির্বাচিত সাব-ক্যাটাগরির সব সেট
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              বড় স্কোপে বিশ্লেষণ সময় বেশি লাগতে পারে। প্রতি প্রশ্নের ব্যাখ্যা জব সল্যুশন মিল বিশ্লেষণসহ তৈরি হয়, তাই সর্বোচ্চ সেট সংখ্যা সীমিত রাখুন।
            </p>
          </CardContent>
        </Card>
      )}

      {mode === "questions" && (
        <Card>
          <CardContent className="space-y-3 py-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                placeholder="প্রশ্ন বা ব্যাখ্যার যেকোনো অংশ লিখুন (বাংলা বা ইংরেজি)"
                className="h-11 pl-9 pr-9"
                aria-label="প্রশ্ন সার্চ"
              />
              {qInput && (
                <button onClick={() => setQInput("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 hover:bg-muted" aria-label="পরিষ্কার">
                  <X className="size-4" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={qMode} onChange={(e) => setQMode(e.target.value as QuestionSearchMode)} className="h-9 rounded-md border border-input bg-background px-2 text-sm" aria-label="প্রশ্ন মিলের ধরন">
                <option value="partial">আংশিক শব্দ</option>
                <option value="exact">নির্ণায়ক ক্রম</option>
              </select>
              {qMode === "partial" && (
                <label className="flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-xs">
                  <input type="checkbox" checked={qAnyWord} onChange={(e) => setQAnyWord(e.target.checked)} className="size-3.5 accent-primary" /> যেকোনো শব্দ
                </label>
              )}
              <select value={qScope} onChange={(e) => setQScope(e.target.value as QuestionSearchScope)} className="h-9 rounded-md border border-input bg-background px-2 text-sm" aria-label="প্রশ্ন সার্চ ক্ষেত্র">
                <option value="all">সব ক্ষেত্রে</option>
                <option value="question">শুধু প্রশ্নে</option>
                <option value="explanation">শুধু ব্যাখ্যায়</option>
                <option value="topics">শুধু টপিকে</option>
              </select>
              <Button
                size="sm"
                variant="ghost"
                disabled={!qItems.length}
                onClick={() =>
                  setQSelected((prev) => {
                    const all = qItems.every((i) => prev.has(i.id));
                    return all ? new Set() : new Set(qItems.map((i) => i.id));
                  })
                }
                className="h-9"
              >
                {qItems.length > 0 && qItems.every((i) => qSelected.has(i.id)) ? "সব বাতিল" : "সব নির্বাচন"}
              </Button>
              <Button size="sm" variant="outline" disabled={!qSelected.size || busy} onClick={() => void downloadSelectedQuestions()} className="h-9">
                <FileCode2 className="mr-1.5 size-4" /> সিড ({qSelected.size})
              </Button>
              <Button size="sm" disabled={!qSelected.size || busy} onClick={() => void downloadSelectedDocx()} className="h-9">
                <FileText className="mr-1.5 size-4" /> ওয়ার্ড (.docx) ({qSelected.size})
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/20 p-2 text-xs">
              <span className="font-medium">ওয়ার্ড অপশন:</span>
              <select value={docxStyle.columnCount} onChange={(e) => setDocxStyle((s) => ({ ...s, columnCount: Number(e.target.value) as 1 | 2 }))} className="h-8 rounded-md border border-input bg-background px-2 text-xs" aria-label="ওয়ার্ড কলাম সংখ্যা">
                <option value={1}>১ কলাম</option>
                <option value={2}>২ কলাম</option>
              </select>
              <select value={docxStyle.templateStyle} onChange={(e) => setDocxStyle((s) => ({ ...s, templateStyle: e.target.value as "COLORFUL" | "PLAIN" }))} className="h-8 rounded-md border border-input bg-background px-2 text-xs" aria-label="ওয়ার্ড স্টাইল">
                <option value="COLORFUL">রঙিন</option>
                <option value="PLAIN">সাদা-কালো</option>
              </select>
              {([
                ["showAnswer", "উত্তর"],
                ["showExplanation", "ব্যাখ্যা"],
                ["showAnalysis", "পুনরাবৃত্তি বিশ্লেষণ"],
              ] as const).map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-1">
                  <input type="checkbox" checked={docxStyle[key]} onChange={(e) => setDocxStyle((s) => ({ ...s, [key]: e.target.checked }))} className="size-3.5 accent-primary" />
                  {label}
                </label>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {qQuery.length < 2 ? "কমপক্ষে ২টি অক্ষর লিখুন" : qLoading ? "খোঁজা হচ্ছে..." : `${qItems.length}টি প্রশ্ন দেখাচ্ছে (সর্বোচ্চ ২০)`}
            </p>
          </CardContent>
        </Card>
      )}

      {mode === "questions" && qItems.length > 0 && (
        <div className="mt-4 max-h-[540px] space-y-2 overflow-y-auto rounded-lg border p-3">
          {qItems.map((hit) => (
            <div key={hit.id} className={`flex items-start gap-2 rounded-md border p-2.5 ${qSelected.has(hit.id) ? "border-primary/40 bg-primary/5" : "border-transparent"}`}>
              <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                <input type="checkbox" checked={qSelected.has(hit.id)} onChange={() => toggleQSelected(hit.id)} className="mt-1 size-4 accent-primary" aria-label="প্রশ্ন নির্বাচন" />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs text-muted-foreground">
                    {hit.questionSet.subExamCategory.examCategory.name} › {hit.questionSet.subExamCategory.name} › {hit.questionSet.title}
                  </p>
                  <p className="text-sm font-medium">{hit.questionText}</p>
                  <div className="flex flex-wrap gap-1">
                    {[hit.optionA, hit.optionB, hit.optionC, hit.optionD].map((op, i) => (
                      <Badge key={i} variant={["A","B","C","D"][i] === hit.correctAnswer ? "default" : "outline"} className="font-normal">
                        {["ক","খ","গ","ঘ"][i]}) {op.slice(0, 40)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </label>
              <button
                type="button"
                onClick={() => void toggleQFavorite(hit.id)}
                aria-label={qFavorites.has(hit.id) ? "ফেভারিট থেকে সরান" : "ফেভারিটে যোগ করুন"}
                aria-pressed={qFavorites.has(hit.id)}
                className={`shrink-0 rounded-md p-1.5 hover:bg-muted ${qFavorites.has(hit.id) ? "text-rose-500" : "text-muted-foreground"}`}
              >
                <Heart className={`size-4 ${qFavorites.has(hit.id) ? "fill-rose-500" : ""}`} />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <Alert variant="destructive" className="mt-4"><AlertDescription>{error}</AlertDescription></Alert>}

      {job && (
        <Card className="mt-4 border-primary/30">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">সিড ফাইল তৈরির জব: {job.id}</p>
                <p className="text-xs text-muted-foreground">
                  {job.status === "DONE" ? "সম্পন্ন" : job.status === "FAILED" ? `ব্যর্থ: ${job.error}` : `${job.processed}/${job.total} প্রশ্নসেট বিশ্লেষণ করা হয়েছে`}
                </p>
              </div>
              {job.status === "DONE" && (
                <Button size="sm" onClick={() => void downloadSeedJob(job.id)}>
                  <Download className="mr-1.5 size-4" /> ZIP ডাউনলোড
                </Button>
              )}
            </div>
            {(job.status === "PENDING" || job.status === "PROCESSING") && (
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-primary transition-all" style={{ width: `${job.total ? (job.processed / job.total) * 100 : 0}%` }} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {mode === "topic" && loading && query.length >= 2 && <div className="mt-4 space-y-3">{[0,1,2].map(i => <Skeleton key={i} className="h-32 w-full" />)}</div>}

      {mode === "topic" && !loading && query.length >= 2 && items.length === 0 && (
        <Card className="mt-4"><CardContent className="py-12 text-center text-muted-foreground">এই টপিকে কোনো প্রশ্নসেট পাওয়া যায়নি।</CardContent></Card>
      )}

      {mode === "topic" && items.length > 0 && (
        <div className="mt-4 space-y-3">
          {items.map(s => (
            <Card key={s.setId} className={selected.has(s.setId) ? "border-primary/50 bg-primary/5" : ""}>
              <CardContent className="flex items-start gap-3 py-4">
                <input type="checkbox" checked={selected.has(s.setId)} onChange={() => toggle(s.setId)} className="mt-1 size-4 accent-primary" aria-label={`${s.title} নির্বাচন`} />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <nav className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{s.examCategory.name}</span>
                    <ChevronRight className="size-3" />
                    <span className="font-medium text-foreground">{s.subExamCategory.name}</span>
                    <ChevronRight className="size-3" />
                    <span className="truncate">{s.examName}</span>
                  </nav>
                  <h3 className="font-semibold leading-snug">{s.title}</h3>
                  {s.topics && (
                    <div className="rounded-lg border bg-muted/30">
                      <div className="flex items-center justify-between gap-2 border-b px-3 py-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                          টপিক / সিলেবাস
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleTopics(s.setId)}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-primary hover:bg-primary/10"
                          aria-expanded={expandedTopics.has(s.setId)}
                        >
                          {expandedTopics.has(s.setId) ? (
                            <><ChevronUp className="size-3" /> সংকুচিত করুন</>
                          ) : (
                            <><ChevronDown className="size-3" /> পুরো দেখুন</>
                          )}
                        </button>
                      </div>
                      <p
                        className={`whitespace-pre-wrap px-3 py-2 text-sm leading-relaxed text-foreground/80 ${
                          expandedTopics.has(s.setId)
                            ? "max-h-96 overflow-y-auto"
                            : "max-h-28 overflow-y-auto"
                        }`}
                      >
                        {s.topics}
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <Badge variant="outline">{bnDate(s.date)}</Badge>
                    <Badge variant="outline">{s.questionCount} প্রশ্ন</Badge>
                    <Badge variant={s.isLive ? "default" : "secondary"}>{s.isLive ? "লাইভ" : "আর্কাইভ"}</Badge>
                    <Badge variant="outline">{s.setId}</Badge>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => void downloadSetSeed(s.setId, `${s.examName}-${s.subExamCategory.name}.ts`).catch(e => setError(String(e)))}
                >
                  <Download className="mr-1.5 size-4" /> সিড ফাইল
                </Button>
              </CardContent>
            </Card>
          ))}
          {nextCursor && (
            <div className="text-center pt-2"><Button variant="outline" onClick={() => void doSearch(nextCursor)} disabled={loading}>আরো দেখুন</Button></div>
          )}
        </div>
      )}

      <p className="mt-8 text-xs text-muted-foreground">
        <Link href="/admin/search" className="underline">প্রশ্ন/ব্যাখ্যা সার্চ</Link> · প্রতিটি ফাইলে পাবলিক পরীক্ষার মিল, তারিখ, ক্যাটাগরি ও পরিবর্তন বিশ্লেষণ ব্যাখ্যার আগে যোগ করা হয়।
      </p>
    </div>
  );
}

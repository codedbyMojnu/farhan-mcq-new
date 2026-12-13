"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { ContentSkeleton } from "@/components/ui/loading-skeleton";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/features/auth";
import {
  buildDefaultDocxStyleConfig,
  docxService,
  type DocxStyleConfigInput,
} from "@/features/docs";
import {
  examCategoryService,
  type ExamCategory,
} from "@/features/exam-categories";
import {
  questionSetService,
  type FreeTierStatus,
  type QuestionSet,
} from "@/features/question-sets";
import {
  subExamCategoryService,
  type SubExamCategory,
} from "@/features/sub-exam-categories";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  LockKeyhole,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { DocxStylePanel } from "./docx-style-panel";

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 90;
const STUCK_QUEUED_MS = 45_000;

interface DocxGeneratorProps {
  /** Base path of the preview page, e.g. "/docs/preview". */
  previewBasePath: string;
  /** Show the free-trial quota (member docs page only). */
  enforceFreeTier?: boolean;
  maxWidthClassName?: string;
  /** Kept for backwards compatibility with existing callers. */
  showDonationBanner?: boolean;
}

function setLabel(set: QuestionSet): string {
  const date = new Date(set.date).toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  return `${set.title} — ${date}`;
}

export function DocxGenerator({
  previewBasePath,
  enforceFreeTier = false,
  maxWidthClassName = "max-w-4xl",
}: DocxGeneratorProps) {
  const router = useRouter();
  const { user, isLoading: authLoading, isAdmin } = useAuth();

  const [categories, setCategories] = useState<ExamCategory[]>([]);
  const [subCategories, setSubCategories] = useState<SubExamCategory[]>([]);
  const [sets, setSets] = useState<QuestionSet[]>([]);
  const [examSlug, setExamSlug] = useState("");
  const [subSlug, setSubSlug] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingSets, setLoadingSets] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [styleConfig, setStyleConfig] = useState<DocxStyleConfigInput>(
    buildDefaultDocxStyleConfig,
  );
  const [freeTier, setFreeTier] = useState<FreeTierStatus | null>(null);
  const [loadingLists, setLoadingLists] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollStarted = useRef<number | null>(null);

  // Only load data once we know the visitor is a member.
  useEffect(() => {
    if (!user) return;
    examCategoryService
      .getAll()
      .then(setCategories)
      .catch(() => setCategories([]))
      .finally(() => setLoadingLists(false));
    if (enforceFreeTier && !isAdmin) {
      questionSetService
        .getFreeTierStatus()
        .then(setFreeTier)
        .catch(() => setFreeTier(null));
    }
  }, [user, enforceFreeTier, isAdmin]);

  useEffect(() => {
    if (!examSlug) return;
    subExamCategoryService
      .getByCategorySlug(examSlug)
      .then(setSubCategories)
      .catch(() => setSubCategories([]));
  }, [examSlug]);

  // Search and pagination happen on the server, so every set in the sub-category
  // is searchable — not just the first page returned by the old archive endpoint.
  useEffect(() => {
    if (!subSlug) {
      setSets([]);
      setTotal(0);
      setTotalPages(1);
      return;
    }
    let alive = true;
    setLoadingSets(true);
    const timer = setTimeout(() => {
      questionSetService
        .searchBySubCategorySlug(subSlug, search, page, pageSize)
        .then((res) => {
          if (!alive) return;
          setSets(res.data ?? []);
          setTotal(res.total ?? 0);
          setTotalPages(res.totalPages ?? 1);
        })
        .catch(() => {
          if (!alive) return;
          setSets([]);
          setTotal(0);
          setTotalPages(1);
        })
        .finally(() => {
          if (alive) setLoadingSets(false);
        });
    }, 250);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [subSlug, search, page, pageSize]);

  useEffect(() => {
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, []);

  const paidSelected = useMemo(
    () => sets.filter((s) => selectedIds.includes(s.id) && !s.isFree).length,
    [sets, selectedIds],
  );
  const quotaApplies = enforceFreeTier && !isAdmin && !freeTier?.hasActivePackage;
  const quotaExceeded = Boolean(
    quotaApplies && freeTier && paidSelected > freeTier.remaining,
  );
  const lockedSelected = useMemo(
    () =>
      isAdmin
        ? 0
        : sets.filter((s) => selectedIds.includes(s.id) && s.isLocked).length,
    [sets, selectedIds, isAdmin],
  );

  function toggleSet(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function pollJob(jobId: string, attempt: number) {
    if (attempt > MAX_POLL_ATTEMPTS) {
      setGenerating(false);
      setProgressText("");
      setError("Docx তৈরি করতে অনেক সময় লাগছে। আবার চেষ্টা করুন।");
      return;
    }
    docxService
      .getJobStatus(jobId)
      .then((status) => {
        if (
          pollStarted.current !== null &&
          Date.now() - pollStarted.current > STUCK_QUEUED_MS &&
          status.status === "QUEUED" &&
          status.progress === 0
        ) {
          setGenerating(false);
          setProgressText("");
          setError("Docx ওয়ার্কার চালু নেই। কিছুক্ষণ পর আবার চেষ্টা করুন।");
          return;
        }
        if (status.status === "DONE" && status.document) {
          setGenerating(false);
          router.push(`${previewBasePath}/${status.document.id}`);
        } else if (status.status === "FAILED") {
          setGenerating(false);
          setProgressText("");
          setError(status.errorMessage || "Docx তৈরি ব্যর্থ হয়েছে।");
        } else {
          setProgressText(
            status.status === "QUEUED"
              ? "কিউতে আছে..."
              : `Docx তৈরি হচ্ছে... ${status.progress}%`,
          );
          pollTimer.current = setTimeout(
            () => pollJob(jobId, attempt + 1),
            POLL_INTERVAL_MS,
          );
        }
      })
      .catch(() => {
        setGenerating(false);
        setProgressText("");
        setError("Docx-এর অবস্থা জানা যায়নি। আবার চেষ্টা করুন।");
      });
  }

  async function handleGenerate() {
    if (selectedIds.length === 0 || generating || quotaExceeded || lockedSelected > 0) return;
    setGenerating(true);
    setError(null);
    setProgressText("শুরু হচ্ছে...");
    try {
      const result = await docxService.generate(selectedIds, styleConfig);
      if (result.cached && result.document) {
        router.push(`${previewBasePath}/${result.document.id}`);
        return;
      }
      if (result.jobId) {
        pollStarted.current = Date.now();
        pollJob(result.jobId, 0);
      } else {
        setGenerating(false);
        setProgressText("");
        setError("অপ্রত্যাশিত সাড়া পাওয়া গেছে। আবার চেষ্টা করুন।");
      }
    } catch (err) {
      setGenerating(false);
      setProgressText("");
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Docx তৈরি শুরু করা যায়নি। আবার চেষ্টা করুন।",
      );
    }
  }

  if (authLoading) {
    return (
      <div className={`mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 ${maxWidthClassName}`}>
        <ContentSkeleton />
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`mx-auto w-full px-4 py-10 sm:px-6 lg:px-8 ${maxWidthClassName}`}>
        <Card className="mx-auto max-w-md border-primary/20 text-center">
          <CardContent className="flex flex-col items-center gap-3 py-10">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <LockKeyhole className="size-6" />
            </span>
            <h1 className="text-xl font-semibold tracking-tight">লগইন প্রয়োজন</h1>
            <p className="text-sm text-muted-foreground">
              Docx তৈরি করতে আপনার অ্যাকাউন্টে লগইন করুন। ফ্রি ব্যবহারকারী ৫টি
              প্রশ্নসেট পর্যন্ত ডাউনলোড করতে পারেন।
            </p>
            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <Button asChild className="flex-1">
                <Link href="/login?next=/docs">লগইন করুন</Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link href="/register?next=/docs">নিবন্ধন করুন</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const examOptions: ComboboxOption[] = categories.map((c) => ({
    value: c.slug,
    label: c.name,
  }));
  const subOptions: ComboboxOption[] = subCategories.map((c) => ({
    value: c.slug,
    label: c.name,
  }));

  return (
    <div className={`mx-auto w-full space-y-6 px-4 py-8 sm:px-6 lg:px-8 ${maxWidthClassName}`}>
      <header className="space-y-1">
        <div className="flex items-center gap-2 text-primary">
          <FileText className="size-5" />
          <span className="text-sm font-medium">Docx জেনারেটর</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">প্রশ্নপত্র তৈরি করুন</h1>
        <p className="text-sm text-muted-foreground">
          পরীক্ষা ও প্রশ্নসেট বেছে নিন, ডিজাইন ঠিক করে Word ফাইল ডাউনলোড করুন।
        </p>
      </header>

      {quotaApplies && freeTier && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium">
                ফ্রি কোটা: {freeTier.limit - freeTier.used} / {freeTier.limit}টি প্রশ্নসেট বাকি
              </p>
              <p className="text-xs text-muted-foreground">
                ফ্রি ব্যবহারকারী শুধু অনুমোদিত প্রশ্নসেট ডাউনলোড করতে পারেন।
              </p>
            </div>
            {freeTier.remaining === 0 && (
              <Button asChild size="sm">
                <Link href="/subscriptions">প্যাকেজ কিনুন</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">১. প্রশ্নসেট বেছে নিন</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">পরীক্ষার ক্যাটাগরি</label>
              <Combobox
                options={examOptions}
                value={examSlug || null}
                onChange={(value) => {
                  setExamSlug(value);
                  setSubSlug("");
                  setSets([]);
                  setPage(1);
                  setSelectedIds([]);
                }}
                placeholder="পরীক্ষা বেছে নিন"
                disabled={loadingLists}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">সাব-ক্যাটাগরি</label>
              <Combobox
                options={subOptions}
                value={subSlug || null}
                onChange={(value) => {
                  setSubSlug(value);
                  setPage(1);
                  setSelectedIds([]);
                }}
                placeholder="সাব-ক্যাটাগরি বেছে নিন"
                disabled={!examSlug || subCategories.length === 0}
              />
            </div>
          </div>

          {subSlug && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">
                  নির্বাচিত: {selectedIds.length}টি
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      placeholder="প্রশ্নসেট বা টপিক খুঁজুন"
                      className="w-44 pl-8 sm:w-56"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const ids = sets.map((s) => s.id);
                      const all = ids.every((id) => selectedIds.includes(id));
                      setSelectedIds((prev) =>
                        all
                          ? prev.filter((id) => !ids.includes(id))
                          : Array.from(new Set([...prev, ...ids])),
                      );
                    }}
                    disabled={sets.length === 0}
                  >
                    {sets.every((s) => selectedIds.includes(s.id))
                      ? "এই পেইজ বাদ দিন"
                      : "এই পেইজ বেছে নিন"}
                  </Button>
                </div>
              </div>

              <div className="max-h-72 space-y-2 overflow-y-auto rounded-lg border p-3">
                {loadingSets && (
                  <p className="py-6 text-center text-sm text-muted-foreground">লোড হচ্ছে…</p>
                )}
                {!loadingSets && sets.length === 0 && (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    কোনো প্রশ্নসেট পাওয়া যায়নি।
                  </p>
                )}
                {sets.map((set) => (
                  <label
                    key={set.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg p-2 text-sm transition-colors hover:bg-muted/60 ${
                      set.isLocked && !isAdmin ? "opacity-60" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-1 size-4 accent-primary"
                      checked={selectedIds.includes(set.id)}
                      onChange={() => toggleSet(set.id)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{setLabel(set)}</span>
                      {set.topics && (
                        <span
                          className="mt-1 block line-clamp-1 text-xs text-muted-foreground"
                          title={set.topics}
                        >
                          টপিক: {set.topics}
                        </span>
                      )}
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        {set.subject && (
                          <Badge variant="secondary" className="text-xs">
                            {set.subject}
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {set.isFree ? "ফ্রি" : "প্রিমিয়াম"}
                        </Badge>
                        {set.isLocked && !isAdmin && (
                          <Badge variant="destructive" className="text-xs">
                            লক করা
                          </Badge>
                        )}
                      </span>
                    </span>
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  মোট {total} টি · পেইজ {page}/{totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1 || loadingSets}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="size-4" /> আগে
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages || loadingSets}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    পরে <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>

              {quotaExceeded && (
                <p className="flex items-center gap-2 text-sm text-destructive">
                  <AlertTriangle className="size-4" />
                  আপনার ফ্রি কোটার চেয়ে বেশি প্রিমিয়াম প্রশ্নসেট বেছে নিয়েছেন।
                </p>
              )}
              {lockedSelected > 0 && (
                <p className="flex items-center gap-2 text-sm text-destructive">
                  <LockKeyhole className="size-4" />
                  লক করা প্রশ্নসেট বাদ দিন অথবা প্যাকেজ কিনুন।
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">২. ডিজাইন ও তৈরি করুন</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <DocxStylePanel value={styleConfig} onChange={setStyleConfig} />

          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="size-4" />
              <AlertTitle>সমস্যা হয়েছে</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {generating && (
            <div className="space-y-2">
              <Progress value={progressText.includes("%") ? Number(progressText.match(/\d+/)?.[0] ?? 0) : undefined} />
              <p className="text-sm text-muted-foreground">{progressText}</p>
            </div>
          )}

          <Button
            size="lg"
            className="w-full gap-2"
            onClick={handleGenerate}
            disabled={
              selectedIds.length === 0 || generating || quotaExceeded || lockedSelected > 0
            }
          >
            {generating ? (
              "তৈরি হচ্ছে..."
            ) : (
              <>
                <CheckCircle2 className="size-4" />
                Docx তৈরি করুন ({selectedIds.length})
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

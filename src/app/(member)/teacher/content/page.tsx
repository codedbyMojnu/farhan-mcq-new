"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyLinkButton } from "@/features/shops/components/copy-link-button";
import { ManageActions } from "@/features/shops/components/manage-actions";
import {
  itemPublicUrl,
  shopPublicUrl,
  taka,
  teacherApi,
} from "@/features/shops/services/shop.api";

type Kind = "category" | "sub" | "set" | "question" | "pdf";

const KIND_LABEL: Record<Kind, string> = {
  category: "ক্যাটাগরি",
  sub: "সাব-ক্যাটাগরি",
  set: "প্রশ্নসেট",
  question: "প্রশ্ন",
  pdf: "PDF",
};

const DOC_TYPES: Array<[string, string]> = [
  ["NOTES", "নোট"],
  ["QUESTION_BANK", "প্রশ্নব্যাংক"],
  ["MODEL_TEST", "মডেল টেস্ট"],
  ["PREVIOUS_QUESTIONS", "পূর্বের প্রশ্ন"],
  ["BOOK_GUIDE", "বই/গাইড"],
  ["SYLLABUS", "সিলেবাস"],
  ["OTHER", "অন্যান্য"],
];

function PriceCell({ itemKind, id, priceMinor, onSaved }: {
  itemKind: "set" | "pdf";
  id: string;
  priceMinor: number;
  onSaved: () => void;
}) {
  const [value, setValue] = useState(String(priceMinor / 100));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      if (itemKind === "set") await teacherApi.setPrice(id, Number(value) || 0);
      else await teacherApi.pdfPrice(id, Number(value) || 0);
      toast.success("দাম আপডেট হয়েছে");
      onSaved();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Input className="h-8 w-24" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
      <Button size="sm" variant="outline" disabled={saving} onClick={() => void save()}>
        {saving ? "…" : "সেভ"}
      </Button>
    </div>
  );
}

export default function TeacherContentPage() {
  const [data, setData] = useState<any>(null);
  const [kind, setKind] = useState<Kind>("category");
  const [form, setForm] = useState<Record<string, string>>({ parent: "", name: "", slug: "", duration: "30", marks: "40", subject: "", price: "0", docType: "NOTES", description: "" });
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [questionSetId, setQuestionSetId] = useState("");
  const [questions, setQuestions] = useState<any[] | null>(null);

  const load = useCallback(() => teacherApi.content().then(setData).catch((e) => toast.error(e.message)), []);
  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!questionSetId) { setQuestions(null); return; }
    teacherApi.questions(questionSetId).then(setQuestions).catch(() => setQuestions([]));
  }, [questionSetId, data]);

  const shopSlug: string | undefined = data?.shop?.slug;
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setSubmitting(true);
    try {
      if (kind === "category") await teacherApi.createCategory({ name: form.name!, slug: form.slug! });
      else if (kind === "sub") await teacherApi.createSub({ examCategoryId: form.parent!, name: form.name!, slug: form.slug! });
      else if (kind === "set") {
        await teacherApi.createSet({
          subExamCategoryId: form.parent!, title: form.name!,
          duration: Number(form.duration) || 30, totalMarks: Number(form.marks) || 40,
          subject: form.subject?.trim() || "সাধারণ", priceTaka: Number(form.price) || 0,
        });
      } else if (kind === "pdf") {
        if (!file) throw new Error("PDF ফাইল বেছে নিন");
        const body = new FormData();
        body.append("title", form.name!);
        body.append("description", form.description ?? "");
        body.append("docType", form.docType!);
        body.append("priceTaka", form.price || "0");
        body.append("file", file);
        await teacherApi.createPdf(body);
        setFile(null);
      } else {
        await teacherApi.createQuestion({
          questionSetId: form.parent!, questionText: form.name!,
          optionA: form.a, optionB: form.b, optionC: form.c, optionD: form.d,
          correctAnswer: form.correct || "A", explanation: form.explanation || "",
        });
      }
      toast.success("সংরক্ষিত হয়েছে");
      setForm((f) => ({ ...f, name: "", slug: "", a: "", b: "", c: "", d: "", explanation: "", description: "" }));
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const parents: any[] = kind === "sub" ? data?.categories ?? [] : kind === "set" ? data?.subs ?? [] : kind === "question" ? data?.sets ?? [] : [];
  const needsParent = kind === "sub" || kind === "set" || kind === "question";
  const needsSlug = kind === "category" || kind === "sub";

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">কনটেন্ট ম্যানেজমেন্ট</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            ক্যাটাগরি → সাব-ক্যাটাগরি → প্রশ্নসেট → প্রশ্ন, সাথে PDF। দাম দিলে ছাত্ররা কিনে নেবে; ০ টাকা হলে ফ্রি।
          </p>
        </div>
        <Button variant="outline" asChild><Link href="/teacher/sell">আয়ের নিয়ম দেখুন →</Link></Button>
      </div>

      {shopSlug && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div>
              <p className="text-sm font-semibold">আপনার শপের লিংক</p>
              <p className="font-mono text-xs text-muted-foreground">{shopPublicUrl(shopSlug)}</p>
            </div>
            <CopyLinkButton url={shopPublicUrl(shopSlug)} label="শপের লিংক কপি" />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="space-y-4 py-6">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
              <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => setKind(k)}>
                {KIND_LABEL[k]}
              </Button>
            ))}
          </div>

          {needsParent && (
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">
                {kind === "sub" ? "কোন ক্যাটাগরিতে" : kind === "set" ? "কোন সাব-ক্যাটাগরিতে" : "কোন প্রশ্নসেটে"}
              </label>
              <select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.parent} onChange={(e) => set("parent", e.target.value)}>
                <option value="">নির্বাচন করুন</option>
                {parents.map((x: any) => <option key={x.id} value={x.id}>{x.name ?? x.title}</option>)}
              </select>
            </div>
          )}

          <Input placeholder={kind === "question" ? "প্রশ্ন লিখুন" : kind === "pdf" ? "PDF এর শিরোনাম" : "নাম / শিরোনাম"} value={form.name} onChange={(e) => set("name", e.target.value)} />
          {needsSlug && <Input placeholder="slug (ইংরেজি, ছোট অক্ষর, -)" value={form.slug} onChange={(e) => set("slug", e.target.value)} />}

          {kind === "set" && (
            <div className="grid gap-2 sm:grid-cols-4">
              <Input placeholder="মিনিট" value={form.duration} onChange={(e) => set("duration", e.target.value)} />
              <Input placeholder="নম্বর" value={form.marks} onChange={(e) => set("marks", e.target.value)} />
              <Input placeholder="বিষয়" value={form.subject} onChange={(e) => set("subject", e.target.value)} />
              <Input placeholder="দাম (৳), ০ = ফ্রি" inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} />
            </div>
          )}

          {kind === "pdf" && (
            <div className="grid gap-2 sm:grid-cols-2">
              <select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.docType} onChange={(e) => set("docType", e.target.value)}>
                {DOC_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <Input placeholder="দাম (৳), ০ = ফ্রি" inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} />
              <Input className="sm:col-span-2" placeholder="সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)" value={form.description} onChange={(e) => set("description", e.target.value)} />
              <input
                type="file"
                accept="application/pdf"
                className="sm:col-span-2 text-sm"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
          )}

          {kind === "question" && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                {(["a", "b", "c", "d"] as const).map((k) => (
                  <Input key={k} placeholder={`অপশন ${k.toUpperCase()}`} value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
                ))}
              </div>
              <select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.correct || "A"} onChange={(e) => set("correct", e.target.value)}>
                {["A", "B", "C", "D"].map((k) => <option key={k}>{k}</option>)}
              </select>
              <Input placeholder="ব্যাখ্যা (ঐচ্ছিক)" value={form.explanation ?? ""} onChange={(e) => set("explanation", e.target.value)} />
            </>
          )}

          <Button disabled={submitting} onClick={() => void submit()}>
            {submitting ? "সংরক্ষণ হচ্ছে…" : `${KIND_LABEL[kind]} যোগ করুন`}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 py-5">
          <h2 className="font-semibold">আপনার শপের কনটেন্ট ব্যবস্থাপনা</h2>
          <p className="text-xs text-muted-foreground">যেকোনো আইটেম সম্পাদনা বা মুছে ফেলুন। সব কিছু আপনার শপের ভেতরে থাকে।</p>
          <div className="grid gap-3 md:grid-cols-2">
            {(data?.categories ?? []).map((c: any) => (
              <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg border p-3">
                <div><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.slug}</p></div>
                <ManageActions
                  title={c.name}
                  fields={[{ key: "name", label: "নাম", value: c.name }, { key: "slug", label: "slug", value: c.slug }]}
                  onSave={(v) => teacherApi.updateCategory(c.id, { name: v.name ?? "", slug: v.slug })}
                  onDelete={() => teacherApi.deleteCategory(c.id)}
                  onChanged={() => void load()}
                />
              </div>
            ))}
            {(data?.subs ?? []).map((s: any) => (
              <div key={s.id} className="flex items-center justify-between gap-2 rounded-lg border p-3">
                <div><p className="text-sm font-medium">{s.name}</p><p className="text-xs text-muted-foreground">{s.slug}</p></div>
                <ManageActions
                  title={s.name}
                  fields={[{ key: "name", label: "নাম", value: s.name }, { key: "slug", label: "slug", value: s.slug }]}
                  onSave={(v) => teacherApi.updateSub(s.id, { name: v.name ?? "", slug: v.slug })}
                  onDelete={() => teacherApi.deleteSub(s.id)}
                  onChanged={() => void load()}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">প্রশ্ন ব্যবস্থাপনা</h2>
            <select
              className="h-9 rounded-md border bg-background px-3 text-sm"
              value={questionSetId}
              onChange={(e) => setQuestionSetId(e.target.value)}
            >
              <option value="">প্রশ্নসেট বাছুন</option>
              {(data?.sets ?? []).map((s: any) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </div>
          {questionSetId && (
            <div className="space-y-2">
              {(questions ?? []).map((q: any) => (
                <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{q.questionText}</p>
                    <p className="text-xs text-muted-foreground">সঠিক উত্তর: {q.correctAnswer}</p>
                  </div>
                  <ManageActions
                    title="প্রশ্ন"
                    fields={[
                      { key: "questionText", label: "প্রশ্ন", value: q.questionText },
                      { key: "optionA", label: "ক", value: q.optionA },
                      { key: "optionB", label: "খ", value: q.optionB },
                      { key: "optionC", label: "গ", value: q.optionC },
                      { key: "optionD", label: "ঘ", value: q.optionD },
                      { key: "correctAnswer", label: "সঠিক (A-D)", value: q.correctAnswer },
                    ]}
                    onSave={(v) => teacherApi.updateQuestion(q.id, v)}
                    onDelete={() => teacherApi.deleteQuestion(q.id)}
                    onChanged={() => void load()}
                  />
                </div>
              ))}
              {questions?.length === 0 && <p className="text-sm text-muted-foreground">এই সেটে কোনো প্রশ্ন নেই।</p>}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 py-5">
            <h2 className="font-semibold">প্রশ্নসেট ({data?.sets?.length ?? 0})</h2>
            {(data?.sets ?? []).length === 0 && <p className="text-sm text-muted-foreground">এখনো কোনো প্রশ্নসেট নেই।</p>}
            {(data?.sets ?? []).map((s: any) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">{s.title}</p>
                  {s.topics && (
                    <p className="line-clamp-1 text-xs text-muted-foreground" title={s.topics}>
                      টপিক: {s.topics}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">{s._count?.questions ?? 0} প্রশ্ন · {s.priceMinor === 0 ? "ফ্রি" : taka(s.priceMinor)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <PriceCell itemKind="set" id={s.id} priceMinor={s.priceMinor ?? 0} onSaved={() => void load()} />
                  {shopSlug && <CopyLinkButton url={itemPublicUrl(shopSlug, "sets", s.id)} label="লিংক" />}
                  <ManageActions
                    title={s.title}
                    fields={[
                      { key: "title", label: "শিরোনাম", value: s.title },
                      { key: "subject", label: "বিষয়", value: "" },
                      { key: "duration", label: "মিনিট", value: "", type: "number" },
                      { key: "totalMarks", label: "নম্বর", value: "", type: "number" },
                    ]}
                    onSave={(v) => teacherApi.updateSet(s.id, {
                      title: v.title,
                      ...(v.subject ? { subject: v.subject } : {}),
                      ...(v.duration ? { duration: Number(v.duration) } : {}),
                      ...(v.totalMarks ? { totalMarks: Number(v.totalMarks) } : {}),
                    })}
                    onDelete={() => teacherApi.deleteSet(s.id)}
                    onChanged={() => void load()}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 py-5">
            <h2 className="font-semibold">PDF ({data?.pdfs?.length ?? 0})</h2>
            {(data?.pdfs ?? []).length === 0 && <p className="text-sm text-muted-foreground">এখনো কোনো PDF নেই।</p>}
            {(data?.pdfs ?? []).map((p: any) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-muted-foreground">{p.priceMinor === 0 ? "ফ্রি" : taka(p.priceMinor)}{p.pageCount ? ` · ${p.pageCount} পৃষ্ঠা` : ""}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <PriceCell itemKind="pdf" id={p.id} priceMinor={p.priceMinor ?? 0} onSaved={() => void load()} />
                  {shopSlug && <CopyLinkButton url={itemPublicUrl(shopSlug, "pdfs", p.id)} label="লিংক" />}
                  <ManageActions
                    title={p.title}
                    fields={[{ key: "title", label: "শিরোনাম", value: p.title }, { key: "description", label: "বিবরণ", value: "" }]}
                    onSave={(v) => teacherApi.updatePdf(p.id, { title: v.title, ...(v.description ? { description: v.description } : {}) })}
                    onDelete={() => teacherApi.deletePdf(p.id)}
                    onChanged={() => void load()}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

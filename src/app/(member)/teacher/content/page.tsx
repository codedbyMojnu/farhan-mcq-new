"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { teacherApi } from "@/features/shops/services/shop.api";

export default function TeacherContentPage() {
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState<{ kind: "category" | "sub" | "set" | "question"; [k: string]: string | boolean }>({ kind: "category" });

  const load = useCallback(() => teacherApi.content().then(setData).catch((e) => toast.error(e.message)), []);
  useEffect(() => { void load(); }, [load]);

  const submit = async () => {
    try {
      if (form.kind === "category") await teacherApi.createCategory({ name: String(form.name), slug: String(form.slug) });
      else if (form.kind === "sub") await teacherApi.createSub({ examCategoryId: String(form.parent), name: String(form.name), slug: String(form.slug) });
      else if (form.kind === "set") await teacherApi.createSet({
        subExamCategoryId: String(form.parent), title: String(form.name),
        duration: Number(form.duration) || 30, totalMarks: Number(form.marks) || 40,
        subject: String(form.subject || "সাধারণ"), isFree: form.isFree === true,
      });
      else await teacherApi.createQuestion({
        questionSetId: String(form.parent), questionText: String(form.name),
        optionA: String(form.a), optionB: String(form.b), optionC: String(form.c), optionD: String(form.d),
        correctAnswer: String(form.correct), explanation: String(form.explanation || ""),
      });
      toast.success("সংরক্ষিত হয়েছে");
      setForm({ kind: form.kind });
      await load();
    } catch (e) { toast.error((e as Error).message); }
  };

  const kind = form.kind;
  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">কনটেন্ট ম্যানেজমেন্ট</h1>
          <p className="mt-1 text-sm text-muted-foreground">নিজের শপে ক্যাটাগরি, প্রশ্নসেট ও প্রশ্ন যোগ করুন। সব কিছু আপনার শপের অধীনে থাকে।</p></div>
        <Button variant="outline" asChild><Link href="/teacher/sell">বিক্রি সেট করুন →</Link></Button>
      </div>

      <Card>
        <CardContent className="space-y-4 py-6">
          <div className="flex flex-wrap gap-2">
            {(["category", "sub", "set", "question"] as const).map((k) => (
              <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => setForm({ kind: k })}>
                {k === "category" ? "ক্যাটাগরি" : k === "sub" ? "সাব-ক্যাটাগরি" : k === "set" ? "প্রশ্নসেট" : "প্রশ্ন"}
              </Button>
            ))}
          </div>

          {kind !== "category" && (
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">প্যারেন্ট</label>
              <select className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                value={String(form.parent ?? "")} onChange={(e) => set("parent", e.target.value)}>
                <option value="">নির্বাচন করুন</option>
                {(kind === "sub" ? data?.categories ?? [] : kind === "set" ? data?.subs ?? [] : data?.sets ?? []).map((x: any) => (
                  <option key={x.id} value={x.id}>{x.name ?? x.title}</option>
                ))}
              </select>
            </div>
          )}

          <Input placeholder={kind === "question" ? "প্রশ্ন লিখুন" : "নাম / শিরোনাম"} value={String(form.name ?? "")} onChange={(e) => set("name", e.target.value)} />
          {kind !== "question" && <Input placeholder="slug (ইংরেজি, ছোট অক্ষর)" value={String(form.slug ?? "")} onChange={(e) => set("slug", e.target.value)} />}
          {kind === "set" && (
            <div className="grid gap-2 sm:grid-cols-3">
              <Input placeholder="মিনিট" value={String(form.duration ?? "30")} onChange={(e) => set("duration", e.target.value)} />
              <Input placeholder="নম্বর" value={String(form.marks ?? "40")} onChange={(e) => set("marks", e.target.value)} />
              <Input placeholder="বিষয়" value={String(form.subject ?? "সাধারণ")} onChange={(e) => set("subject", e.target.value)} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isFree === true} onChange={(e) => set("isFree", e.target.checked)} />ফ্রি সেট</label>
            </div>
          )}
          {kind === "question" && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                {(["a", "b", "c", "d"] as const).map((k) => <Input key={k} placeholder={`অপশন ${k.toUpperCase()}`} value={String(form[k] ?? "")} onChange={(e) => set(k, e.target.value)} />)}
              </div>
              <select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={String(form.correct ?? "A")} onChange={(e) => set("correct", e.target.value)}>
                {["A", "B", "C", "D"].map((k) => <option key={k}>{k}</option>)}
              </select>
              <Input placeholder="ব্যাখ্যা (ঐচ্ছিক)" value={String(form.explanation ?? "")} onChange={(e) => set("explanation", e.target.value)} />
            </>
          )}
          <Button onClick={() => void submit()}>যোগ করুন</Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="py-4"><h2 className="mb-2 font-semibold">ক্যাটাগরি ({data?.categories?.length ?? 0})</h2>
          {(data?.categories ?? []).map((x: any) => <p key={x.id} className="text-sm">{x.name}</p>)}</CardContent></Card>
        <Card><CardContent className="py-4"><h2 className="mb-2 font-semibold">সাব-ক্যাটাগরি ({data?.subs?.length ?? 0})</h2>
          {(data?.subs ?? []).map((x: any) => <p key={x.id} className="text-sm">{x.name}</p>)}</CardContent></Card>
        <Card><CardContent className="py-4"><h2 className="mb-2 font-semibold">প্রশ্নসেট ({data?.sets?.length ?? 0})</h2>
          {(data?.sets ?? []).map((x: any) => <p key={x.id} className="text-sm">{x.title} · {x._count?.questions ?? 0} প্রশ্ন</p>)}</CardContent></Card>
      </div>
    </div>
  );
}

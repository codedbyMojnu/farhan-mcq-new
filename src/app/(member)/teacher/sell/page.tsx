"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { Coins,CreditCard } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { shopApi, teacherApi, taka } from "@/features/shops/services/shop.api";

export default function TeacherSellPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>(null);
  const [form, setForm] = useState({ name: "", price: "", durationDays: "30", discount: "0" });

  const load = useCallback(() => {
    teacherApi.packages().then(setPackages).catch(() => {});
    shopApi.dashboard().then(setDashboard).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async () => {
    try {
      await teacherApi.createPackage({
        name: form.name, price: Number(form.price), durationDays: Number(form.durationDays), discount: Number(form.discount),
      });
      toast.success("প্যাকেজ তৈরি হয়েছে");
      setForm({ name: "", price: "", durationDays: "30", discount: "0" });
      load();
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold">বিক্রি ও আয়</h1>
        <p className="mt-1 text-sm text-muted-foreground">আপনার শপের প্যাকেজ তৈরি করুন। পেমেন্ট বকশা/নগদে নেওয়া হয়, অ্যাডমিন অনুমোদনের পর আপনার অংশ ওয়ালেটে যায়।</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-5"><Coins className="size-6 text-emerald-600" /><div><p className="text-xs text-muted-foreground">আপনার আয়</p><p className="text-xl font-bold">{taka(dashboard?.income?.teacherMinor ?? 0)}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5"><CreditCard className="size-6 text-primary" /><div><p className="text-xs text-muted-foreground">প্যাকেজ</p><p className="text-xl font-bold">{packages.length}</p></div></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">আয়ের শেয়ার</p><p className="text-xl font-bold">৭০% আপনি · ৩০% প্ল্যাটফর্ম</p></CardContent></Card>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="py-6">
          <h2 className="font-semibold">আপনি কীভাবে আয় করবেন — ৬ ধাপ</h2>
          <ol className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <li>১. /teacher/content এ ক্যাটাগরি → সাব-ক্যাটাগরি → প্রশ্নসেট → প্রশ্ন যোগ করুন।</li>
            <li>২. এই পেইজে আপনার শপের জন্য প্যাকেজ ও দাম নির্ধারণ করুন।</li>
            <li>৩. শিক্ষার্থীরা /shops পেইজে বা আপনার সাবডোমেইন লিংকে আপনার শপ খুঁজে পাবে।</li>
            <li>৪. তারা বকশা/নগদে পেমেন্ট করে Transaction ID জমা দেয়।</li>
            <li>৫. সুপার অ্যাডমিন পেমেন্ট অনুমোদন করলে বিক্রির ৭০% আপনার ওয়ালেটে যায় (৩০% প্ল্যাটফর্ম)।</li>
            <li>৬. ৭ দিন পর /earn থেকে উইথড্রয়াল করুন।</li>
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 py-6">
          <h2 className="font-semibold">নতুন প্যাকেজ</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <Input placeholder="প্যাকেজের নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="দাম (৳)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <Input placeholder="দিন" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} />
            <Input placeholder="ছাড় (৳)" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
          </div>
          <Button disabled={!form.name || !form.price} onClick={() => void submit()}>প্যাকেজ তৈরি করুন</Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="py-5">
          <h2 className="mb-3 font-semibold">আপনার প্যাকেজ</h2>
          {packages.length === 0 ? <p className="text-sm text-muted-foreground">এখনো কোনো প্যাকেজ নেই। উপর থেকে তৈরি করুন।</p> : (
            <div className="space-y-2">
              {packages.map((p) => <div key={p.id} className="flex justify-between rounded-lg border px-3 py-2 text-sm"><span>{p.name}</span><span>৳{p.price} · {p.durationDays} দিন</span></div>)}
            </div>
          )}
          <Button className="mt-4" variant="outline" asChild><Link href="/teacher/earnings">আয়ের বিস্তারিত দেখুন</Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}

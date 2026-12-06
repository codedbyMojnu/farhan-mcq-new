"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Briefcase, Coins, FileText, FolderOpen, LayoutDashboard, Plus, Video } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/features/auth";
import { shopApi, taka, type TeacherDashboard } from "@/features/shops/services/shop.api";

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<TeacherDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shopApi.dashboard().then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 text-sm text-muted-foreground">লোড হচ্ছে…</div>;

  if (!data) {
    return (
      <div className="px-4 py-10 sm:px-6 lg:px-8">
        <Card className="mx-auto max-w-xl text-center">
          <CardContent className="py-12">
            <Briefcase className="mx-auto mb-4 size-12 text-primary" />
            <h1 className="text-2xl font-bold">আপনার শপ তৈরি করুন</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              ফ্রিতে শপ খুলুন, নিজের কনটেন্ট দিয়ে পরীক্ষা দিন এবং আয় করুন। {user?.mobile} দিয়ে শুরু করুন।
            </p>
            <Button className="mt-6" asChild><Link href="/teacher/onboarding"><Plus className="mr-2 size-4" />শপ তৈরি করুন</Link></Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { shop, counts, income } = data;
  const cards = [
    { label: "ক্যাটাগরি", value: counts.categories, icon: FolderOpen },
    { label: "সাব-ক্যাটাগরি", value: counts.subCategories, icon: LayoutDashboard },
    { label: "প্রশ্নসেট", value: counts.sets, icon: BookOpen },
    { label: "প্রশ্ন", value: counts.questions, icon: FileText },
    { label: "পিডিএফ", value: counts.pdfs, icon: FileText },
    { label: "ভিডিও", value: counts.videos, icon: Video },
  ];

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6">
        <div>
          <p className="text-xs font-medium text-muted-foreground">শিক্ষক শপ · {shop.plan}</p>
          <h1 className="mt-1 text-2xl font-bold">{shop.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {shop.tagline || "নিজের কনটেন্ট, নিজের পরীক্ষা, নিজের আয়।"} · {shop.slug}.farhanmcq.com
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/teacher/shop">শপ সেটিংস</Link></Button>
          <Button asChild><Link href="/teacher/earnings"><Coins className="mr-2 size-4" />আয় দেখুন</Link></Button>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-300/40 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 dark:from-emerald-950/20 dark:to-teal-950/20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">মোট আয় (অ্যাডমিন অনুমোদনের পর)</p>
            <p className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">{taka(income.teacherMinor)}</p>
            <p className="mt-1 text-xs text-muted-foreground">মোট বিক্রি {taka(income.grossMinor)} · {income.entries}টি লেনদেন</p>
          </div>
          <Button variant="outline" asChild><Link href="/teacher/earnings">বিস্তারিত দেখুন →</Link></Button>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="card-hover-lift">
            <CardContent className="flex items-center gap-3 p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10"><Icon className="size-5 text-primary" /></span>
              <div><p className="text-xs text-muted-foreground">{label}</p><p className="text-lg font-bold">{value}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">দ্রুত কাজ</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link href="/teacher/content" className="card-hover-lift rounded-xl border p-4 text-sm font-medium hover:text-primary">কনটেন্ট যোগ করুন</Link>
          <Link href="/teacher/sell" className="card-hover-lift rounded-xl border p-4 text-sm font-medium hover:text-primary">প্যাকেজ ও বিক্রি</Link>
          <Link href="/teacher/shop" className="card-hover-lift rounded-xl border p-4 text-sm font-medium hover:text-primary">শপ ব্র্যান্ডিং ও ডোমেইন</Link>
          <Link href="/teacher/earnings" className="card-hover-lift rounded-xl border p-4 text-sm font-medium hover:text-primary">আয় ও উইথড্রয়াল</Link>
          <Link href="/exams" className="card-hover-lift rounded-xl border p-4 text-sm font-medium hover:text-primary">পরীক্ষা দেখুন</Link>
        </div>
      </section>
    </div>
  );
}

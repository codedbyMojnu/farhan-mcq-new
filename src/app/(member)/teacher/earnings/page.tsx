"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Coins, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { shopApi, taka, type TeacherDashboard } from "@/features/shops/services/shop.api";

export default function TeacherEarningsPage() {
  const [data, setData] = useState<TeacherDashboard | null>(null);
  const [entries, setEntries] = useState<any[]>([]);

  useEffect(() => {
    shopApi.dashboard().then(setData).catch(() => {});
    shopApi.earnings().then(setEntries).catch(() => {});
  }, []);

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold">আয় ও লেনদেন</h1>
        <p className="mt-1 text-sm text-muted-foreground">শিক্ষক ৭০% এবং প্ল্যাটফর্ম ৩০% — এমআরএফ ফি বাদ দিয়ে। টাকা ৭ দিন পর উইথড্রয়ালযোগ্য।</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-5">
          <Coins className="size-6 text-emerald-600" />
          <div><p className="text-xs text-muted-foreground">মোট বিক্রি</p><p className="text-xl font-bold">{taka(data?.income.grossMinor ?? 0)}</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5">
          <Wallet className="size-6 text-primary" />
          <div><p className="text-xs text-muted-foreground">আপনার অংশ</p><p className="text-xl font-bold">{taka(data?.income.teacherMinor ?? 0)}</p></div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <p className="text-xs text-muted-foreground">উইথড্রয়াল</p>
          <Button className="mt-2" size="sm" asChild><Link href="/earn">ওয়ালেটে যান</Link></Button>
        </CardContent></Card>
      </div>

      <Card>
        <CardContent className="py-5">
          <h2 className="mb-3 font-semibold">সাম্প্রতিক লেনদেন</h2>
          {entries.length === 0 ? <p className="text-sm text-muted-foreground">এখনো কোনো বিক্রি নেই।</p> : (
            <div className="space-y-2">
              {entries.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                  <span className="text-muted-foreground">{new Date(e.createdAt).toLocaleString("bn-BD")}</span>
                  <span>মোট {taka(e.grossMinor)} · আপনি {taka(e.teacherMinor)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

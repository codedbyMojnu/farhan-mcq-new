"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Coins, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  commerceApi,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  taka,
  type ShopOrder,
} from "@/features/shops/services/shop.api";

const STEPS = [
  "ক্যাটাগরি, সেট ও PDF যোগ করে দাম দিন (দাম ০ হলে ফ্রি)।",
  "শিক্ষার্থী আপনার শপের লিংক বা আইটেমের লিংক থেকে কিনে নেয় এবং বিকাশ / নগদ / রকেটে টাকা পাঠিয়ে Transaction ID জমা দেয়।",
  "আমরা পেমেন্ট যাচাই করে অনুমোদন দিলে বিক্রির ৭০% আপনার ওয়ালেটে যোগ হয়। বাকি ৩০% প্ল্যাটফর্ম কমিশন।",
  "অনুমোদনের পর ৭ দিন টাকা ‘হোল্ডে’ থাকে। এই সময় পর্যন্ত উইথড্রয়াল করা যায় না।",
  "৭ দিন পর ওয়ালেট থেকে বিকাশ / নগদ / রকেটে উইথড্রয়াল করুন।",
];

export default function TeacherEarningsPage() {
  const [orders, setOrders] = useState<ShopOrder[] | null>(null);

  useEffect(() => {
    commerceApi.teacherOrders().then(setOrders).catch(() => setOrders([]));
  }, []);

  const summary = useMemo(() => {
    const now = Date.now();
    const approved = (orders ?? []).filter((o) => o.status === "APPROVED");
    const onHold = approved.filter((o) => o.holdUntil && new Date(o.holdUntil).getTime() > now);
    return {
      sales: approved.reduce((sum, o) => sum + o.amountMinor, 0),
      teacherShare: approved.reduce((sum, o) => sum + o.teacherMinor, 0),
      onHold: onHold.reduce((sum, o) => sum + o.teacherMinor, 0),
      pending: (orders ?? []).filter((o) => o.status === "PENDING").length,
    };
  }, [orders]);

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold">আয় ও বিক্রি</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          প্রতিটি বিক্রিতে আপনি ৭০%, প্ল্যাটফর্ম ৩০%। অনুমোদনের পর ৭ দিন হোল্ড, তারপর উইথড্রয়াল।
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card><CardContent className="flex items-center gap-3 p-5">
          <Coins className="size-6 text-emerald-600" />
          <div><p className="text-xs text-muted-foreground">মোট বিক্রি</p><p className="text-xl font-bold">{taka(summary.sales)}</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5">
          <Wallet className="size-6 text-primary" />
          <div><p className="text-xs text-muted-foreground">আপনার অংশ (৭০%)</p><p className="text-xl font-bold">{taka(summary.teacherShare)}</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5">
          <Clock className="size-6 text-amber-600" />
          <div><p className="text-xs text-muted-foreground">৭ দিন হোল্ডে</p><p className="text-xl font-bold">{taka(summary.onHold)}</p></div>
        </CardContent></Card>
        <Card><CardContent className="space-y-2 p-5">
          <p className="text-xs text-muted-foreground">উইথড্রয়াল</p>
          <Button size="sm" asChild><Link href="/earn">ওয়ালেটে যান</Link></Button>
        </CardContent></Card>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="space-y-3 py-6">
          <h2 className="font-semibold">কীভাবে টাকা আসে</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
            {STEPS.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="text-xs text-muted-foreground">
            উদাহরণ: ৳৫০-এর সেট কিনলে আপনি পাবেন ৳৩৫, প্ল্যাটফর্ম পাবে ৳১৫।
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">বিক্রির তালিকা</h2>
            {summary.pending > 0 && <Badge variant="outline">যাচাই বাকি: {summary.pending}</Badge>}
          </div>

          {orders === null && <p className="text-sm text-muted-foreground">লোড হচ্ছে…</p>}
          {orders?.length === 0 && <p className="text-sm text-muted-foreground">এখনো কোনো অর্ডার নেই। শপের লিংক শেয়ার করুন।</p>}

          {orders && orders.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">তারিখ</th>
                    <th className="py-2 pr-3 font-medium">আইটেম</th>
                    <th className="py-2 pr-3 font-medium">ক্রেতা</th>
                    <th className="py-2 pr-3 font-medium">পেমেন্ট</th>
                    <th className="py-2 pr-3 text-right font-medium">মূল্য</th>
                    <th className="py-2 pr-3 text-right font-medium">আপনার অংশ</th>
                    <th className="py-2 font-medium">অবস্থা</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b last:border-0">
                      <td className="py-2 pr-3 text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleDateString("bn-BD")}</td>
                      <td className="py-2 pr-3">
                        <p className="font-medium">{o.itemTitle}</p>
                        <p className="text-xs text-muted-foreground">{o.kind === "PDF" ? "PDF" : "প্রশ্নসেট"}</p>
                      </td>
                      <td className="py-2 pr-3">{o.buyerName ?? "—"}</td>
                      <td className="py-2 pr-3 text-xs">
                        {PAYMENT_METHOD_LABEL[o.paymentMethod]} · <span className="font-mono">{o.trxId}</span>
                      </td>
                      <td className="py-2 pr-3 text-right">{taka(o.amountMinor)}</td>
                      <td className="py-2 pr-3 text-right font-semibold">{taka(o.teacherMinor)}</td>
                      <td className="py-2 text-xs">
                        <Badge variant={o.status === "REJECTED" ? "destructive" : o.status === "APPROVED" ? "default" : "outline"}>
                          {ORDER_STATUS_LABEL[o.status]}
                        </Badge>
                        {o.status === "APPROVED" && o.holdUntil && (
                          <p className="mt-1 text-muted-foreground">
                            {new Date(o.holdUntil).getTime() > Date.now()
                              ? `${new Date(o.holdUntil).toLocaleDateString("bn-BD")} থেকে উইথড্রয়াল`
                              : "উইথড্রয়ালযোগ্য"}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

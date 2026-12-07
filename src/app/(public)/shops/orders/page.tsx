"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/features/auth";
import {
  commerceApi,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  taka,
  type ShopOrder,
} from "@/features/shops/services/shop.api";

export default function MyShopPurchasesPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<ShopOrder[] | null>(null);

  useEffect(() => {
    if (!user) return;
    commerceApi.myOrders().then(setOrders).catch(() => setOrders([]));
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-16 text-center">
        <p className="text-muted-foreground">আপনার কেনা দেখতে লগইন করুন।</p>
        <Button asChild><Link href="/login?next=/shops/orders">লগইন</Link></Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-extrabold">আমার কেনা ও পেমেন্ট</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          পেমেন্ট অনুমোদন হলে আইটেম খুলে যায়। বাতিল হলে কারণ দেখানো হয়।
        </p>
      </div>

      {orders === null && <p className="text-muted-foreground">লোড হচ্ছে…</p>}
      {orders?.length === 0 && (
        <Card><CardContent className="py-10 text-center text-muted-foreground">এখনো কোনো কেনা নেই। <Link className="text-primary underline" href="/shops">শিক্ষকদের শপ দেখুন</Link></CardContent></Card>
      )}

      <div className="space-y-3">
        {orders?.map((o) => {
          const href = `/shops/${o.shopSlug}/${o.kind === "QUESTION_SET" ? "sets" : "pdfs"}/${o.itemId}`;
          return (
            <Card key={o.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="space-y-1">
                  <p className="font-semibold">{o.itemTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    {o.shopName} · {taka(o.amountMinor)} · {PAYMENT_METHOD_LABEL[o.paymentMethod]} · Transaction ID{" "}
                    <span className="font-mono">{o.trxId}</span>
                  </p>
                  {o.status === "REJECTED" && o.adminNote && (
                    <p className="text-xs text-destructive">কারণ: {o.adminNote}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={o.status === "REJECTED" ? "destructive" : o.status === "APPROVED" ? "default" : "outline"}>
                    {ORDER_STATUS_LABEL[o.status]}
                  </Badge>
                  <Button size="sm" variant="outline" asChild><Link href={href}>খুলুন</Link></Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  commerceApi,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  taka,
  type OrderStatus,
  type ShopOrder,
} from "@/features/shops/services/shop.api";

const FILTERS: Array<{ value: OrderStatus | "ALL"; label: string }> = [
  { value: "PENDING", label: "যাচাই বাকি" },
  { value: "APPROVED", label: "অনুমোদিত" },
  { value: "REJECTED", label: "বাতিল" },
  { value: "ALL", label: "সব" },
];

export default function AdminShopOrdersPage() {
  const [filter, setFilter] = useState<OrderStatus | "ALL">("PENDING");
  const [orders, setOrders] = useState<ShopOrder[] | null>(null);
  const [review, setReview] = useState<{ order: ShopOrder; action: "approve" | "reject" } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    commerceApi.adminOrders(filter === "ALL" ? undefined : filter)
      .then(setOrders)
      .catch((e) => toast.error((e as Error).message));
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const confirm = async () => {
    if (!review) return;
    setBusy(true);
    try {
      if (review.action === "approve") {
        await commerceApi.approve(review.order.id, note.trim() || undefined);
        toast.success(`অনুমোদিত। শিক্ষককে ${taka(review.order.teacherMinor)} যোগ হয়েছে।`);
      } else {
        await commerceApi.reject(review.order.id, note.trim() || undefined);
        toast.success("পেমেন্ট বাতিল করা হয়েছে");
      }
      setReview(null);
      setNote("");
      load();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold">শপ অর্ডার ও পেমেন্ট যাচাই</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          bKash / Nagad / Rocket-এ আসা টাকা ও Transaction ID মিলিয়ে অনুমোদন দিন। অনুমোদনের সাথে সাথে শিক্ষকের ৭০% ওয়ালেটে যাবে, ৩০% প্ল্যাটফর্মের।
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f.value} size="sm" variant={filter === f.value ? "default" : "outline"} onClick={() => setFilter(f.value)}>
            {f.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="py-4">
          {orders === null && <p className="text-sm text-muted-foreground">লোড হচ্ছে…</p>}
          {orders?.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">এই তালিকায় কিছু নেই।</p>}
          {orders && orders.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">তারিখ</th>
                    <th className="py-2 pr-3 font-medium">শপ / আইটেম</th>
                    <th className="py-2 pr-3 font-medium">ক্রেতা</th>
                    <th className="py-2 pr-3 font-medium">পেমেন্ট</th>
                    <th className="py-2 pr-3 text-right font-medium">মূল্য</th>
                    <th className="py-2 pr-3 text-right font-medium">শিক্ষক / প্ল্যাটফর্ম</th>
                    <th className="py-2 pr-3 font-medium">অবস্থা</th>
                    <th className="py-2 font-medium">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b align-top last:border-0">
                      <td className="py-2 pr-3 text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString("bn-BD")}</td>
                      <td className="py-2 pr-3">
                        <p className="font-medium">{o.itemTitle}</p>
                        <p className="text-xs text-muted-foreground">{o.shopName} ({o.shopSlug}) · {o.kind === "PDF" ? "PDF" : "প্রশ্নসেট"}</p>
                      </td>
                      <td className="py-2 pr-3 text-xs">
                        <p>{o.buyerName ?? "—"}</p>
                        <p className="text-muted-foreground">{o.buyerMobile}</p>
                      </td>
                      <td className="py-2 pr-3 text-xs">
                        <p>{PAYMENT_METHOD_LABEL[o.paymentMethod]} · {o.payerMobile}</p>
                        <p className="font-mono text-sm font-semibold">{o.trxId}</p>
                      </td>
                      <td className="py-2 pr-3 text-right font-semibold">{taka(o.amountMinor)}</td>
                      <td className="py-2 pr-3 text-right text-xs">
                        <p>{taka(o.teacherMinor)} (৭০%)</p>
                        <p className="text-muted-foreground">{taka(o.platformMinor)} (৩০%)</p>
                      </td>
                      <td className="py-2 pr-3">
                        <Badge variant={o.status === "REJECTED" ? "destructive" : o.status === "APPROVED" ? "default" : "outline"}>
                          {ORDER_STATUS_LABEL[o.status]}
                        </Badge>
                        {o.adminNote && <p className="mt-1 max-w-[180px] text-xs text-muted-foreground">{o.adminNote}</p>}
                      </td>
                      <td className="py-2">
                        {o.status === "PENDING" && (
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => setReview({ order: o, action: "approve" })}>
                              <CheckCircle className="size-4" /> অনুমোদন
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => setReview({ order: o, action: "reject" })}>
                              <XCircle className="size-4" /> বাতিল
                            </Button>
                          </div>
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

      <Dialog open={review !== null} onOpenChange={(open) => { if (!open) { setReview(null); setNote(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {review?.action === "approve" ? "পেমেন্ট অনুমোদন" : "পেমেন্ট বাতিল"}
            </DialogTitle>
          </DialogHeader>
          {review && (
            <div className="space-y-4 text-sm">
              <div className="rounded-lg border p-3 space-y-1">
                <p><span className="text-muted-foreground">আইটেম:</span> {review.order.itemTitle}</p>
                <p><span className="text-muted-foreground">Transaction ID:</span> <span className="font-mono">{review.order.trxId}</span></p>
                <p><span className="text-muted-foreground">{PAYMENT_METHOD_LABEL[review.order.paymentMethod]} নম্বর:</span> {review.order.payerMobile}</p>
                <p><span className="text-muted-foreground">মূল্য:</span> {taka(review.order.amountMinor)}</p>
                {review.action === "approve" && (
                  <p className="text-emerald-600">
                    শিক্ষক পাবেন {taka(review.order.teacherMinor)} · প্ল্যাটফর্ম {taka(review.order.platformMinor)}
                  </p>
                )}
              </div>
              <Textarea
                placeholder={review.action === "approve" ? "নোট (ঐচ্ছিক)" : "বাতিলের কারণ (ক্রেতা দেখবে)"}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setReview(null)} disabled={busy}>বাতিল</Button>
                <Button
                  variant={review.action === "approve" ? "default" : "destructive"}
                  onClick={() => void confirm()}
                  disabled={busy}
                >
                  {busy ? "অপেক্ষা করুন…" : review.action === "approve" ? "নিশ্চিতভাবে অনুমোদন" : "নিশ্চিতভাবে বাতিল"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

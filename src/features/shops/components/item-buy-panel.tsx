"use client";

import { CheckCircle2, Clock, Download, Lock, XCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import {
  commerceApi,
  taka,
  pdfApi,
  PAYMENT_METHOD_LABEL,
  type ItemKind,
  type ItemView,
  type PaymentMethod,
} from "@/features/shops/services/shop.api";

const METHODS: PaymentMethod[] = ["BKASH", "NAGAD", "ROCKET"];

export function ItemBuyPanel({
  slug,
  kind,
  itemId,
  view,
  onChanged,
}: {
  slug: string;
  kind: ItemKind;
  itemId: string;
  view: ItemView;
  onChanged: () => void;
}) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [method, setMethod] = useState<PaymentMethod>("BKASH");
  const [payerMobile, setPayerMobile] = useState("");
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { access, payment, item } = view;
  const latest = access.latestOrder;

  useEffect(() => {
    if (!payerMobile && user?.mobile) setPayerMobile(user.mobile);
  }, [user, payerMobile]);

  const submit = async () => {
    if (!/^01\d{9}$/.test(payerMobile.replace(/\s+/g, ""))) {
      toast.error("যে নম্বর থেকে টাকা পাঠিয়েছেন তার ১১ সংখ্যার নম্বর দিন");
      return;
    }
    if (!/^[A-Za-z0-9]{6,30}$/.test(trxId.trim())) {
      toast.error("Transaction ID সঠিকভাবে লিখুন");
      return;
    }
    setSubmitting(true);
    try {
      await commerceApi.createOrder({
        slug,
        kind: kind === "sets" ? "QUESTION_SET" : "PDF",
        itemId,
        paymentMethod: method,
        payerMobile: payerMobile.replace(/\s+/g, ""),
        trxId: trxId.trim(),
      });
      toast.success("পেমেন্ট জমা হয়েছে। যাচাইয়ের পর আইটেমটি খুলে যাবে।");
      setTrxId("");
      onChanged();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const download = async () => {
    setDownloading(true);
    try {
      const blob = await pdfApi.downloadBlob(itemId);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setDownloading(false);
    }
  };

  if (access.unlocked) {
    return (
      <Card className="border-emerald-500/30 bg-emerald-500/5">
        <CardContent className="space-y-4 py-6">
          <div className="flex items-center gap-2 text-emerald-600">
            <CheckCircle2 className="size-5" />
            <p className="font-semibold">
              {access.reason === "FREE"
                ? "এটি ফ্রি, সরাসরি খুলুন"
                : access.reason === "ADMIN"
                  ? "আপনি অ্যাডমিন, সরাসরি খুলুন"
                  : access.reason === "OWNER"
                    ? "এটি আপনার নিজের শপের আইটেম"
                    : access.reason === "SUBSCRIPTION"
                      ? "আপনার সাবস্ক্রিপশন বা ফ্রি ট্রায়াল দিয়ে খুলুন"
                      : "আপনি এটি কিনেছেন, এখন খুলতে পারবেন"}
            </p>
          </div>
          {kind === "sets" ? null : (
            <Button onClick={() => void download()} disabled={downloading}>
              <Download className="size-4" />
              {downloading ? "খুলছে…" : "PDF খুলুন / ডাউনলোড"}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (access.reason === "PENDING_REVIEW" && latest) {
    return (
      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardContent className="space-y-3 py-6">
          <div className="flex items-center gap-2 text-amber-600">
            <Clock className="size-5" />
            <p className="font-semibold">আপনার পেমেন্ট যাচাই হচ্ছে</p>
          </div>
          <p className="text-sm text-muted-foreground">
            {PAYMENT_METHOD_LABEL[latest.paymentMethod]} · Transaction ID{" "}
            <span className="font-mono">{latest.trxId}</span> · {taka(latest.amountMinor)}
          </p>
          <p className="text-sm text-muted-foreground">
            সাধারণত কিছুক্ষণের মধ্যেই অনুমোদন হয়। অনুমোদনের পর এই পেইজ রিফ্রেশ করলে আইটেমটি খুলে যাবে।
          </p>
        </CardContent>
      </Card>
    );
  }

  if (access.reason === "NEEDS_LOGIN") {
    return (
      <Card>
        <CardContent className="space-y-4 py-6">
          <Badge variant="outline" className="gap-1">
            <Lock className="size-3" /> সাবস্ক্রিপশন কনটেন্ট
          </Badge>
          <p className="font-semibold">পরীক্ষা ও উত্তর দেখতে লগইন করুন</p>
          <p className="text-sm text-muted-foreground">
            এই সেটটি ফ্রি নয়। সাবস্ক্রিপশন বা নতুন ব্যবহারকারীর ফ্রি ট্রায়াল দিয়ে খুলা যাবে।
          </p>
          <Button asChild>
            <Link href={`/login?next=${encodeURIComponent(pathname)}`}>লগইন করুন</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="space-y-5 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">মূল্য</p>
            <p className="text-3xl font-extrabold">{taka(item.priceMinor)}</p>
          </div>
          <Badge variant="outline" className="gap-1">
            <Lock className="size-3" /> পেইড কনটেন্ট
          </Badge>
        </div>

        {latest?.status === "REJECTED" && (
          <div className="flex gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div>
              <p className="font-medium">আগের পেমেন্ট গ্রহণ করা যায়নি</p>
              {latest.adminNote && <p className="text-muted-foreground">কারণ: {latest.adminNote}</p>}
              <p className="text-muted-foreground">সঠিক Transaction ID দিয়ে আবার চেষ্টা করুন।</p>
            </div>
          </div>
        )}

        {user ? (
          <div className="space-y-4">
            <ol className="space-y-1 text-sm text-muted-foreground">
              <li>১. নিচের মাধ্যমে <strong className="text-foreground">{taka(item.priceMinor)}</strong> পাঠান</li>
              <li>২. বিকাশ / নগদ / রকেট নম্বর: <strong className="font-mono text-foreground">{payment.number}</strong> (Send Money)</li>
              <li>৩. পেমেন্টের Transaction ID ও আপনার নম্বর নিচে লিখে জমা দিন</li>
            </ol>

            <div className="flex flex-wrap gap-2">
              {METHODS.filter((m) => payment.methods.includes(m)).map((m) => (
                <Button
                  key={m}
                  size="sm"
                  variant={method === m ? "default" : "outline"}
                  onClick={() => setMethod(m)}
                  type="button"
                >
                  {PAYMENT_METHOD_LABEL[m]}
                </Button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="যে নম্বর থেকে পাঠিয়েছেন (01XXXXXXXXX)"
                value={payerMobile}
                onChange={(e) => setPayerMobile(e.target.value)}
                inputMode="numeric"
              />
              <Input
                placeholder="Transaction ID"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
              />
            </div>

            <Button onClick={() => void submit()} disabled={submitting || !trxId || !payerMobile}>
              {submitting ? "জমা হচ্ছে…" : `${taka(item.priceMinor)} পেমেন্ট জমা দিন`}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">কিনতে আগে লগইন করুন।</p>
            <Button asChild>
              <Link href={`/login?next=${encodeURIComponent(pathname)}`}>লগইন করে কিনুন</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { ArrowLeft, ListChecks, Clock, Award } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CopyLinkButton } from "@/features/shops/components/copy-link-button";
import { ItemBuyPanel } from "@/features/shops/components/item-buy-panel";
import { SetPlayActions } from "@/features/shops/components/set-play-actions";
import {
  commerceApi,
  itemPublicUrl,
  type ItemView,
} from "@/features/shops/services/shop.api";

export default function ShopSetPage({ params }: { params: Promise<{ slug: string; setId: string }> }) {
  const { slug, setId } = use(params);
  const [view, setView] = useState<ItemView | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    commerceApi.item(slug, "sets", setId).then(setView).catch((e: Error) => setError(e.message));
  }, [slug, setId]);

  useEffect(() => { load(); }, [load]);

  if (error) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">{error}</div>;
  }
  if (!view) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">লোড হচ্ছে…</div>;
  }

  const { shop, item, access } = view;
  const isFree = item.isFree ?? item.priceMinor === 0;
  const subscriptionOnly = !isFree && item.priceMinor === 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <Link href={`/shops/${shop.slug}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {shop.name}-এর শপে ফিরুন
      </Link>

      <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">প্রশ্নসেট</Badge>
            {item.subject && <Badge variant="outline">{item.subject}</Badge>}
            <Badge variant={isFree ? "default" : "secondary"}>
              {isFree ? "ফ্রি" : subscriptionOnly ? "সাবস্ক্রিপশন" : "পেইড"}
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold">{item.title}</h1>
          <p className="text-sm text-muted-foreground">শিক্ষক: {shop.name}</p>
          {item.topics && (
            <p className="whitespace-pre-line text-sm text-muted-foreground">
              টপিক: {item.topics}
            </p>
          )}

          <div className="grid grid-cols-3 gap-3">
            <Card><CardContent className="space-y-1 py-4 text-center"><ListChecks className="mx-auto size-5 text-primary" /><p className="text-lg font-bold">{item.questionCount ?? 0}</p><p className="text-xs text-muted-foreground">প্রশ্ন</p></CardContent></Card>
            <Card><CardContent className="space-y-1 py-4 text-center"><Clock className="mx-auto size-5 text-primary" /><p className="text-lg font-bold">{item.duration ?? 0}</p><p className="text-xs text-muted-foreground">মিনিট</p></CardContent></Card>
            <Card><CardContent className="space-y-1 py-4 text-center"><Award className="mx-auto size-5 text-primary" /><p className="text-lg font-bold">{item.totalMarks ?? 0}</p><p className="text-xs text-muted-foreground">নম্বর</p></CardContent></Card>
          </div>

          <SetPlayActions slug={slug} setId={setId} unlocked={access.unlocked} paid={!isFree && !subscriptionOnly} />

          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton url={itemPublicUrl(shop.slug, "sets", setId)} label="এই সেটের লিংক কপি করুন" />
          </div>
        </div>

        <div>
          <ItemBuyPanel slug={slug} kind="sets" itemId={setId} view={view} onChanged={load} />
        </div>
      </div>
    </div>
  );
}

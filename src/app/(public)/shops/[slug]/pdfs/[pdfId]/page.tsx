"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { ArrowLeft, FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CopyLinkButton } from "@/features/shops/components/copy-link-button";
import { ItemBuyPanel } from "@/features/shops/components/item-buy-panel";
import {
  commerceApi,
  itemPublicUrl,
  type ItemView,
} from "@/features/shops/services/shop.api";

export default function ShopPdfPage({ params }: { params: Promise<{ slug: string; pdfId: string }> }) {
  const { slug, pdfId } = use(params);
  const [view, setView] = useState<ItemView | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    commerceApi.item(slug, "pdfs", pdfId).then(setView).catch((e: Error) => setError(e.message));
  }, [slug, pdfId]);

  useEffect(() => { load(); }, [load]);

  if (error) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">{error}</div>;
  }
  if (!view) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">লোড হচ্ছে…</div>;
  }

  const { shop, item } = view;
  const sizeMb = item.fileSizeKb ? (item.fileSizeKb / 1024).toFixed(1) : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <Link href={`/shops/${shop.slug}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {shop.name}-এর শপে ফিরুন
      </Link>

      <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">PDF</Badge>
            <Badge variant={item.priceMinor === 0 ? "default" : "secondary"}>
              {item.priceMinor === 0 ? "ফ্রি" : "পেইড"}
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold">{item.title}</h1>
          <p className="text-sm text-muted-foreground">শিক্ষক: {shop.name}</p>

          <Card>
            <CardContent className="flex items-center gap-4 py-5">
              <FileText className="size-10 text-primary" />
              <div className="text-sm text-muted-foreground">
                {item.pageCount ? <p>{item.pageCount} পৃষ্ঠা</p> : null}
                {sizeMb ? <p>{sizeMb} MB</p> : null}
                {item.description ? <p className="mt-1 text-foreground">{item.description}</p> : null}
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton url={itemPublicUrl(shop.slug, "pdfs", pdfId)} label="এই PDF-এর লিংক কপি করুন" />
          </div>
        </div>

        <div>
          <ItemBuyPanel slug={slug} kind="pdfs" itemId={pdfId} view={view} onChanged={load} />
        </div>
      </div>
    </div>
  );
}

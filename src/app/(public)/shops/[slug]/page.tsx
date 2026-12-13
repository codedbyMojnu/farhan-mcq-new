"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { FileText, ListChecks } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CopyLinkButton } from "@/features/shops/components/copy-link-button";
import { SetPlayActions } from "@/features/shops/components/set-play-actions";
import { shopApi, shopPublicUrl, taka, itemPublicUrl } from "@/features/shops/services/shop.api";

function PriceTag({ priceMinor, isFree }: { priceMinor: number; isFree?: boolean }) {
  const free = isFree ?? priceMinor === 0;
  if (free) return <Badge>ফ্রি</Badge>;
  if (priceMinor === 0) return <Badge variant="outline">সাবস্ক্রিপশন</Badge>;
  return <Badge variant="secondary">{taka(priceMinor)}</Badge>;
}

export default function ShopDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [shop, setShop] = useState<any>(null);
  const [content, setContent] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    Promise.all([shopApi.bySlug(slug), shopApi.publicContent(slug)])
      .then(([s, c]) => { setShop(s); setContent(c); })
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">এই শপটি পাওয়া যায়নি।</div>;
  }
  if (!shop) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">লোড হচ্ছে…</div>;
  }

  const sets: any[] = content?.sets ?? [];
  const pdfs: any[] = content?.pdfs ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-primary">শিক্ষক শপ · {slug}.farhanmcq.com</p>
          <h1 className="mt-2 text-3xl font-extrabold">{shop.name}</h1>
          {shop.tagline && <p className="mt-2 text-muted-foreground">{shop.tagline}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyLinkButton url={shopPublicUrl(slug)} label="শপের লিংক কপি করুন" />
          <Button size="sm" variant="ghost" asChild><Link href="/shops/orders">আমার কেনা</Link></Button>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-bold"><ListChecks className="size-5 text-primary" /> প্রশ্নসেট</h2>
        {sets.length === 0 && <p className="text-muted-foreground">এই শপে এখনো কোনো প্রশ্নসেট নেই।</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {sets.map((s) => (
            <Card key={s.id} className="transition hover:shadow-md">
              <CardContent className="flex flex-col gap-3 py-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{s.title}</p>
                  <PriceTag priceMinor={s.priceMinor ?? 0} isFree={s.isFree} />
                </div>
                {s.topics && (
                  <p className="line-clamp-1 text-xs text-muted-foreground" title={s.topics}>
                    টপিক: {s.topics}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {s._count?.questions ?? 0} প্রশ্ন · {s.duration} মিনিট · {s.totalMarks} নম্বর
                </p>
                <SetPlayActions slug={slug} setId={s.id} paid={(s.priceMinor ?? 0) > 0} size="sm" />
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" asChild><Link href={`/shops/${slug}/sets/${s.id}`}>বিস্তারিত</Link></Button>
                  <CopyLinkButton url={itemPublicUrl(slug, "sets", s.id)} label="লিংক কপি" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-bold"><FileText className="size-5 text-primary" /> PDF ও নোট</h2>
        {pdfs.length === 0 && <p className="text-muted-foreground">এই শপে এখনো কোনো PDF নেই।</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {pdfs.map((p) => (
            <Card key={p.id} className="transition hover:shadow-md">
              <CardContent className="flex flex-col gap-3 py-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{p.title}</p>
                  <PriceTag priceMinor={p.priceMinor ?? 0} isFree={p.isFree} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {p.pageCount ? `${p.pageCount} পৃষ্ঠা` : "PDF"}
                </p>
                <div className="flex gap-2">
                  <Button size="sm" asChild><Link href={`/shops/${slug}/pdfs/${p.id}`}>{(p.priceMinor ?? 0) === 0 ? "খুলুন" : "বিস্তারিত ও কিনুন"}</Link></Button>
                  <CopyLinkButton url={itemPublicUrl(slug, "pdfs", p.id)} label="লিংক" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { shopApi } from "@/features/shops/services/shop.api";

export default function ShopDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const [slug, setSlug] = useState("");
  const [shop, setShop] = useState<any>(null);
  const [content, setContent] = useState<any>(null);

  useEffect(() => {
    params.then(async (p) => {
      setSlug(p.slug);
      try {
        const [s, c] = await Promise.all([shopApi.bySlug(p.slug), shopApi.publicContent(p.slug)]);
        setShop(s); setContent(c);
      } catch { /* not found */ }
    });
  }, [params]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs uppercase tracking-widest text-[#5fe6f0]">শিক্ষক শপ · {slug}.farhanmcq.com</p>
      <h1 className="mt-2 text-3xl font-extrabold text-white">{shop?.name ?? "লোড হচ্ছে…"}</h1>
      <p className="mt-2 text-[#c9d6ea]">{shop?.tagline}</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {(content?.sets ?? []).map((s: any) => (
          <Card key={s.id} className="border-white/12 bg-white/5">
            <CardContent className="space-y-3 py-5">
              <p className="font-bold text-white">{s.title}</p>
              <p className="text-xs text-[#9fb3c8]">{s.duration} মিনিট · {s.totalMarks} নম্বর · {s._count?.questions ?? 0} প্রশ্ন</p>
              <div className="flex gap-2">
                {s.isFree && <Button size="sm" asChild><Link href={`/mcq/practice/${slug}/free/${s.id}?mode=exam`}>পরীক্ষা দিন</Link></Button>}
                <Button size="sm" variant="outline" asChild><Link href="/subscriptions">প্যাকেজ দেখুন</Link></Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {!content?.sets?.length && <p className="text-[#9fb3c8]">এই শপে এখনো কোনো সেট নেই।</p>}
      </div>
    </div>
  );
}

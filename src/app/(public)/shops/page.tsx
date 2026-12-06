"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { shopApi } from "@/features/shops/services/shop.api";

export default function TeacherShopsPage() {
  const [shops, setShops] = useState<any[]>([]);
  useEffect(() => { shopApi.publicList().then(setShops).catch(() => {}); }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-white">শিক্ষকদের শপ</h1>
      <p className="mt-2 text-[#c9d6ea]">নিজস্ব কনটেন্ট, নিজস্ব পরীক্ষা — সরাসরি শিক্ষকের শপ থেকে পড়ুন।</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shops.map((s) => (
          <Card key={s.id} className="border-white/12 bg-white/5">
            <CardContent className="space-y-3 py-5">
              <p className="text-lg font-bold text-white">{s.name}</p>
              <p className="text-sm text-[#9fb3c8]">{s.tagline || "শিক্ষকের নিজস্ব প্রশ্নব্যাংক"}</p>
              <p className="text-xs text-[#5fe6f0]">{s.slug}.farhanmcq.com</p>
              <Button asChild size="sm"><Link href={`/shops/${s.slug}`}>শপ দেখুন</Link></Button>
            </CardContent>
          </Card>
        ))}
        {!shops.length && <p className="text-[#9fb3c8]">এখনো কোনো শপ নেই।</p>}
      </div>
    </div>
  );
}

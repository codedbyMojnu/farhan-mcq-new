"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { shopApi } from "@/features/shops/services/shop.api";

export default function TeacherOnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await shopApi.create({ name, slug, tagline });
      toast.success("শপ তৈরি হয়েছে");
      router.push("/teacher");
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <div className="px-4 py-10 sm:px-6 lg:px-8">
      <Card className="mx-auto max-w-xl">
        <CardContent className="space-y-4 py-8">
          <div>
            <h1 className="text-2xl font-bold">নিজের শপ খুলুন — ফ্রিতে</h1>
            <p className="mt-1 text-sm text-muted-foreground">নাম ও ইউনিক অ্যাড্রেস দিন। পরে ব্র্যান্ডিং ও কনটেন্ট যোগ করুন।</p>
          </div>
          <Input placeholder="শপের নাম (যেমন: সাকিব একাডেমি)" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="অ্যাড্রেস (যেমন: sakib)" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />
          <p className="text-xs text-muted-foreground">আপনার লিংক: {slug || "shop"}.farhanmcq.com</p>
          <Input placeholder="ট্যাগলাইন (ঐচ্ছিক)" value={tagline} onChange={(e) => setTagline(e.target.value)} />
          <Button className="w-full" disabled={busy || !name || slug.length < 3} onClick={() => void submit()}>
            শপ তৈরি করুন
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

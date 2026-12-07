"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyLinkButton } from "@/features/shops/components/copy-link-button";
import { shopApi, shopPublicUrl, type ShopInfo } from "@/features/shops/services/shop.api";

export default function TeacherShopSettingsPage() {
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [logoUrl, setLogoUrl] = useState("");

  useEffect(() => {
    shopApi.dashboard().then((d) => {
      if (!d?.shop) return;
      setShop(d.shop); setName(d.shop.name); setTagline(d.shop.tagline ?? ""); setLogoUrl(d.shop.logoUrl ?? "");
    }).catch(() => {});
  }, []);

  const save = async () => {
    if (!shop) return;
    try {
      await shopApi.update(shop.id, { name, tagline, logoUrl });
      toast.success("শপ আপডেট হয়েছে");
    } catch (e) { toast.error((e as Error).message); }
  };

  if (!shop) return <div className="p-6 text-sm text-muted-foreground">প্রথমে শপ তৈরি করুন।</div>;

  return (
    <div className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold">শপ সেটিংস</h1>
        <p className="mt-1 text-sm text-muted-foreground">আপনার শপের নাম, ট্যাগলাইন ও লোগো যেকোনো সময় বদলান।</p>
      </div>
      <Card className="max-w-2xl">
        <CardContent className="space-y-4 py-6">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="শপের নাম" />
          <Input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="ট্যাগলাইন" />
          <Input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="লোগো URL (ঐচ্ছিক)" />
          <div className="space-y-2 rounded-lg border bg-muted/40 p-3 text-sm">
            <p className="font-medium">আপনার শপের লিংক</p>
            <p className="break-all font-mono text-xs text-primary">{shopPublicUrl(shop.slug)}</p>
            <p className="text-xs text-muted-foreground">এই লিংক শেয়ার করলে শিক্ষার্থীরা সরাসরি আপনার শপ, সেট ও PDF দেখতে পাবে।</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <CopyLinkButton url={shopPublicUrl(shop.slug)} label="শপের লিংক কপি" />
            </div>
            <p className="pt-1 text-xs text-muted-foreground">সাবডোমেইন: https://{shop.slug}.farhanmcq.com · কাস্টম ডোমেইন BASIC প্ল্যানে উপলব্ধ।</p>
          </div>
          <Button onClick={() => void save()}>সংরক্ষণ করুন</Button>
        </CardContent>
      </Card>
    </div>
  );
}

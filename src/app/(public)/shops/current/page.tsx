"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { shopApi, type ShopInfo } from "@/features/shops/services/shop.api";

export default function CurrentShopPage() {
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    shopApi.current().then(setShop).catch(() => setError(true));
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Card>
        <CardContent className="py-10 text-center">
          <h1 className="text-2xl font-bold">Shop</h1>
          {error ? <p className="mt-2 text-sm text-muted-foreground">Shop load করা যায়নি।</p> : !shop ? (
            <p className="mt-2 text-sm text-muted-foreground">লোড হচ্ছে…</p>
          ) : (
            <>
              <p className="mt-2 text-lg font-semibold">{shop.name}</p>
              <p className="text-sm text-muted-foreground">{shop.tagline}</p>
              <p className="mt-1 text-sm text-primary">{shop.slug}.farhanmcq.com</p>
              <Button className="mt-6" asChild><Link href="/mcq">প্র্যাকটিস শুরু করুন</Link></Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GuestExamPage } from "@/components/guest-practice";
import { useAuth } from "@/features/auth";
import { commerceApi, taka, type ItemView } from "@/features/shops/services/shop.api";

export default function ShopSetPlayPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; setId: string }>;
  searchParams: Promise<{ mode?: string; duration?: string }>;
}) {
  const { slug, setId } = use(params);
  const query = use(searchParams);
  const mode: "exam" | "answers" = query.mode === "answers" ? "answers" : "exam";
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [view, setView] = useState<ItemView | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    commerceApi.item(slug, "sets", setId).then(setView).catch((e: Error) => setError(e.message));
  }, [slug, setId]);

  // Logged-in users with access use the member exam, which saves attempts and marksheets.
  useEffect(() => {
    if (!view || isLoading || !user || !view.access.unlocked) return;
    router.replace(mode === "exam" ? `/exam/${setId}` : `/exam/answers/${setId}`);
  }, [view, user, isLoading, mode, setId, router]);

  if (error) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">{error}</div>;
  }
  if (!view || isLoading) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">লোড হচ্ছে…</div>;
  }

  const itemPage = `/shops/${slug}/sets/${setId}`;

  if (!view.access.unlocked) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <Card>
          <CardContent className="space-y-5 py-8 text-center">
            <Lock className="mx-auto size-10 text-primary" />
            <h1 className="text-2xl font-bold">{view.item.title}</h1>
            <p className="text-muted-foreground">
              {view.access.reason === "NEEDS_LOGIN"
                ? "এটি সাবস্ক্রিপশন/ট্রায়ালের সেট। লগইন করলে পরীক্ষা ও উত্তর দুটোই খুলে যাবে।"
                : `এই সেটটি পেইড। মূল্য ${taka(view.item.priceMinor)}। কেনার পর পরীক্ষা ও উত্তর দুটোই খুলে যাবে।`}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {!user && (
                <Button asChild variant="outline">
                  <Link href={`/login?next=${encodeURIComponent(`${itemPage}`)}`}>লগইন করুন</Link>
                </Button>
              )}
              {view.access.reason !== "NEEDS_LOGIN" && (
                <Button asChild>
                  <Link href={itemPage}>কিনে নিন</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">পরীক্ষা খোলা হচ্ছে…</div>;
  }

  // Guest on a free set: the public guest flow (no login, no saved attempt).
  return (
    <GuestExamPage
      setId={setId}
      mode={mode}
      duration={Number(query.duration) || view.item.duration || 30}
      backHref={itemPage}
      answersHref={`/shops/${slug}/sets/${setId}/play?mode=answers`}
    />
  );
}

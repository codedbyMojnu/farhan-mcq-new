"use client";

import Link from "next/link";
import { FileText, Lock, Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth";

/**
 * The two actions every question set offers: take the exam and view the answers.
 * Logged-in users with access go to the member exam (attempts and marksheet are saved).
 * Everyone else goes through the shop play page, which serves free sets to guests and
 * shows the purchase gate for paid sets.
 */
export function SetPlayActions({
  slug,
  setId,
  unlocked = false,
  paid = false,
  size = "default",
}: {
  slug: string;
  setId: string;
  unlocked?: boolean;
  /** Shows the "buy first" hint on paid sets that are still locked. */
  paid?: boolean;
  size?: "default" | "sm";
}) {
  const { user } = useAuth();
  const base = `/shops/${slug}/sets/${setId}/play`;
  const memberReady = unlocked && !!user;
  const examHref = memberReady ? `/exam/${setId}` : `${base}?mode=exam`;
  const answersHref = memberReady ? `/exam/answers/${setId}` : `${base}?mode=answers`;

  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild size={size}>
        <Link href={examHref}>
          <Play className="size-4" /> পরীক্ষা দিন
        </Link>
      </Button>
      <Button asChild size={size} variant="outline">
        <Link href={answersHref}>
          <FileText className="size-4" /> উত্তর দেখুন
        </Link>
      </Button>
      {paid && !unlocked && (
        <span className="inline-flex items-center gap-1 self-center text-xs text-muted-foreground">
          <Lock className="size-3" /> পেইড সেট, কেনার পর খুলবে
        </span>
      )}
    </div>
  );
}

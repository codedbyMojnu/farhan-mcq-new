"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ContentSkeleton } from "@/components/ui/loading-skeleton";
import { ROUTES } from "@/config/routes";
import type { QuestionSet } from "@/features/question-sets";
import { questionSetService } from "@/features/question-sets";
import {
  QuestionSetAccessBadge,
  QuestionSetMeta,
} from "@/features/question-sets/components/question-set-meta";
import type { SubExamCategory } from "@/features/sub-exam-categories";
import { subExamCategoryService } from "@/features/sub-exam-categories";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  FileText,
  Heart,
  Medal,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";

interface DashboardCard {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  color: string;
  bg: string;
}

export default function SubExamDashboardPage({
  params,
}: {
  params: Promise<{ slug: string; subSlug: string }>;
}) {
  const { slug, subSlug } = use(params);
  const [subCategory, setSubCategory] = useState<SubExamCategory | null>(null);
  const [liveSet, setLiveSet] = useState<QuestionSet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [subs, live] = await Promise.all([
          subExamCategoryService.getByCategorySlug(slug),
          questionSetService.getLiveBySubCategorySlug(subSlug),
        ]);
        setSubCategory(subs.find((s) => s.slug === subSlug) ?? null);
        setLiveSet(live);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug, subSlug]);

  const cards: DashboardCard[] = [
    { label: "রুটিন", icon: Calendar, href: ROUTES.subExamRoutine(slug, subSlug), color: "text-blue-600", bg: "bg-blue-50" },
    { label: "আর্কাইভ", icon: FileText, href: ROUTES.subExamArchive(slug, subSlug), color: "text-purple-600", bg: "bg-purple-50" },
    { label: "ফেভারিট", icon: Heart, href: ROUTES.subExamFavorites(slug, subSlug), color: "text-rose-600", bg: "bg-rose-50" },
    { label: "সিলেবাস", icon: BookOpen, href: ROUTES.subExamSyllabus(slug, subSlug), color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "মেরিট লিস্ট", icon: Medal, href: ROUTES.subExamMeritList(slug, subSlug), color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  if (loading) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <ContentSkeleton />
      </div>
    );
  }

  if (!subCategory) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <p className="py-12 text-center text-muted-foreground">সাব-ক্যাটাগরি পাওয়া যায়নি</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href={ROUTES.examCategory(slug)}><ArrowLeft className="size-5" /></Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">{subCategory.name}</h1>
      </div>

      {liveSet ? (
        <Card className="mt-6 overflow-hidden border-green-200/60 bg-gradient-to-br from-green-50 via-emerald-50/40 to-white shadow-sm">
          <CardContent className="px-0 py-0">
            <div className="h-1 w-full bg-gradient-to-r from-green-400 via-emerald-500 to-green-600" />
            <div className="px-5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <Badge className="bg-green-600/90 text-white">LIVE • লাইভ পরীক্ষা</Badge>
                <span className="text-[10px] font-medium uppercase tracking-widest text-green-600/70">এখন চলছে</span>
              </div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-base font-bold leading-snug text-gray-900">{liveSet.title}</h2>
                <QuestionSetAccessBadge set={liveSet} />
              </div>
              <QuestionSetMeta set={liveSet} compact />
              {liveSet.topics ? (
                <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                  <span className="font-medium">টপিক:</span> {liveSet.topics}
                </p>
              ) : null}
              <div className="mt-4">
                <Button size="sm" className="bg-green-600 text-white hover:bg-green-700" asChild>
                  <Link href={ROUTES.exam(liveSet.id)}>
                    <PlayCircle className="mr-1.5 size-4" /> পরীক্ষা দিন
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <div className="px-6 py-7 text-center">
            <p className="text-sm font-semibold text-slate-600">আজ লাইভ পরীক্ষা নেই</p>
            <p className="mt-1 text-xs text-slate-400">আর্কাইভে ক্লিক করে পূর্ববর্তী প্রশ্নসেট প্রাকটিস করুন।</p>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-3 gap-3">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="card-hover-lift glow-on-hover cursor-pointer">
              <CardContent className="flex flex-col items-center justify-center gap-3 py-6">
                <div className={`flex size-14 items-center justify-center rounded-2xl ${card.bg}`}>
                  <card.icon className={`size-7 ${card.color}`} />
                </div>
                <span className="text-center text-sm font-medium">{card.label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

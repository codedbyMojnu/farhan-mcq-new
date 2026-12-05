"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import {
  activityApi,
  adminUsersApi,
} from "@/features/admin-management/services/admin-management.api";

const LABELS: Record<string, string> = {
  LOGIN: "লগইন", EXAM_STARTED: "পরীক্ষা শুরু", EXAM_SUBMITTED: "পরীক্ষা জমা",
  EXAM_OPENED: "প্রশ্ন দেখা", ANSWERS_VIEWED: "উত্তর দেখা", GUEST_EXAM_OPENED: "ফ্রি পরীক্ষা",
  CATEGORY_VIEWED: "ক্যাটাগরি", SUBCATEGORY_VIEWED: "সাব-ক্যাটাগরি",
  QUESTION_SET_VIEWED: "প্রশ্নসেট", QUESTION_PAGE_VIEWED: "প্রশ্ন পেজ",
  FAVORITE_TOGGLED: "ফেভারিট", PDF_OPENED: "PDF", VIDEO_WATCHED: "ভিডিও",
};
const label = (t: string) => LABELS[t] ?? t.replace(/_/g, " ");
const time = (s: string) => new Date(s).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" });

export default function ActivityPage() {
  const { isSuperAdmin } = useAuth();
  const [feed, setFeed] = useState<any[]>([]);
  const [users, setUsers] = useState<Array<{ id: string; mobile: string; name: string | null; role: string }>>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [journey, setJourney] = useState<any>(null);

  useEffect(() => {
    if (!isSuperAdmin) return;
    const load = () => {
      activityApi.feed(false, 60).then(setFeed).catch(() => {});
      adminUsersApi.list(query).then(setUsers).catch(() => {});
    };
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [isSuperAdmin, query]);

  const openJourney = async (id: string) => {
    setSelected(id);
    try { setJourney(await activityApi.journey(id, 7)); }
    catch (e) { toast.error((e as Error).message); }
  };

  const nodes = useMemo(() => {
    const events = journey?.events ?? [];
    const step = Math.max(1, Math.floor(events.length / 14));
    return events.filter((_: any, i: number) => i % step === 0).slice(-14);
  }, [journey]);

  if (!isSuperAdmin) {
    return <div className="p-6"><Card><CardContent className="py-10 text-center">শুধু সুপার অ্যাডমিন এই পেইজ দেখতে পারেন।</CardContent></Card></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">লাইভ অ্যাক্টিভিটি ইন্টেলিজেন্স</h1>
        <Badge variant="outline" className="animate-pulse">● LIVE · ৫ সেকেন্ডে রিফ্রেশ</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="py-4">
            <h2 className="mb-3 font-semibold">সব কার্যকলাপ</h2>
            <div className="max-h-[520px] space-y-2 overflow-auto">
              {feed.map((e) => (
                <button key={e.id} className="flex w-full items-center gap-3 rounded-lg border p-2 text-left text-sm hover:bg-accent"
                  onClick={() => e.userId && void openJourney(e.userId)}>
                  <Badge variant={e.isImportant ? "default" : "secondary"}>{label(e.eventType)}</Badge>
                  <span className="truncate">{e.user?.name || e.user?.mobile || "guest"} · {e.path}</span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">{time(e.createdAt)}</span>
                </button>
              ))}
              {!feed.length && <p className="text-sm text-muted-foreground">এখনো কোনো কার্যকলাপ নেই।</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-4">
            <h2 className="mb-3 font-semibold">ইউজার জার্নি ম্যাপ</h2>
            <div className="flex gap-2">
              <Input placeholder="মোবাইল খুঁজুন" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="mt-3 max-h-40 space-y-1 overflow-auto">
              {users.map((u) => (
                <button key={u.id} onClick={() => void openJourney(u.id)}
                  className={`flex w-full justify-between rounded px-2 py-1 text-left text-sm hover:bg-accent ${selected === u.id ? "bg-accent" : ""}`}>
                  <span>{u.name || "User"} · {u.mobile}</span><Badge variant="outline">{u.role}</Badge>
                </button>
              ))}
            </div>

            {journey && (
              <div className="mt-4">
                <p className="mb-2 text-sm text-muted-foreground">
                  {nodes.length} টি পদক্ষেপ · {Object.entries(journey.byEvent).map(([k, v]) => `${label(k)}:${v}`).join(" · ")}
                </p>
                <div className="flex flex-wrap items-center gap-1">
                  {nodes.map((n: any, i: number) => (
                    <span key={n.id} className="flex items-center gap-1">
                      <span title={`${label(n.eventType)} · ${time(n.createdAt)}`}
                        className="flex size-7 items-center justify-center rounded-full border text-[10px] font-bold"
                      >{i + 1}</span>
                      {i < nodes.length - 1 && <span className="text-muted-foreground">→</span>}
                    </span>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div>পছন্দের ক্যাটাগরি: {journey.topCategories?.map((c: any) => c[0]).slice(0, 3).join(", ") || "—"}</div>
                  <div>পছন্দের সাব-ক্যাটাগরি: {journey.topSubCategories?.map((c: any) => c[0]).slice(0, 3).join(", ") || "—"}</div>
                  <div className="col-span-2">বেশি খোলা প্রশ্নসেট: {journey.topSets?.map((c: any) => c[0]).slice(0, 4).join(", ") || "—"}</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

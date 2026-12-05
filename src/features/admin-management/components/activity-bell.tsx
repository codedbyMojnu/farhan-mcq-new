"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth";
import { activityApi } from "@/features/admin-management/services/admin-management.api";

const SEEN_KEY = "activity_last_seen";

export function ActivityBell() {
  const { isSuperAdmin } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const lastSeen = useRef<string | null>(null);

  useEffect(() => {
    if (!isSuperAdmin || typeof window === "undefined") return;
    lastSeen.current = localStorage.getItem(SEEN_KEY);
    const poll = async () => {
      try {
        const rows = await activityApi.feed(true, 30);
        setItems(rows);
        const newest = rows[0]?.id;
        if (newest && lastSeen.current && newest !== lastSeen.current) {
          rows.filter((r) => r.id !== lastSeen.current).slice(0, 3).forEach((r) => {
            toast(`${r.eventType.replace(/_/g, " ")} · ${r.user?.name || r.user?.mobile || "guest"}`);
          });
          localStorage.setItem(SEEN_KEY, newest);
          lastSeen.current = newest;
        } else if (newest && !lastSeen.current) {
          localStorage.setItem(SEEN_KEY, newest);
          lastSeen.current = newest;
        }
      } catch { /* silent */ }
    };
    void poll();
    const timer = setInterval(poll, 5000);
    return () => clearInterval(timer);
  }, [isSuperAdmin]);

  if (!isSuperAdmin) return null;
  const unread = lastSeen.current ? items.filter((i) => i.id !== lastSeen.current).length : 0;

  return (
    <div className="relative flex justify-end px-4 pt-3">
      <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} aria-label="Activity notifications">
        <Bell className="size-5" />
        {unread > 0 && <Badge className="absolute -right-1 -top-1 size-5 justify-center rounded-full p-0 text-[10px]">{unread}</Badge>}
      </Button>
      {open && (
        <div className="absolute right-4 top-14 z-50 w-80 rounded-lg border bg-background p-2 shadow-lg">
          <div className="mb-2 flex justify-between px-1 text-xs text-muted-foreground">
            <span>লাইভ অ্যাক্টিভিটি</span>
            <button onClick={() => { setOpen(false); window.location.href = "/admin/activity"; }}>সব দেখুন</button>
          </div>
          <div className="max-h-80 space-y-1 overflow-auto">
            {items.slice(0, 12).map((i) => (
              <div key={i.id} className="rounded p-2 text-xs hover:bg-accent">
                <p className="font-medium">{i.eventType.replace(/_/g, " ")}</p>
                <p className="truncate text-muted-foreground">{i.user?.name || i.user?.mobile || "guest"} · {i.path}</p>
              </div>
            ))}
            {!items.length && <p className="p-2 text-xs text-muted-foreground">কোনো কার্যকলাপ নেই।</p>}
          </div>
        </div>
      )}
    </div>
  );
}

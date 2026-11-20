"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ContentSkeleton } from "@/components/ui/loading-skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { questionSetService } from "../index";
import type { AppSettings } from "../types";

export function FreeTierSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [freeLiveLimit, setFreeLiveLimit] = useState(3);
  const [freeArchiveLimit, setFreeArchiveLimit] = useState(3);
  const [freePaidSetLimit, setFreePaidSetLimit] = useState(5);
  const [newUserWindowDays, setNewUserWindowDays] = useState(30);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await questionSetService.getAppSettings();
        setSettings(data);
        setFreeLiveLimit(data.freeLiveLimit);
        setFreeArchiveLimit(data.freeArchiveLimit);
        setFreePaidSetLimit(data.freePaidSetLimit);
        setNewUserWindowDays(data.newUserWindowDays);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const updated = await questionSetService.updateAppSettings({
        freeLiveLimit,
        freeArchiveLimit,
        freePaidSetLimit,
        newUserWindowDays,
      });
      setSettings(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? err.message : "সংরক্ষণ ব্যর্থ");
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <Card className="mt-6">
        <CardContent className="py-6 text-center text-muted-foreground">
          <ContentSkeleton />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-base">ফ্রি টিয়ার সেটিংস</CardTitle>
        <CardDescription>
          নতুন ব্যবহারকারী মোট কতটি পেইড প্রশ্নসেট (লাইভ + আর্কাইভ) ফ্রিতে দিতে
          পারবেন তা এখান থেকে নির্ধারণ করুন। &quot;ফ্রি&quot; চিহ্নিত সেটগুলো
          সর্বদা বিনামূল্যে।
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="free-paid-sets">নতুন ব্যবহারকারীর ফ্রি পেইড সেট</Label>
              <Input
                id="free-paid-sets"
                type="number"
                min={0}
                value={freePaidSetLimit}
                onChange={(e) =>
                  setFreePaidSetLimit(parseInt(e.target.value) || 0)
                }
              />
              <p className="text-xs text-muted-foreground">
                মোট লাইভ + আর্কাইভ পেইড প্রশ্নসেট (ডিফল্ট ৫)
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-user-days">নতুন ব্যবহারকারী সময়সীমা (দিন)</Label>
              <Input
                id="new-user-days"
                type="number"
                min={0}
                value={newUserWindowDays}
                onChange={(e) =>
                  setNewUserWindowDays(parseInt(e.target.value) || 0)
                }
              />
              <p className="text-xs text-muted-foreground">
                সাইনাপের পর এই সময়ের মধ্যে ট্রায়াল পাওয়া যাবে
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="free-live">ফ্রি লাইভ পরীক্ষা সীমা</Label>
              <Input
                id="free-live"
                type="number"
                min={0}
                value={freeLiveLimit}
                onChange={(e) =>
                  setFreeLiveLimit(parseInt(e.target.value) || 0)
                }
              />
              <p className="text-xs text-muted-foreground">
                সদস্য সর্বোচ্চ এতগুলো নন-ফ্রি লাইভ পরীক্ষায় অংশ নিতে পারবে
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="free-archive">ফ্রি আর্কাইভ পরীক্ষা সীমা</Label>
              <Input
                id="free-archive"
                type="number"
                min={0}
                value={freeArchiveLimit}
                onChange={(e) =>
                  setFreeArchiveLimit(parseInt(e.target.value) || 0)
                }
              />
              <p className="text-xs text-muted-foreground">
                সদস্য সর্বোচ্চ এতগুলো নন-ফ্রি আর্কাইভ পরীক্ষায় অংশ নিতে পারবে
              </p>
            </div>
          </div>
          <Button type="submit" disabled={saving}>
            {saving
              ? "সংরক্ষণ হচ্ছে..."
              : saved
                ? "সংরক্ষিত ✓"
                : "সংরক্ষণ করুন"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

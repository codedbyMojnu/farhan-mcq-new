"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROUTES } from "@/config/routes";
import {
  ArrowUpRight,
  Download,
  FolderOpen,
  HelpCircle,
  Megaphone,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";

const STATS = [
  {
    label: "মোট ব্যবহারকারী",
    value: 45,
    icon: Users,
    description: "সক্রিয় ব্যবহারকারী",
  },
  {
    label: "পরীক্ষার ক্যাটাগরি",
    value: 4,
    icon: FolderOpen,
    description: "সক্রিয় ক্যাটাগরি",
  },
  {
    label: "প্রশ্ন ব্যাংক",
    value: 0,
    icon: HelpCircle,
    description: "মোট প্রশ্ন",
  },
  {
    label: "নোটিফিকেশন",
    value: 3,
    icon: Megaphone,
    description: "প্রকাশিত নোটিফিকেশন",
  },
];

const QUICK_LINKS = [
  {
    label: "অ্যাডমিন সার্চ",
    description: "পুরো ডাটাবেসে প্রশ্ন ও ব্যাখ্যায় আংশিক শব্দ খুঁজুন",
    href: ROUTES.adminSearch || "/admin/search",
    icon: Search,
  },
  {
    label: "টপিক ডাউনলোড",
    description: "টপিক দিয়ে প্রশ্নসেট খুঁজে seed-ready ফাইল ডাউনলোড করুন",
    href: ROUTES.adminTopicDownload || "/admin/topic-download",
    icon: Download,
  },
];

export default function AdminHomePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 page-enter">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          অ্যাডমিন ড্যাশবোর্ড
        </h1>
        <p className="text-sm text-muted-foreground">
          প্ল্যাটফর্মের সারসংক্ষেপ
        </p>
      </div>

      <section className="mt-6" aria-labelledby="quick-access-title">
        <h2
          id="quick-access-title"
          className="mb-3 text-sm font-semibold tracking-wide text-muted-foreground"
        >
          দ্রুত অ্যাক্সেস
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {QUICK_LINKS.filter((link) => Boolean(link.href)).map(({ label, description, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="group card-hover-lift flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="size-5 text-primary" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold group-hover:text-primary">{label}</span>
                <span className="block text-xs text-muted-foreground">{description}</span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {STATS.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold tracking-tight">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

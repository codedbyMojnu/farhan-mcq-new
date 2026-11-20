import { Badge } from "@/components/ui/badge";
import {
  BookOpenText,
  CalendarDays,
  Clock3,
  FileText,
  ListChecks,
  LockKeyhole,
  Target,
} from "lucide-react";

import type { QuestionSet } from "../types";

const bnDate = (value: string) =>
  new Date(value).toLocaleDateString("bn-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/** One consistent free/locked badge for every question-set surface. */
export function QuestionSetAccessBadge({ set }: { set: QuestionSet }) {
  if (set.isFree) {
    return (
      <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
        ফ্রি
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
      <LockKeyhole className="mr-1 size-3" />
      প্রিমিয়াম
    </Badge>
  );
}

/**
 * Semantic metadata block for a question set. Used on live cards, archive lists
 * and the answer/review header so title, date, marks and source render the same way.
 */
export function QuestionSetMeta({
  set,
  compact = false,
}: {
  set: QuestionSet;
  compact?: boolean;
}) {
  const items = [
    {
      key: "date",
      icon: CalendarDays,
      label: "তারিখ",
      value: <time dateTime={set.date}>{bnDate(set.date)}</time>,
    },
    {
      key: "duration",
      icon: Clock3,
      label: "সময়",
      value: `${set.duration} মিনিট`,
    },
    {
      key: "marks",
      icon: Target,
      label: "মোট নম্বর",
      value: String(set.totalMarks),
    },
    {
      key: "questions",
      icon: ListChecks,
      label: "প্রশ্ন",
      value: set.questionCount ? `${set.questionCount}টি` : "—",
    },
    {
      key: "subject",
      icon: BookOpenText,
      label: "বিষয়",
      value: set.subject,
    },
  ];

  if (!compact && set.topics) {
    items.push({ key: "topics", icon: FileText, label: "টপিক", value: set.topics });
  }
  if (!compact && set.sourceMaterial) {
    items.push({
      key: "source",
      icon: FileText,
      label: "উৎস",
      value: set.sourceMaterial,
    });
  }

  return (
    <dl
      className={
        compact
          ? "mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground"
          : "mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3"
      }
    >
      {items.map(({ key, icon: Icon, label, value }) => (
        <div key={key} className="flex items-start gap-2">
          <Icon className="mt-0.5 size-3.5 shrink-0 text-primary/70" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground/80">
              {label}
            </dt>
            <dd className="truncate font-medium text-foreground">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

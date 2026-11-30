import type { PreviousYearExam } from "../types";

function formatDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}

/** Tags showing which previous govt exams had a similar question. */
export function PreviousYearExamTags({
  exams,
  max = 4,
}: {
  exams?: PreviousYearExam[] | null;
  max?: number;
}) {
  const list = (exams ?? []).filter((item) => item.examName);
  if (list.length === 0) return null;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
      <span className="font-medium text-muted-foreground">পূর্ববর্তী পরীক্ষা:</span>
      {list.slice(0, max).map((item, index) => (
        <span
          key={`${item.examName}-${item.examDate}-${index}`}
          className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
          title={item.examDate ? `তারিখ: ${formatDate(item.examDate)}` : undefined}
        >
          {item.examName}
          {item.examDate && (
            <span className="ml-1 font-normal opacity-75">{formatDate(item.examDate)}</span>
          )}
        </span>
      ))}
      {list.length > max && (
        <span className="font-medium text-muted-foreground">+{list.length - max}টি</span>
      )}
    </div>
  );
}

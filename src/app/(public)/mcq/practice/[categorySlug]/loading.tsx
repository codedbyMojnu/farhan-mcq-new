import { ContentSkeleton } from "@/components/ui/loading-skeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <ContentSkeleton />
    </div>
  );
}

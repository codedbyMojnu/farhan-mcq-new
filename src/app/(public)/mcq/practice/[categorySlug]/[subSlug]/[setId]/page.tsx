import { GuestExamPage } from "@/components/guest-practice";

export default async function Page({ params, searchParams }: {
  params: Promise<{ categorySlug: string; subSlug: string; setId: string }>;
  searchParams: Promise<{ mode?: string; duration?: string }>;
}) {
  const { categorySlug, subSlug, setId } = await params;
  const { mode, duration } = await searchParams;
  return (
    <GuestExamPage
      categorySlug={categorySlug}
      subSlug={subSlug}
      setId={setId}
      mode={mode === "answers" ? "answers" : "exam"}
      duration={Number(duration) > 0 ? Number(duration) : 30}
    />
  );
}

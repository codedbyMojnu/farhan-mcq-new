import { GuestSetListPage } from "@/components/guest-practice";

export default async function Page({ params }: {
  params: Promise<{ categorySlug: string; subSlug: string }>;
}) {
  const { categorySlug, subSlug } = await params;
  return <GuestSetListPage categorySlug={categorySlug} subSlug={subSlug} />;
}

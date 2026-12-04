import { GuestSubCategoryPage } from "@/components/guest-practice";

export default async function Page({ params }: { params: Promise<{ categorySlug: string }> }) {
  const { categorySlug } = await params;
  return <GuestSubCategoryPage categorySlug={categorySlug} />;
}

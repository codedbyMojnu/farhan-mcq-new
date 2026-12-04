import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

// On-demand cache bust used after publishing a new exam category/set or after
// deactivating content, so sitemaps and public shells never stay stale for 6h.
const SECRET = "farhan-mcq-revalidate-2026";

export async function POST(request: NextRequest) {
  if (request.headers.get("authorization") !== `Bearer ${SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidatePath("/sitemap.xml");
  revalidatePath("/mcq", "layout");
  revalidatePath("/");

  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}

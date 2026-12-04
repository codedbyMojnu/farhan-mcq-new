import { LandingHeader } from "@/components/landing-header";
import { PublicFooter } from "@/components/public-footer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { AuthProvider } from "@/features/auth";
import { Toaster } from "sonner";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <Toaster richColors position="top-center" closeButton />
      <div className="cine-public dark">
        <ScrollToTop />
        <LandingHeader />
        <main className="min-h-[60vh]">{children}</main>
        <PublicFooter />
      </div>
    </AuthProvider>
  );
}

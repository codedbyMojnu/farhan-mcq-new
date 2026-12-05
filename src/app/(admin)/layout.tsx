"use client";

import { AppLayout } from "@/components/layout/app-layout";
import { PageLoadingSkeleton } from "@/components/ui/loading-skeleton";
import { AuthProvider, useAuth } from "@/features/auth";
import { ActivityBell } from "@/features/admin-management/components/activity-bell";
import { Toaster } from "sonner";

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoadingSkeleton />;
  }

  return (
    <AppLayout
      user={{
        name: user?.name || "অ্যাডমিন",
        email: user?.mobile || "",
        avatar: user?.photo || undefined,
      }}
      isAdmin={true}
    >
      <ActivityBell />
      {children}
    </AppLayout>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <Toaster richColors position="top-center" closeButton />
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AuthProvider>
  );
}

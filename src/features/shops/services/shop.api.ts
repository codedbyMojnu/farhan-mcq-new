import { apiClient } from "@/lib/api-client";

export type ShopInfo = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  logoUrl: string | null;
  theme: Record<string, unknown>;
  plan: "FREE" | "BASIC" | "PRO";
};

export type TeacherDashboard = {
  shop: ShopInfo;
  counts: { categories: number; subCategories: number; sets: number; questions: number; pdfs: number; videos: number };
  income: { grossMinor: number; teacherMinor: number; entries: number };
  recentIncome: Array<{ id: string; grossMinor: number; teacherMinor: number; createdAt: string }>;
};

export const shopApi = {
  async current() {
    return (await apiClient.get<{ data: ShopInfo }>("/v1/shops/current")).data;
  },
  async dashboard() {
    return (await apiClient.get<{ data: TeacherDashboard | null }>("/v1/shops/me/dashboard")).data;
  },
  async earnings() {
    return (await apiClient.get<{ data: any[] }>("/v1/shops/me/earnings")).data;
  },
  async create(input: { name: string; slug: string; tagline?: string }) {
    return (await apiClient.post<{ data: ShopInfo }>("/v1/shops", input)).data;
  },
  async update(id: string, input: Partial<{ name: string; tagline: string; logoUrl: string; theme: Record<string, unknown> }>) {
    return (await apiClient.patch<{ data: ShopInfo }>(`/v1/shops/${id}`, input)).data;
  },
};

export const taka = (minor: number) => `৳${(minor / 100).toLocaleString("bn-BD")}`;

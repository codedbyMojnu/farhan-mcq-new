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
  async publicList() {
    return (await apiClient.get<{ data: any[] }>("/v1/shops/public/list")).data;
  },
  async bySlug(slug: string) {
    return (await apiClient.get<{ data: ShopInfo }>(`/v1/shops/by-slug/${slug}`)).data;
  },
  async publicContent(slug: string) {
    return (await apiClient.get<{ data: any }>(`/v1/shops/public/${slug}/content`)).data;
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

export const teacherApi = {
  async content() {
    return (await apiClient.get<{ data: any }>("/v1/teacher/content")).data;
  },
  async createCategory(input: { name: string; slug: string; icon?: string }) {
    return apiClient.post("/v1/teacher/categories", input);
  },
  async createSub(input: { examCategoryId: string; name: string; slug: string }) {
    return apiClient.post("/v1/teacher/subcategories", input);
  },
  async createSet(input: { subExamCategoryId: string; title: string; duration: number; totalMarks: number; subject: string; isFree: boolean }) {
    return apiClient.post("/v1/teacher/sets", input);
  },
  async createQuestion(input: any) {
    return apiClient.post("/v1/teacher/questions", input);
  },
  async packages() {
    return (await apiClient.get<{ data: any[] }>("/v1/teacher/packages")).data;
  },
  async createPackage(input: { name: string; price: number; durationDays: number; discount?: number }) {
    return apiClient.post("/v1/teacher/packages", input);
  },
};

export const taka = (minor: number) => `৳${(minor / 100).toLocaleString("bn-BD")}`;

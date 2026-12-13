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

export type ItemKind = "sets" | "pdfs";
export type OrderKind = "QUESTION_SET" | "PDF";
export type OrderStatus = "PENDING" | "APPROVED" | "REJECTED";
export type PaymentMethod = "BKASH" | "NAGAD" | "ROCKET";

export type ShopOrder = {
  id: string;
  shopName: string;
  shopSlug: string;
  kind: OrderKind;
  itemId: string;
  itemTitle: string;
  amountMinor: number;
  teacherMinor: number;
  platformMinor: number;
  paymentMethod: PaymentMethod;
  payerMobile: string;
  trxId: string;
  status: OrderStatus;
  adminNote: string | null;
  buyerName: string | null;
  buyerMobile: string | null;
  createdAt: string;
  reviewedAt: string | null;
  holdUntil: string | null;
};

export type ItemAccess = {
  unlocked: boolean;
  reason:
    | "FREE"
    | "OWNER"
    | "ADMIN"
    | "PURCHASED"
    | "SUBSCRIPTION"
    | "NEEDS_LOGIN"
    | "PENDING_REVIEW"
    | "PAYMENT_REQUIRED";
  latestOrder: ShopOrder | null;
};

export type ItemView = {
  shop: { name: string; slug: string; tagline: string | null };
  item: {
    id: string;
    kind: OrderKind;
    title: string;
    priceMinor: number;
    isFree?: boolean;
    subject?: string | null;
    topics?: string | null;
    duration?: number;
    totalMarks?: number;
    questionCount?: number;
    description?: string | null;
    pageCount?: number | null;
    fileSizeKb?: number | null;
    docType?: string;
  };
  access: ItemAccess;
  payment: { number: string; methods: PaymentMethod[]; teacherSharePercent: number; holdDays: number };
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  BKASH: "বিকাশ",
  NAGAD: "নগদ",
  ROCKET: "রকেট",
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "যাচাই চলছে",
  APPROVED: "অনুমোদিত",
  REJECTED: "বাতিল",
};

export const taka = (minor: number) => `৳${(minor / 100).toLocaleString("bn-BD")}`;

export const shopPublicUrl = (slug: string) =>
  typeof window === "undefined" ? `/shops/${slug}` : `${window.location.origin}/shops/${slug}`;

export const itemPublicUrl = (slug: string, kind: ItemKind, id: string) =>
  typeof window === "undefined" ? `/shops/${slug}/${kind}/${id}` : `${window.location.origin}/shops/${slug}/${kind}/${id}`;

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
  async createSet(input: { subExamCategoryId: string; title: string; duration: number; totalMarks: number; subject: string; priceTaka: number }) {
    return apiClient.post<{ data: any }>("/v1/teacher/sets", input);
  },
  async setPrice(setId: string, priceTaka: number) {
    return apiClient.patch(`/v1/teacher/sets/${setId}/price`, { priceTaka });
  },
  async createQuestion(input: any) {
    return apiClient.post("/v1/teacher/questions", input);
  },
  async questions(setId: string) {
    return (await apiClient.get<{ data: any[] }>(`/v1/teacher/questions?setId=${setId}`)).data;
  },
  async createPdf(form: FormData) {
    return apiClient.uploadForm<{ data: any }>("/v1/teacher/pdfs", "POST", form);
  },
  async pdfPrice(pdfId: string, priceTaka: number) {
    return apiClient.patch(`/v1/teacher/pdfs/${pdfId}/price`, { priceTaka });
  },
  async packages() {
    return (await apiClient.get<{ data: any[] }>("/v1/teacher/packages")).data;
  },
  async createPackage(input: { name: string; price: number; durationDays: number; discount?: number }) {
    return apiClient.post("/v1/teacher/packages", input);
  },

  // Full shop management — same powers a super admin has over the platform shop.
  async updateCategory(id: string, input: { name: string; slug?: string; isActive?: boolean }) {
    return apiClient.patch(`/v1/teacher/categories/${id}`, input);
  },
  async deleteCategory(id: string) {
    return apiClient.delete(`/v1/teacher/categories/${id}`);
  },
  async updateSub(id: string, input: { name: string; slug?: string; examCategoryId?: string; isActive?: boolean }) {
    return apiClient.patch(`/v1/teacher/subcategories/${id}`, input);
  },
  async deleteSub(id: string) {
    return apiClient.delete(`/v1/teacher/subcategories/${id}`);
  },
  async updateSet(id: string, input: { title: string; subject?: string; duration?: number; totalMarks?: number; subExamCategoryId?: string; isActive?: boolean }) {
    return apiClient.patch(`/v1/teacher/sets/${id}`, input);
  },
  async deleteSet(id: string) {
    return apiClient.delete(`/v1/teacher/sets/${id}`);
  },
  async updateQuestion(id: string, input: any) {
    return apiClient.patch(`/v1/teacher/questions/${id}`, input);
  },
  async deleteQuestion(id: string) {
    return apiClient.delete(`/v1/teacher/questions/${id}`);
  },
  async updatePdf(id: string, input: { title: string; description?: string; docType?: string; isActive?: boolean }) {
    return apiClient.patch(`/v1/teacher/pdfs/${id}`, input);
  },
  async deletePdf(id: string) {
    return apiClient.delete(`/v1/teacher/pdfs/${id}`);
  },
  async updatePackage(id: string, input: { name: string; price?: number; durationDays?: number; discount?: number; isActive?: boolean }) {
    return apiClient.patch(`/v1/teacher/packages/${id}`, input);
  },
  async deletePackage(id: string) {
    return apiClient.delete(`/v1/teacher/packages/${id}`);
  },
};

export const commerceApi = {
  async item(slug: string, kind: ItemKind, id: string) {
    return (await apiClient.get<{ data: ItemView }>(`/v1/commerce/shops/${slug}/${kind}/${id}`)).data;
  },
  async createOrder(input: { slug: string; kind: OrderKind; itemId: string; paymentMethod: PaymentMethod; payerMobile: string; trxId: string }) {
    return (await apiClient.post<{ data: ShopOrder }>("/v1/commerce/orders", input)).data;
  },
  async myOrders() {
    return (await apiClient.get<{ data: ShopOrder[] }>("/v1/commerce/orders/mine")).data;
  },
  async teacherOrders() {
    return (await apiClient.get<{ data: ShopOrder[] }>("/v1/commerce/teacher/orders")).data;
  },
  async adminOrders(status?: OrderStatus) {
    const query = status ? `?status=${status}` : "";
    return (await apiClient.get<{ data: ShopOrder[] }>(`/v1/commerce/admin/orders${query}`)).data;
  },
  async approve(orderId: string, note?: string) {
    return (await apiClient.post<{ data: ShopOrder }>(`/v1/commerce/admin/orders/${orderId}/approve`, { note })).data;
  },
  async reject(orderId: string, note?: string) {
    return (await apiClient.post<{ data: ShopOrder }>(`/v1/commerce/admin/orders/${orderId}/reject`, { note })).data;
  },
};

export const pdfApi = {
  /** Authenticated download: the server decides whether this user may read the PDF. */
  async downloadBlob(pdfId: string) {
    return apiClient.getBlob(`/v1/pdfs/${pdfId}/download`);
  },
};

import type { SubExamCategory } from "../types";
import type { SubExamCategoryService } from "./sub-exam-category.service";

// Mirrors active production sub-categories only — no deactivated content.
const mockSubCategories: Record<string, SubExamCategory[]> = {
  "farhan-mcq-book": [
    {
      id: "subcat_book_01",
      examCategoryId: "examcat_farhan_mcq_book",
      name: "সাহিত্য · আধুনিক যুগ",
      slug: "farhan-book-01",
      description: null,
      sortOrder: 1,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "subcat_book_02",
      examCategoryId: "examcat_farhan_mcq_book",
      name: "ব্যাকরণ · শব্দার্থ ও প্রয়োগ",
      slug: "farhan-book-02",
      description: null,
      sortOrder: 2,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  ],
  "daily-live-exam": [
    {
      id: "subcat_daily_live_11to20",
      examCategoryId: "examcat_daily_live_exam",
      name: "১১তম থেকে ২০তম গ্রেডের প্রস্তুতি",
      slug: "11tom20-gred-prostuti",
      description: "প্রতিদিন চারটি টপিকে ৪০ প্রশ্নের পেইড লাইভ পরীক্ষা",
      sortOrder: 1,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  ],
};

export const mockSubExamCategoryService: SubExamCategoryService = {
  async getAll() {
    return Object.values(mockSubCategories).flat();
  },
  async getByCategorySlug(slug: string) {
    return mockSubCategories[slug] || [];
  },
  async getUserSummary() {
    return { totalQuestionsFaced: 0, totalCorrect: 0 };
  },
  async getMeritList() {
    return [];
  },
  async create(input) {
    return {
      id: "new",
      examCategoryId: input.examCategoryId,
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      sortOrder: input.sortOrder ?? 0,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
  },
  async update(id, input) {
    return {
      id,
      examCategoryId: "examcat_farhan_mcq_book",
      name: input.name ?? "",
      slug: input.slug ?? "",
      description: input.description ?? null,
      sortOrder: input.sortOrder ?? 0,
      isActive: input.isActive ?? true,
      createdAt: new Date().toISOString(),
    };
  },
  async delete() {
    // no-op
  },
  async bulkUpsert(items) {
    return items.map((item, i) => ({
      id: item.id ?? `mock-sub-${i}`,
      examCategoryId: item.examCategoryId,
      name: item.name,
      slug: item.slug,
      description: item.description ?? null,
      sortOrder: item.sortOrder ?? 0,
      isActive: item.isActive ?? true,
      createdAt: new Date().toISOString(),
    }));
  },
  async bulkDelete() {
    // no-op
  },
};

import type { ExamCategory } from "../types";
import type { ExamCategoryService } from "./exam-category.service";

// Mirrors the only two active production categories.
const mockCategories: ExamCategory[] = [
  {
    id: "examcat_farhan_mcq_book",
    name: "Farhan MCQ book",
    slug: "farhan-mcq-book",
    icon: "📘",
    sortOrder: 1,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "examcat_daily_live_exam",
    name: "Daily Live Exam",
    slug: "daily-live-exam",
    icon: "⚡",
    sortOrder: 2,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

export const mockExamCategoryService: ExamCategoryService = {
  async getAll(_activeOnly?: boolean) {
    return mockCategories;
  },
  async getBySlug(slug: string) {
    const cat = mockCategories.find((c) => c.slug === slug);
    if (!cat) throw new Error("Category not found");
    return cat;
  },
  async create(input) {
    return {
      id: String(mockCategories.length + 1),
      name: input.name,
      slug: input.slug,
      icon: input.icon ?? null,
      sortOrder: input.sortOrder ?? 0,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
  },
  async update(id, input) {
    const cat = mockCategories.find((c) => c.id === id);
    if (!cat) throw new Error("Category not found");
    return { ...cat, ...input };
  },
  async delete() {
    // no-op
  },
  async bulkUpsert(items) {
    return items.map((item, i) => ({
      id: item.id ?? String(Date.now() + i),
      name: item.name,
      slug: item.slug,
      icon: item.icon ?? null,
      sortOrder: item.sortOrder ?? 0,
      isActive: item.isActive ?? true,
      createdAt: new Date().toISOString(),
    }));
  },
  async bulkDelete() {
    // no-op
  },
};

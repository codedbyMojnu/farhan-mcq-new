import { apiClient } from "@/lib/api-client";

import type { QuestionSearchParams, QuestionSearchResult } from "../types";

export async function searchQuestions(
  params: QuestionSearchParams,
): Promise<QuestionSearchResult> {
  const search = new URLSearchParams({ query: params.query });
  if (params.scope && params.scope !== "all") search.set("scope", params.scope);
  if (params.mode && params.mode !== "partial") search.set("mode", params.mode);
  if (params.anyWord) search.set("anyWord", "true");
  if (params.limit) search.set("limit", String(params.limit));
  if (params.cursor) search.set("cursor", params.cursor);
  if (params.categoryId) search.set("categoryId", params.categoryId);
  if (params.subCategoryId) search.set("subCategoryId", params.subCategoryId);
  if (params.questionSetId) search.set("questionSetId", params.questionSetId);

  const res = await apiClient.get<{ data: QuestionSearchResult }>(
    `/v1/admin/search/questions?${search.toString()}`,
  );
  return res.data;
}

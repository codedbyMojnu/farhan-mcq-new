import { apiClient } from "@/lib/api-client";

import type { SeedJobStatus, TopicSearchResult } from "../types";

const API = "/v1/admin/topic-download";

export async function searchTopicSets(
  query: string,
  limit = 30,
  cursor?: string,
): Promise<TopicSearchResult> {
  const p = new URLSearchParams({ query, limit: String(limit) });
  if (cursor) p.set("cursor", cursor);
  const res = await apiClient.get<{ data: TopicSearchResult }>(`${API}/search?${p}`);
  return res.data;
}

function authHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Direct fetch so we can read Content-Disposition for the Bengali file name. */
async function downloadFile(url: string, fallback: string): Promise<void> {
  const res = await fetch(`/api${url}`, { headers: authHeaders() });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  const header = res.headers.get("content-disposition") || "";
  const match = header.match(/filename\*=UTF-8''([^;]+)/i);
  const fileName = match ? decodeURIComponent(match[1]) : fallback;
  const blob = await res.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function downloadSetSeed(setId: string, fallback: string): Promise<void> {
  return downloadFile(`${API}/set/${encodeURIComponent(setId)}`, fallback);
}

export async function createSeedJob(setIds: string[]): Promise<string> {
  const res = await fetch(`/api${API}/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ setIds }),
  });
  if (!res.ok) throw new Error(`Job start failed (${res.status})`);
  const body = await res.json();
  return body.data.jobId as string;
}

export async function createSeedJobByQuery(query: string, cap = 100): Promise<{ jobId: string; setCount: number }> {
  const res = await fetch(`/api${API}/jobs/by-query`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ query, cap }),
  });
  if (!res.ok) throw new Error(`Job start failed (${res.status})`);
  const body = await res.json();
  return { jobId: body.data.jobId, setCount: body.data.setCount };
}

export async function createSeedJobByQuestions(
  questionIds: string[],
): Promise<{ jobId: string; questionCount: number }> {
  const res = await fetch(`/api${API}/jobs/by-questions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ questionIds }),
  });
  if (!res.ok) throw new Error(`Job start failed (${res.status})`);
  const body = await res.json();
  return { jobId: body.data.jobId, questionCount: body.data.questionCount };
}

export interface SearchDocxStyleInput {
  columnCount: 1 | 2;
  templateStyle: "COLORFUL" | "PLAIN";
  showAnswer: boolean;
  showExplanation: boolean;
  showAnalysis: boolean;
  fontSizePt: number | null;
  brandName: string;
}

export const DEFAULT_SEARCH_DOCX_STYLE: SearchDocxStyleInput = {
  columnCount: 1,
  templateStyle: "COLORFUL",
  showAnswer: true,
  showExplanation: false,
  showAnalysis: true,
  fontSizePt: null,
  brandName: "Farhan MCQ",
};

export async function createDocxJobByQuestions(
  questionIds: string[],
  styleConfig?: Partial<SearchDocxStyleInput>,
): Promise<{ jobId: string; questionCount: number }> {
  const res = await fetch(`/api${API}/jobs/docx-by-questions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ questionIds, styleConfig }),
  });
  if (!res.ok) throw new Error(`Word job start failed (${res.status})`);
  const body = await res.json();
  return { jobId: body.data.jobId, questionCount: body.data.questionCount };
}

export interface ScopeJobParams {
  scope: 'all' | 'category' | 'subcategory';
  categoryId?: string;
  subCategoryId?: string;
  cap?: number;
}

export async function createSeedJobByScope(
  params: ScopeJobParams,
): Promise<{ jobId: string; setCount: number }> {
  const res = await fetch(`/api${API}/jobs/by-scope`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(`Job start failed (${res.status})`);
  const body = await res.json();
  return { jobId: body.data.jobId, setCount: body.data.setCount };
}

export async function getSeedJob(id: string): Promise<SeedJobStatus> {
  const res = await apiClient.get<{ data: SeedJobStatus }>(`${API}/jobs/${id}`);
  return res.data;
}

export function downloadSeedJob(id: string): Promise<void> {
  return downloadFile(`${API}/jobs/${id}/file`, "seed-files.zip");
}

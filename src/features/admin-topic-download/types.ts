export interface TopicSetHit {
  setId: string;
  title: string;
  topics: string | null;
  date: string;
  examName: string;
  questionCount: number;
  isLive: boolean;
  isFree: boolean;
  subExamCategory: { id: string; name: string };
  examCategory: { id: string; name: string };
}

export interface TopicSearchResult {
  query: string;
  total: number;
  totalCapped: boolean;
  items: TopicSetHit[];
  nextCursor: string | null;
}

export interface SeedJobStatus {
  id: string;
  status: 'PENDING' | 'PROCESSING' | 'DONE' | 'FAILED';
  total: number;
  processed: number;
  fileName: string | null;
  error: string | null;
  createdAt: string;
}

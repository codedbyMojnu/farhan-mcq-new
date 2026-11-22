export type QuestionSearchScope = "all" | "question" | "explanation" | "topics";

export type QuestionSearchMode = "partial" | "exact";

export interface QuestionSearchHit {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation: string | null;
  subject: string | null;
  topic: string | null;
  subTopic: string | null;
  sortOrder: number;
  matchedIn: Array<"question" | "explanation" | "topics">;
  questionSet: {
    id: string;
    title: string;
    topics: string | null;
    date: string;
    isLive: boolean;
    isFree: boolean;
    subExamCategory: {
      id: string;
      name: string;
      examCategory: {
        id: string;
        name: string;
        slug: string;
      };
    };
  };
}

export interface QuestionSearchResult {
  query: string;
  total: number;
  totalCapped: boolean;
  items: QuestionSearchHit[];
  nextCursor: string | null;
}

export interface QuestionSearchParams {
  query: string;
  scope?: QuestionSearchScope;
  mode?: QuestionSearchMode;
  anyWord?: boolean;
  limit?: number;
  cursor?: string;
  categoryId?: string;
  subCategoryId?: string;
  questionSetId?: string;
}

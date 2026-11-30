export interface PreviousYearExam {
  examName: string;
  examDate: string;
}

export interface QuestionSet {
  id: string;
  subExamCategoryId: string;
  title: string;
  date: string;
  totalMarks: number;
  duration: number;
  subject: string;
  topics: string | null;
  sourceMaterial: string | null;
  markPerQuestion: number;
  negativeMark: number;
  isFree: boolean;
  isLive: boolean;
  isActive: boolean;
  createdAt: string;
  /** Additional metadata returned by the API for member-facing details. */
  questionCount?: number;
  canAccess?: boolean;
  isLocked?: boolean;
  lockReason?: "NEEDS_SUBSCRIPTION" | "FREE_LIMIT_REACHED";
}

/** New-user trial: a fixed number of paid question sets is free. */
export interface FreeTierStatus {
  isNewUser: boolean;
  limit: number;
  used: number;
  remaining: number;
  hasActivePackage: boolean;
  eligibleForFreeTrial: boolean;
}

export interface CreateQuestionSetInput {
  subExamCategoryId: string;
  title: string;
  date: string;
  totalMarks: number;
  duration: number;
  subject: string;
  topics?: string;
  sourceMaterial?: string;
  markPerQuestion?: number;
  negativeMark?: number;
  isFree?: boolean;
  isLive?: boolean;
}

export interface UpdateQuestionSetInput {
  title?: string;
  date?: string;
  totalMarks?: number;
  duration?: number;
  subject?: string;
  topics?: string;
  sourceMaterial?: string;
  markPerQuestion?: number;
  negativeMark?: number;
  isFree?: boolean;
  isLive?: boolean;
  isActive?: boolean;
}

export interface BulkUpsertQuestionSetItem {
  id?: string;
  subExamCategoryId: string;
  title: string;
  date: string;
  totalMarks: number;
  duration: number;
  subject: string;
  topics?: string;
  sourceMaterial?: string;
  markPerQuestion?: number;
  negativeMark?: number;
  isFree?: boolean;
  isLive?: boolean;
  isActive?: boolean;
}

export interface SubjectWiseMark {
  subject: string;
  correct: number;
  wrong: number;
  unanswered: number;
  finalMark: number;
}

export interface Marksheet {
  attemptId: string;
  questionSetId: string;
  questionSetTitle: string;
  startedAt: string;
  submittedAt: string | null;
  totalCorrect: number;
  totalWrong: number;
  totalUnanswered: number;
  totalMarks: number;
  obtainedMarks: number;
  markPerQuestion: number;
  negativeMark: number;
  subjectWise: SubjectWiseMark[];
}

export interface UserAttempt {
  id: string;
  isCompleted: boolean;
}

// --- Question types ---

export interface Question {
  id: string;
  questionSetId: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation: string | null;
  examName: string | null;
  subject: string | null;
  topic: string | null;
  subTopic: string | null;
  slug: string | null;
  frequencyTag: string | null;
  previousYearExams: PreviousYearExam[];
  sortOrder: number;
}

/** Question returned during exam (hides correctAnswer & explanation) */
export interface ExamQuestion {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  optionOrder: string;
  subject: string | null;
  previousYearExams: PreviousYearExam[];
  sortOrder: number;
}

export interface CreateQuestionInput {
  questionSetId: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation?: string;
  examName?: string;
  subject?: string;
  topic?: string;
  subTopic?: string;
  slug?: string;
  frequencyTag?: string;
  sortOrder?: number;
}

export interface UpdateQuestionInput {
  questionText?: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctAnswer?: string;
  explanation?: string;
  examName?: string;
  subject?: string;
  topic?: string;
  subTopic?: string;
  slug?: string;
  frequencyTag?: string;
  sortOrder?: number;
}

export interface BulkUpsertQuestionItem {
  /** Omit for new questions; include for updates. */
  id?: string;
  questionSetId: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  explanation?: string;
  examName?: string;
  subject?: string;
  topic?: string;
  subTopic?: string;
  slug?: string;
  frequencyTag?: string;
  sortOrder?: number;
}

// --- Exam attempt types ---

export interface ExamAttempt {
  id: string;
  userId: string;
  questionSetId: string;
  startedAt: string;
  submittedAt: string | null;
  totalCorrect: number;
  totalWrong: number;
  totalUnanswered: number;
  totalMarks: number;
  obtainedMarks: number;
  isCompleted: boolean;
}

export interface AnswerQuestionInput {
  questionId: string;
  selectedAnswer: string;
  optionOrder?: string;
}

// --- Review types ---

export interface ReviewQuestion {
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
  previousYearExams: PreviousYearExam[];
  sortOrder: number;
  userAnswer: string | null;
  isCorrect: boolean;
  isFavorite: boolean;
}

export interface Paginated<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface TopicQuestionsResult {
  data: ReviewQuestion[];
  nextCursor: string | null;
  total: number;
}

export interface QuestionStats {
  questionId: string;
  totalAttempts: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
}

// --- App settings ---

export interface AppSettings {
  freeLiveLimit: number;
  freeArchiveLimit: number;
  freePaidSetLimit: number;
  newUserWindowDays: number;
}

export interface UpdateAppSettingsInput {
  freeLiveLimit?: number;
  freeArchiveLimit?: number;
  freePaidSetLimit?: number;
  newUserWindowDays?: number;
}

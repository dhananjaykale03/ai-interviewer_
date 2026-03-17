export type FormType = "sign-in" | "sign-up";

export interface Interview {
  id: string;
  userId: string;
  role: string;
  type: string;
  techstack: string[];
  level: string;
  questions: string[];
  finalized: boolean;
  createdAt: string;
}

export interface CategoryScore {
  name: string;
  score: number;
  comment: string;
}

export interface Feedback {
  id: string;
  interviewId: string;
  userId: string;
  totalScore: number;
  categoryScores: CategoryScore[];
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

export interface InterviewCardProps {
  interviewId: string;
  userId?: string;
  role: string;
  type: string;
  techstack?: string[];
  createdAt?: string;
  score?: number | null;
  answeredCount?: number;
  questionCount?: number;
  completed?: boolean;
  hasFeedback?: boolean;
}

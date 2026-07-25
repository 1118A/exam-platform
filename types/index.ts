export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  avatarUrl?: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  text: string;
  type: 'multiple-choice' | 'true-false';
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  topic: string;
  difficulty: Difficulty;
  questionCount: number;
  timeLimit: number; // in minutes
  createdAt: string;
}

export interface ActiveExamSession {
  exam: Exam;
  questions: Question[];
  currentQuestionIndex: number;
  answers: Record<string, string>; // questionId -> selectedOption
  timeRemaining: number; // in seconds
  isCompleted: boolean;
}

export interface ExamAttemptResult {
  id: string;
  examId: string;
  examTitle: string;
  score: number; // percentage
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  startedAt: string;
  completedAt: string;
  answers: Record<string, string>;
  questions: Question[];
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  score: number;
  examsCompleted: number;
  rank: number;
}

export interface TopicPerformance {
  topic: string;
  accuracy: number; // percentage
  examsCount: number;
}

export interface UserAnalytics {
  totalExamsTaken: number;
  averageScore: number; // percentage
  studyTimeMinutes: number;
  accuracyRate: number; // percentage
  topicPerformances: TopicPerformance[];
  history: {
    id: string;
    examTitle: string;
    score: number;
    completedAt: string;
  }[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

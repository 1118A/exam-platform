import { api, isMockMode } from './api';
import { Exam, Question, ExamAttemptResult, Difficulty } from '../types';

export const examService = {
  getExams: async (): Promise<Exam[]> => {
    if (isMockMode()) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return JSON.parse(localStorage.getItem('mock_exams') || '[]');
    }
    const response = await api.get<Exam[]>('/exams');
    return response.data;
  },

  getQuestions: async (examId: string): Promise<Question[]> => {
    if (isMockMode()) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const mockQs = JSON.parse(localStorage.getItem('mock_questions') || '{}');
      return mockQs[examId] || [];
    }
    const response = await api.get<Question[]>(`/exams/${examId}/questions`);
    return response.data;
  },

  generateExam: async (params: {
    topic: string;
    difficulty: Difficulty;
    questionCount: number;
    timeLimit: number;
  }): Promise<Exam> => {
    if (isMockMode()) {
      await new Promise((resolve) => setTimeout(resolve, 1500)); // AI generation wait simulation
      const mockExams = JSON.parse(localStorage.getItem('mock_exams') || '[]');
      const newExam: Exam = {
        id: `exam-${Date.now()}`,
        title: `AI Generated: ${params.topic} (${params.difficulty.toUpperCase()})`,
        description: `Custom generated evaluation for ${params.topic}. Test consists of ${params.questionCount} questions.`,
        topic: params.topic,
        difficulty: params.difficulty,
        questionCount: params.questionCount,
        timeLimit: params.timeLimit,
        createdAt: new Date().toISOString(),
      };
      
      // Auto-generate some questions based on the topic
      const generatedQuestions: Question[] = Array.from({ length: params.questionCount }).map((_, i) => ({
        id: `q-gen-${Date.now()}-${i}`,
        text: `In the context of ${params.topic}, which of the following represents a recommended design practice for question #${i + 1}?`,
        type: i % 3 === 2 ? 'true-false' : 'multiple-choice',
        options: i % 3 === 2 
          ? ['True', 'False']
          : ['Highly modular, isolated component architecture', 'Monolithic functions sharing single global objects', 'Inline raw values with no fallback handlers', 'Relying exclusively on compiler-side side-effects'],
        correctAnswer: i % 3 === 2 ? 'True' : 'Highly modular, isolated component architecture',
        explanation: `This is an AI explanation for ${params.topic}: Structured modular design enables easier code reasoning, testing, linting and scaling across enterprise environments.`,
      }));

      mockExams.unshift(newExam);
      localStorage.setItem('mock_exams', JSON.stringify(mockExams));

      const mockQs = JSON.parse(localStorage.getItem('mock_questions') || '{}');
      mockQs[newExam.id] = generatedQuestions;
      localStorage.setItem('mock_questions', JSON.stringify(mockQs));

      return newExam;
    }

    const response = await api.post<Exam>('/exams/generate', params);
    return response.data;
  },

  submitExam: async (examId: string, answers: Record<string, string>): Promise<ExamAttemptResult> => {
    if (isMockMode()) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const mockExams = JSON.parse(localStorage.getItem('mock_exams') || '[]');
      const mockQs = JSON.parse(localStorage.getItem('mock_questions') || '{}');
      const exam = mockExams.find((e: Exam) => e.id === examId);
      const questions = mockQs[examId] || [];

      let correct = 0;
      questions.forEach((q: Question) => {
        if (answers[q.id] === q.correctAnswer) {
          correct++;
        }
      });

      const total = questions.length;
      const score = total > 0 ? Math.round((correct / total) * 100) : 0;
      const result: ExamAttemptResult = {
        id: `res-${Date.now()}`,
        examId,
        examTitle: exam?.title || 'Unknown Exam',
        score,
        totalQuestions: total,
        correctAnswers: correct,
        wrongAnswers: total - correct,
        startedAt: new Date(Date.now() - (exam?.timeLimit || 10) * 60 * 1000).toISOString(),
        completedAt: new Date().toISOString(),
        answers,
        questions,
      };

      const resultsList = JSON.parse(localStorage.getItem('mock_results') || '[]');
      resultsList.push(result);
      localStorage.setItem('mock_results', JSON.stringify(resultsList));

      return result;
    }

    const response = await api.post<ExamAttemptResult>(`/exams/${examId}/submit`, { answers });
    return response.data;
  },
};

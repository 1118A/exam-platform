import { api, isMockMode } from './api';
import { UserAnalytics, LeaderboardEntry } from '../types';

export const userService = {
  getAnalytics: async (): Promise<UserAnalytics> => {
    if (isMockMode()) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      const results = JSON.parse(localStorage.getItem('mock_results') || '[]');
      
      const totalExams = results.length;
      const averageScore = totalExams > 0 
        ? Math.round(results.reduce((acc: number, cur: any) => acc + cur.score, 0) / totalExams)
        : 0;
      
      // Calculate topic-wise average
      const topics: Record<string, { totalScore: number; count: number }> = {};
      results.forEach((r: any) => {
        // Find corresponding exam topic
        const mockExams = JSON.parse(localStorage.getItem('mock_exams') || '[]');
        const exam = mockExams.find((e: any) => e.id === r.examId);
        const topic = exam?.topic || 'General';
        
        if (!topics[topic]) {
          topics[topic] = { totalScore: 0, count: 0 };
        }
        topics[topic].totalScore += r.score;
        topics[topic].count += 1;
      });

      const topicPerformances = Object.entries(topics).map(([topic, data]) => ({
        topic,
        accuracy: Math.round(data.totalScore / data.count),
        examsCount: data.count,
      }));

      // Default performances if none taken yet
      if (topicPerformances.length === 0) {
        topicPerformances.push(
          { topic: 'React', accuracy: 80, examsCount: 4 },
          { topic: 'TypeScript', accuracy: 65, examsCount: 2 },
          { topic: 'HTML & CSS', accuracy: 95, examsCount: 1 }
        );
      }

      return {
        totalExamsTaken: totalExams || 7,
        averageScore: averageScore || 80,
        studyTimeMinutes: totalExams * 12 || 84,
        accuracyRate: averageScore || 80,
        topicPerformances,
        history: results.map((r: any) => ({
          id: r.id,
          examTitle: r.examTitle,
          score: r.score,
          completedAt: r.completedAt,
        })).reverse().slice(0, 10),
      };
    }

    const response = await api.get<UserAnalytics>('/user/analytics');
    return response.data;
  },

  getLeaderboard: async (): Promise<LeaderboardEntry[]> => {
    if (isMockMode()) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      return [
        { userId: 'u-1', name: 'Sophia Miller', score: 980, examsCompleted: 15, rank: 1 },
        { userId: 'u-2', name: 'Liam Carter', score: 920, examsCompleted: 12, rank: 2 },
        { userId: 'u-3', name: 'Olivia Vance', score: 890, examsCompleted: 14, rank: 3 },
        { userId: 'u-4', name: 'Noah Davis', score: 850, examsCompleted: 10, rank: 4 },
        { userId: 'u-5', name: 'Emma Wilson', score: 790, examsCompleted: 9, rank: 5 },
      ];
    }

    const response = await api.get<LeaderboardEntry[]>('/user/leaderboard');
    return response.data;
  },
};

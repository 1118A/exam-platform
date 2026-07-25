'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/user';
import { UserAnalytics } from '../../types';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  BookOpen, 
  ArrowUpRight, 
  Hourglass,
  Trophy,
  Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function AnalyticsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    const fetchAnalytics = async () => {
      try {
        const data = await userService.getAnalytics();
        setAnalytics(data);
      } catch (err) {
        console.error('Error loading analytics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [user]);

  if (loading || !analytics) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
          <span className="text-gray-400 text-sm">Compiling historical exam analytics...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-blue-400" />
          <span>Analytics & History</span>
        </h1>
        <p className="text-gray-400 mt-1">Review your performance tracking and historical attempt logs.</p>
      </div>

      {/* Grid: Stat Summary */}
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-2xl glass-panel p-6 space-y-2">
          <span className="text-xs font-semibold text-gray-500 uppercase">Preparation Score</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">{analytics.averageScore}%</span>
            <span className="text-xs text-emerald-400 flex items-center"><TrendingUp className="h-3 w-3 mr-0.5" /> +2.4%</span>
          </div>
          <p className="text-xs text-gray-400">Mean score calculated across all attempts.</p>
        </div>

        <div className="rounded-2xl glass-panel p-6 space-y-2">
          <span className="text-xs font-semibold text-gray-500 uppercase">Interactive Study Time</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">{analytics.studyTimeMinutes} min</span>
          </div>
          <p className="text-xs text-gray-400">Total duration inside evaluation sheets.</p>
        </div>

        <div className="rounded-2xl glass-panel p-6 space-y-2">
          <span className="text-xs font-semibold text-gray-500 uppercase">Accuracy Rate</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">{analytics.accuracyRate}%</span>
          </div>
          <p className="text-xs text-gray-400">Correct answers ratio compared to total.</p>
        </div>
      </div>

      {/* Topic Accuracy Breakdown */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl glass-panel p-6 space-y-6">
          <h3 className="font-bold text-white text-base">Performance by Topic</h3>
          <div className="space-y-4">
            {analytics.topicPerformances.map((perf, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-300">{perf.topic}</span>
                  <span className="font-bold text-blue-400">{perf.accuracy}% ({perf.examsCount} {perf.examsCount === 1 ? 'Exam' : 'Exams'})</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${perf.accuracy}%` }}
                    transition={{ duration: 0.8, delay: i * 0.1 }}
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                  ></motion.div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Activity/Consistency Map */}
        <div className="rounded-2xl glass-panel p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="font-bold text-white text-base">Preparation Grade</h3>
            <p className="text-xs text-gray-400">Analysis indicates strength in HTML & CSS, and growth areas in TypeScript.</p>
          </div>

          <div className="p-4 rounded-xl border border-blue-500/10 bg-blue-950/10 space-y-3">
            <div className="flex items-center space-x-2 text-blue-400">
              <Trophy className="h-5 w-5" />
              <span className="font-semibold text-sm">Target Recommendations</span>
            </div>
            <ul className="text-xs text-gray-300 space-y-2 list-disc list-inside">
              <li>Review TS generic variable definitions inside conditional types.</li>
              <li>Re-attempt TypeScript Compiler settings evaluation.</li>
              <li>Keep practicing 10-question medium difficulty React quizzes daily.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* History Log */}
      <div className="rounded-2xl glass-panel p-6 space-y-6">
        <h3 className="font-bold text-white text-base">Past Attempts History</h3>
        
        {analytics.history.length === 0 ? (
          <div className="text-center py-10 text-sm text-gray-500">
            No exams attempted yet. Generated exams will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400 font-semibold">
                  <th className="pb-3 font-medium">Exam Name</th>
                  <th className="pb-3 font-medium">Completion Date</th>
                  <th className="pb-3 font-medium text-right">Score</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {analytics.history.map((hist) => (
                  <tr key={hist.id} className="text-gray-300 hover:bg-white/5 transition-colors">
                    <td className="py-3.5 font-medium text-white">{hist.examTitle}</td>
                    <td className="py-3.5 text-xs text-gray-400">{new Date(hist.completedAt).toLocaleString()}</td>
                    <td className="py-3.5 text-right font-bold">
                      <span className={hist.score >= 70 ? 'text-emerald-400' : 'text-rose-400'}>
                        {hist.score}%
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        href={`/result/${hist.id}`}
                        className="inline-flex items-center space-x-1 text-xs text-blue-400 hover:text-blue-300"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

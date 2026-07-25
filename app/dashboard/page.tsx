'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { examService } from '../../services/exam';
import { userService } from '../../services/user';
import { Exam, UserAnalytics } from '../../types';
import { 
  Trophy, 
  Hourglass, 
  CheckCircle2, 
  FileCheck, 
  FileText, 
  ArrowRight,
  Sparkles,
  BookOpen,
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [exams, setExams] = useState<Exam[]>([]);
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [fetchedExams, fetchedAnalytics] = await Promise.all([
          examService.getExams(),
          userService.getAnalytics(),
        ]);
        setExams(fetchedExams);
        setAnalytics(fetchedAnalytics);
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();
  }, [user]);

  if (authLoading || !user || loadingData) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="relative flex flex-col items-center space-y-4">
          <div className="h-12 w-12 rounded-full border-t-2 border-r-2 border-blue-500 animate-spin"></div>
          <span className="text-gray-400 text-sm font-medium">Analyzing exam rosters...</span>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Exams Taken',
      value: analytics?.totalExamsTaken || 0,
      icon: FileCheck,
      color: 'from-blue-500/20 to-blue-600/5 text-blue-400 border-blue-500/10',
    },
    {
      title: 'Average Accuracy',
      value: `${analytics?.averageScore || 0}%`,
      icon: Trophy,
      color: 'from-purple-500/20 to-purple-600/5 text-purple-400 border-purple-500/10',
    },
    {
      title: 'Study Time',
      value: `${analytics?.studyTimeMinutes || 0}m`,
      icon: Hourglass,
      color: 'from-emerald-500/20 to-emerald-600/5 text-emerald-400 border-emerald-500/10',
    },
    {
      title: 'Success Rate',
      value: `${analytics?.accuracyRate || 0}%`,
      icon: CheckCircle2,
      color: 'from-pink-500/20 to-pink-600/5 text-pink-400 border-pink-500/10',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            Welcome back, {user.name} <Sparkles className="h-6 w-6 text-yellow-400 animate-pulse-slow" />
          </h1>
          <p className="text-gray-400 mt-1">Here is a summary of your academic preparation dashboard.</p>
        </div>
        
        <div className="flex gap-3">
          <Link
            href="/generate"
            className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all hover:scale-[1.01]"
          >
            <Sparkles className="h-4 w-4" />
            <span>AI Generate Exam</span>
          </Link>
          <Link
            href="/upload"
            className="flex items-center space-x-2 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-gray-300 hover:bg-white/10 hover:text-white transition-all"
          >
            <FileText className="h-4 w-4" />
            <span>Upload PDF</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className={`rounded-2xl border bg-gradient-to-br ${stat.color} p-6 shadow-md flex items-center justify-between`}
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{stat.title}</span>
                <p className="text-3xl font-bold text-white">{stat.value}</p>
              </div>
              <div className="rounded-xl p-3 bg-white/5 border border-white/10">
                <Icon className="h-6 w-6" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Available Exams */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white">Available Practice Exams</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {exams.map((exam, i) => (
            <motion.div
              key={exam.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="rounded-2xl glass-panel p-6 flex flex-col justify-between glass-panel-hover"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-block text-xs font-semibold text-blue-400 bg-blue-950/30 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                    {exam.topic}
                  </span>
                  <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    exam.difficulty === 'hard'
                      ? 'text-rose-400 bg-rose-950/30 border-rose-500/20'
                      : exam.difficulty === 'medium'
                      ? 'text-amber-400 bg-amber-950/30 border-amber-500/20'
                      : 'text-emerald-400 bg-emerald-950/30 border-emerald-500/20'
                  }`}>
                    {exam.difficulty.toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">
                    {exam.title}
                  </h3>
                  <p className="text-gray-400 text-sm mt-2 line-clamp-2 leading-relaxed">
                    {exam.description}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/5 mt-6 pt-4 flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center space-x-3">
                  <span className="flex items-center"><BookOpen className="h-3.5 w-3.5 mr-1" /> {exam.questionCount} Qs</span>
                  <span className="flex items-center"><Hourglass className="h-3.5 w-3.5 mr-1" /> {exam.timeLimit} mins</span>
                </div>
                <Link
                  href={`/exam/${exam.id}`}
                  className="flex items-center space-x-1 font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <span>Take Exam</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

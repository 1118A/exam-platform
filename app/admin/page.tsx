'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { examService } from '../../services/exam';
import { Exam, User } from '../../types';
import { 
  ShieldAlert, 
  Trash2, 
  Users, 
  BookOpen, 
  Plus, 
  Database,
  ArrowLeft,
  Settings,
  Lock
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminPanelPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [exams, setExams] = useState<Exam[]>([]);
  const [mockUsers, setMockUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;

    const fetchAdminData = async () => {
      try {
        const fetchedExams = await examService.getExams();
        const storedUsers = JSON.parse(localStorage.getItem('mock_users') || '[]');
        setExams(fetchedExams);
        setMockUsers(storedUsers);
      } catch (err) {
        console.error('Failed to load admin data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [user]);

  const handleDeleteExam = (examId: string) => {
    const updatedExams = exams.filter((e) => e.id !== examId);
    setExams(updatedExams);
    localStorage.setItem('mock_exams', JSON.stringify(updatedExams));

    // Also clean up question maps
    const mockQs = JSON.parse(localStorage.getItem('mock_questions') || '{}');
    delete mockQs[examId];
    localStorage.setItem('mock_questions', JSON.stringify(mockQs));
  };

  if (authLoading || !user) return null;

  // Role Gate
  if (user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto py-12 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-rose-500/10 bg-rose-950/10 p-8 text-center space-y-6 shadow-md"
        >
          <div className="flex justify-center">
            <div className="rounded-full p-4 bg-rose-500/10 border border-rose-500/25 text-rose-400">
              <Lock className="h-10 w-10" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Access Denied</h2>
            <p className="text-sm text-gray-400">
              You must possess System Administrator credentials to view the admin control page.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-2 rounded-xl bg-white/5 border border-white/10 px-5 py-2.5 text-sm font-semibold text-gray-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-10 w-10 rounded-full border-t-2 border-r-2 border-purple-500 animate-spin"></div>
          <span className="text-gray-400 text-sm">Synchronizing administrative nodes...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          <Settings className="h-8 w-8 text-purple-400 animate-pulse-slow" />
          <span>Admin Controls</span>
        </h1>
        <p className="text-gray-400 mt-1">Manage global curriculum schedules, review registered students, and monitor files.</p>
      </div>

      {/* Grid: Overview Cards */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl glass-panel p-6 flex items-center justify-between border border-purple-500/10 bg-purple-950/5">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-500 uppercase">System Curriculums</span>
            <p className="text-3xl font-bold text-white">{exams.length}</p>
          </div>
          <div className="rounded-xl p-3 bg-white/5 border border-white/10 text-purple-400">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        <div className="rounded-2xl glass-panel p-6 flex items-center justify-between border border-blue-500/10 bg-blue-950/5">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-500 uppercase">Registered Sandbox Users</span>
            <p className="text-3xl font-bold text-white">{mockUsers.length}</p>
          </div>
          <div className="rounded-xl p-3 bg-white/5 border border-white/10 text-blue-400">
            <Users className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Exams Management Table */}
      <div className="rounded-2xl glass-panel p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-white text-base">Active Assessments Index</h3>
          <Link
            href="/generate"
            className="flex items-center space-x-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-purple-500 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Generate Exam</span>
          </Link>
        </div>

        {exams.length === 0 ? (
          <div className="text-center py-10 text-sm text-gray-500">
            No exams found in active register.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-gray-400 font-semibold">
                  <th className="pb-3 font-medium">Topic / Title</th>
                  <th className="pb-3 font-medium">Difficulty</th>
                  <th className="pb-3 font-medium text-center">Questions</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {exams.map((ex) => (
                  <tr key={ex.id} className="text-gray-300 hover:bg-white/5 transition-colors">
                    <td className="py-3.5">
                      <p className="font-medium text-white">{ex.title}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{ex.topic}</p>
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${
                        ex.difficulty === 'hard'
                          ? 'text-rose-400 bg-rose-950/20 border-rose-500/20'
                          : ex.difficulty === 'medium'
                          ? 'text-amber-400 bg-amber-950/20 border-amber-500/20'
                          : 'text-emerald-400 bg-emerald-950/20 border-emerald-500/20'
                      }`}>
                        {ex.difficulty.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 text-center">{ex.questionCount} Qs</td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => handleDeleteExam(ex.id)}
                        className="rounded-lg p-2 text-gray-500 hover:text-rose-400 hover:bg-white/5 transition-all"
                        title="Delete Exam"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Roster */}
      <div className="rounded-2xl glass-panel p-6 space-y-6">
        <h3 className="font-bold text-white text-base">Users & Roles</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-gray-400 font-semibold">
                <th className="pb-3 font-medium">User Name</th>
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium text-right">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              {mockUsers.map((u) => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3.5 font-medium text-white">{u.name}</td>
                  <td className="py-3.5 text-xs font-mono">{u.email}</td>
                  <td className="py-3.5 text-right">
                    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${
                      u.role === 'admin'
                        ? 'text-purple-400 bg-purple-950/20 border-purple-500/20'
                        : 'text-gray-400 bg-white/5 border-white/10'
                    }`}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

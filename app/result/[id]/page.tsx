'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { ExamAttemptResult } from '../../../types';
import { 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  ArrowLeft, 
  Sparkles,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ResultPageProps {
  params: Promise<{ id: string }>;
}

export default function ResultPage({ params }: ResultPageProps) {
  const router = useRouter();
  const { id: resultId } = use(params);
  const { user, loading: authLoading } = useAuth();
  
  const [result, setResult] = useState<ExamAttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedQs, setExpandedQs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    const fetchResult = async () => {
      try {
        const storedResults = JSON.parse(localStorage.getItem('mock_results') || '[]');
        const currentResult = storedResults.find((r: ExamAttemptResult) => r.id === resultId);
        
        if (!currentResult) {
          router.push('/dashboard');
          return;
        }

        setResult(currentResult);
        // Expand first question by default
        if (currentResult.questions && currentResult.questions[0]) {
          setExpandedQs({ [currentResult.questions[0].id]: true });
        }
      } catch (err) {
        console.error('Error fetching result details', err);
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [resultId, user, router]);

  const toggleExpand = (qId: string) => {
    setExpandedQs((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  if (loading || !result) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-12 w-12 rounded-full border-t-2 border-r-2 border-blue-500 animate-spin"></div>
          <span className="text-gray-400 text-sm">Grading exam worksheet...</span>
        </div>
      </div>
    );
  }

  const isPass = result.score >= 70;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Back Button */}
      <div className="flex justify-between items-center">
        <Link
          href="/dashboard"
          className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Link>
        
        <Link
          href="/dashboard"
          className="flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-white/10 hover:text-white transition-all"
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Go to Dashboard</span>
        </Link>
      </div>

      {/* Score Overview Card */}
      <div className="rounded-2xl glass-panel p-8 shadow-md relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="absolute -right-10 -bottom-10 h-44 w-44 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 opacity-5 blur-2xl"></div>
        
        <div className="space-y-4 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
            <Trophy className="h-3.5 w-3.5" />
            <span>Grading Sheet Published</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">{result.examTitle}</h1>
          <p className="text-sm text-gray-400 leading-relaxed">
            Completed on {new Date(result.completedAt).toLocaleString()} after attempting {result.totalQuestions} questions.
          </p>
        </div>

        {/* Visual score circle */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="relative flex items-center justify-center h-32 w-32 rounded-full bg-white/5 border border-white/10">
            {/* Dynamic circle SVG styling */}
            <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                className="stroke-white/5"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                className={isPass ? 'stroke-emerald-500' : 'stroke-rose-500'}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 56}`}
                strokeDashoffset={`${2 * Math.PI * 56 * (1 - result.score / 100)}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="text-center">
              <span className="text-3xl font-extrabold text-white">{result.score}%</span>
              <p className="text-[10px] uppercase text-gray-500 tracking-wider mt-0.5">
                {isPass ? 'Passed' : 'Failed'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Counts */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-emerald-500/15 bg-emerald-950/10 p-4 text-center">
          <span className="text-xs font-semibold text-emerald-400/80 uppercase">Correct</span>
          <p className="text-2xl font-bold text-emerald-400 mt-1">{result.correctAnswers}</p>
        </div>
        <div className="rounded-xl border border-rose-500/15 bg-rose-950/10 p-4 text-center">
          <span className="text-xs font-semibold text-rose-400/80 uppercase">Incorrect</span>
          <p className="text-2xl font-bold text-rose-400 mt-1">{result.wrongAnswers}</p>
        </div>
        <div className="rounded-xl border border-blue-500/15 bg-blue-950/10 p-4 text-center">
          <span className="text-xs font-semibold text-blue-400/80 uppercase">Total Qs</span>
          <p className="text-2xl font-bold text-blue-400 mt-1">{result.totalQuestions}</p>
        </div>
      </div>

      {/* Answer Key / Explanation Sheet */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Question Review</h2>
        <div className="space-y-4">
          {result.questions.map((q, idx) => {
            const userAnswer = result.answers[q.id];
            const isCorrect = userAnswer === q.correctAnswer;
            const isOpen = !!expandedQs[q.id];

            return (
              <div
                key={q.id}
                className={`rounded-xl border transition-all ${
                  isCorrect
                    ? 'border-emerald-500/20 bg-emerald-950/5'
                    : 'border-rose-500/20 bg-rose-950/5'
                }`}
              >
                {/* Header Collapsible Trigger */}
                <button
                  onClick={() => toggleExpand(q.id)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <div className="flex items-center space-x-3 overflow-hidden pr-4">
                    {isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-400 shrink-0" />
                    )}
                    <span className="text-sm font-medium text-white truncate">
                      Question {idx + 1}: {q.text}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-gray-500 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-gray-500 shrink-0" />
                  )}
                </button>

                {/* Collapsible Content */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-white/5"
                    >
                      <div className="p-5 space-y-4 text-sm">
                        {/* Options List */}
                        <div className="grid gap-2">
                          {q.options?.map((option, oIdx) => {
                            const optionSelected = userAnswer === option;
                            const optionCorrect = q.correctAnswer === option;

                            let optionStyles = 'border-white/5 bg-white/5 text-gray-300';
                            if (optionCorrect) {
                              optionStyles = 'border-emerald-500/35 bg-emerald-950/20 text-emerald-400 font-medium';
                            } else if (optionSelected && !optionCorrect) {
                              optionStyles = 'border-rose-500/35 bg-rose-950/20 text-rose-400 font-medium';
                            }

                            return (
                              <div
                                key={oIdx}
                                className={`flex items-center space-x-3 rounded-lg border p-3.5 ${optionStyles}`}
                              >
                                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                  optionCorrect 
                                    ? 'bg-emerald-500 text-white' 
                                    : optionSelected 
                                    ? 'bg-rose-500 text-white' 
                                    : 'bg-white/5 text-gray-400'
                                }`}>
                                  {String.fromCharCode(65 + oIdx)}
                                </span>
                                <span>{option}</span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation block */}
                        <div className="rounded-xl border border-blue-500/10 bg-blue-950/10 p-4 space-y-1.5">
                          <h4 className="font-semibold text-blue-400 flex items-center gap-1.5">
                            <Sparkles className="h-4 w-4" />
                            <span>AI Explanation</span>
                          </h4>
                          <p className="text-gray-300 text-xs leading-relaxed">
                            {q.explanation}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

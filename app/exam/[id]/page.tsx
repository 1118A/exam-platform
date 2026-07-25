'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { examService } from '../../../services/exam';
import { Exam, Question } from '../../../types';
import { 
  Hourglass, 
  ChevronLeft, 
  ChevronRight, 
  Flag, 
  Maximize2, 
  Minimize2, 
  CheckCircle2, 
  AlertTriangle,
  Loader2,
  FileCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ExamPageProps {
  params: Promise<{ id: string }>;
}

export default function ExamPage({ params }: ExamPageProps) {
  const router = useRouter();
  const { id: examId } = use(params);
  const { user, loading: authLoading } = useAuth();

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  // Exam States
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Load Exam and Questions
  useEffect(() => {
    if (!user) return;

    const loadExamData = async () => {
      try {
        const [allExams, allQs] = await Promise.all([
          examService.getExams(),
          examService.getQuestions(examId),
        ]);
        
        const currentExam = allExams.find((e) => e.id === examId);
        if (!currentExam) {
          router.push('/dashboard');
          return;
        }

        setExam(currentExam);
        setQuestions(allQs);

        // Load progress if saved in LocalStorage
        const savedProgress = localStorage.getItem(`progress_${examId}`);
        if (savedProgress) {
          const parsed = JSON.parse(savedProgress);
          setAnswers(parsed.answers || {});
          setFlagged(parsed.flagged || {});
          setTimeRemaining(parsed.timeRemaining || currentExam.timeLimit * 60);
          setCurrentIndex(parsed.currentIndex || 0);
        } else {
          setTimeRemaining(currentExam.timeLimit * 60);
        }
      } catch (err) {
        console.error('Failed to load exam', err);
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadExamData();
  }, [examId, user, router]);

  // Auto-Save Progress to LocalStorage
  useEffect(() => {
    if (!exam || questions.length === 0) return;
    const progress = {
      answers,
      flagged,
      timeRemaining,
      currentIndex,
    };
    localStorage.setItem(`progress_${examId}`, JSON.stringify(progress));
  }, [answers, flagged, timeRemaining, currentIndex, exam, examId, questions]);

  // Countdown Timer Hook
  useEffect(() => {
    if (loading || !exam || showSubmitModal || submitting) return;

    if (timeRemaining <= 0) {
      handleSubmitExam();
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, loading, exam, showSubmitModal, submitting]);

  // Fullscreen Management
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.error('Fullscreen request rejected', err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  const handleSelectOption = (questionId: string, option: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const toggleFlag = (questionId: string) => {
    setFlagged((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleSubmitExam = async () => {
    setSubmitting(true);
    setShowSubmitModal(false);
    try {
      const result = await examService.submitExam(examId, answers);
      // Clear progress on successful submit
      localStorage.removeItem(`progress_${examId}`);
      
      // Exit fullscreen if active
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      
      router.push(`/result/${result.id}`);
    } catch (err) {
      console.error('Submission failed', err);
      setSubmitting(false);
    }
  };

  if (loading || !exam) {
    return (
      <div className="flex h-[calc(100vh-12rem)] items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-12 w-12 rounded-full border-t-2 border-r-2 border-blue-500 animate-spin"></div>
          <span className="text-gray-400 text-sm">Locking down exam browser...</span>
        </div>
      </div>
    );
  }

  // Format Time: MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Exam Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 rounded-2xl glass-panel p-6 shadow-md">
        <div>
          <h1 className="text-xl font-bold text-white">{exam.title}</h1>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">{exam.topic} • {exam.difficulty}</p>
        </div>

        <div className="flex items-center space-x-4 self-stretch md:self-auto justify-between md:justify-start">
          {/* Timer */}
          <div className="flex items-center space-x-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm font-mono text-white">
            <Hourglass className={`h-4 w-4 ${timeRemaining < 60 ? 'text-rose-500 animate-pulse' : 'text-blue-400'}`} />
            <span className={timeRemaining < 60 ? 'text-rose-400 font-bold' : ''}>
              {formatTime(timeRemaining)}
            </span>
          </div>

          <div className="flex space-x-2">
            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
            </button>

            {/* Submit */}
            <button
              onClick={() => setShowSubmitModal(true)}
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 font-semibold text-white shadow-md hover:opacity-95 transition-all"
            >
              <FileCheck className="h-4 w-4" />
              <span>Submit</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Question Panel */}
        <div className="md:col-span-3 rounded-2xl glass-panel p-8 space-y-8 shadow-md">
          {currentQuestion && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <span className="text-sm font-semibold text-blue-400 bg-blue-950/20 border border-blue-500/20 px-3 py-1 rounded-full">
                  Question {currentIndex + 1} of {totalQuestions}
                </span>
                <button
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`flex items-center space-x-1.5 text-xs font-semibold px-3 py-1 rounded-full border transition-all ${
                    flagged[currentQuestion.id]
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                      : 'border-white/5 bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{flagged[currentQuestion.id] ? 'Flagged' : 'Flag'}</span>
                </button>
              </div>

              {/* Question Text */}
              <h2 className="text-lg font-medium text-white">{currentQuestion.text}</h2>

              {/* Options */}
              <div className="grid gap-3 pt-2">
                {currentQuestion.options?.map((option, idx) => {
                  const isSelected = answers[currentQuestion.id] === option;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(currentQuestion.id, option)}
                      className={`flex items-center space-x-3 rounded-xl border p-4 text-left transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-950/25 text-blue-300 shadow-md shadow-blue-500/5'
                          : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
                        isSelected ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'
                      }`}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm">{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex justify-between border-t border-white/5 pt-6 mt-6">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => prev - 1)}
              className="flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-gray-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              disabled={currentIndex === totalQuestions - 1}
              onClick={() => setCurrentIndex((prev) => prev + 1)}
              className="flex items-center space-x-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-gray-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Sidebar */}
        <div className="rounded-2xl glass-panel p-6 space-y-6 shadow-md h-fit">
          <div className="space-y-1">
            <h3 className="font-bold text-white text-sm">Review Panel</h3>
            <p className="text-xs text-gray-400">Answered: {answeredCount} / {totalQuestions}</p>
          </div>

          {/* Question Grid */}
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAnswered = !!answers[q.id];
              const isFlagged = !!flagged[q.id];
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`flex h-9 items-center justify-center rounded-lg text-xs font-semibold border transition-all ${
                    isCurrent
                      ? 'border-blue-500 bg-blue-500 text-white shadow-md shadow-blue-500/25'
                      : isFlagged
                      ? 'border-amber-500/50 bg-amber-950/30 text-amber-400'
                      : isAnswered
                      ? 'border-white/10 bg-white/10 text-gray-300'
                      : 'border-white/5 bg-white/5 text-gray-500 hover:border-white/20'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="border-t border-white/5 pt-4 space-y-2 text-xs">
            <div className="flex items-center space-x-2">
              <div className="h-3.5 w-3.5 rounded bg-blue-500"></div>
              <span className="text-gray-400">Current Question</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="h-3.5 w-3.5 rounded bg-white/10 border border-white/10"></div>
              <span className="text-gray-400">Answered</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="h-3.5 w-3.5 rounded border border-amber-500/50 bg-amber-950/30"></div>
              <span className="text-gray-400">Flagged for Review</span>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl border border-white/10 bg-gray-950 p-6 shadow-2xl space-y-6"
            >
              <div className="flex items-center space-x-3 text-amber-400">
                <AlertTriangle className="h-6 w-6" />
                <h3 className="text-lg font-bold text-white">Submit Assessment?</h3>
              </div>

              <div className="space-y-2 text-sm text-gray-400">
                {answeredCount < totalQuestions ? (
                  <p className="text-rose-400 font-semibold">
                    Warning: You have only answered {answeredCount} out of {totalQuestions} questions. Unanswered questions will receive 0 marks.
                  </p>
                ) : (
                  <p>You have answered all {totalQuestions} questions. Are you ready to submit and calculate your scores?</p>
                )}
              </div>

              <div className="flex justify-end space-x-3 border-t border-white/5 pt-4">
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-gray-300 hover:bg-white/10 hover:text-white"
                >
                  Back to Exam
                </button>
                <button
                  onClick={handleSubmitExam}
                  disabled={submitting}
                  className="flex items-center space-x-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span>Submit & Grade</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

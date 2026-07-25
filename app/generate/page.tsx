'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { useAuth } from '../../context/AuthContext';
import { examService } from '../../services/exam';
import { Sparkles, Loader2, AlertCircle, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const generateSchema = zod.object({
  topic: zod.string().min(2, 'Topic must be at least 2 characters'),
  difficulty: zod.enum(['easy', 'medium', 'hard']),
  questionCount: zod.number().min(3).max(30),
  timeLimit: zod.number().min(3).max(120),
});

type GenerateFormValues = zod.infer<typeof generateSchema>;

export default function GenerateExamPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<GenerateFormValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      topic: '',
      difficulty: 'medium',
      questionCount: 5,
      timeLimit: 10,
    },
  });

  const watchQuestionCount = watch('questionCount');
  const watchTimeLimit = watch('timeLimit');
  const watchDifficulty = watch('difficulty');

  const onSubmit = async (data: GenerateFormValues) => {
    setError(null);
    setSubmitting(true);
    try {
      const newExam = await examService.generateExam(data);
      router.push(`/exam/${newExam.id}`);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate exam. Please try again.');
      setSubmitting(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="space-y-2 mb-8">
        <div className="inline-flex items-center space-x-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs text-purple-400">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Powered by Large Language Models</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">AI Exam Generator</h1>
        <p className="text-gray-400">Specify parameters and allow the AI engine to curate custom evaluation questions.</p>
      </div>

      {error && (
        <div className="mb-6 flex items-center space-x-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {submitting ? (
        <div className="rounded-2xl glass-panel p-12 text-center space-y-6 flex flex-col items-center justify-center min-h-[400px]">
          <div className="relative">
            <div className="h-20 w-20 rounded-full border-t-2 border-r-2 border-purple-500 animate-spin"></div>
            <Sparkles className="absolute inset-0 m-auto h-8 w-8 text-purple-400 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white">Curating Assessment Questions...</h3>
            <p className="text-sm text-gray-400 max-w-sm">
              Analyzing topic details, formulating distractors, and writing comprehensive answer explanations.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="rounded-2xl glass-panel p-8 space-y-6">
          {/* Topic */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Topic of Interest</label>
            <input
              {...register('topic')}
              type="text"
              placeholder="e.g. Docker Containers, React Hooks, Web Accessibility"
              className="w-full px-4 py-3 rounded-xl glass-input text-sm"
            />
            {errors.topic && (
              <p className="text-xs text-rose-400 mt-1">{errors.topic.message}</p>
            )}
          </div>

          {/* Difficulty */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-300">Difficulty Grade</label>
            <div className="grid grid-cols-3 gap-3">
              {(['easy', 'medium', 'hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setValue('difficulty', diff)}
                  className={`py-3 rounded-xl border text-sm font-medium transition-all ${
                    watchDifficulty === diff
                      ? 'border-purple-500 bg-purple-950/20 text-purple-400 font-semibold'
                      : 'border-white/5 bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {diff.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Question Count Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-gray-300">Number of Questions</label>
              <span className="text-sm font-bold text-purple-400">{watchQuestionCount} Questions</span>
            </div>
            <input
              type="range"
              min="3"
              max="20"
              step="1"
              value={watchQuestionCount}
              onChange={(e) => setValue('questionCount', parseInt(e.target.value))}
              className="w-full accent-purple-500 bg-white/10 rounded-lg appearance-none h-2 cursor-pointer"
            />
          </div>

          {/* Time Limit Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-gray-300">Time Limit</label>
              <span className="text-sm font-bold text-purple-400">{watchTimeLimit} Minutes</span>
            </div>
            <input
              type="range"
              min="3"
              max="60"
              step="1"
              value={watchTimeLimit}
              onChange={(e) => setValue('timeLimit', parseInt(e.target.value))}
              className="w-full accent-purple-500 bg-white/10 rounded-lg appearance-none h-2 cursor-pointer"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-4 font-semibold text-white shadow-lg shadow-blue-500/25 hover:opacity-90 transition-all hover:scale-[1.01]"
          >
            <Sparkles className="h-5 w-5" />
            <span>Generate Assessment</span>
          </button>
        </form>
      )}
    </div>
  );
}

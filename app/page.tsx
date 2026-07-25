'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Brain, Cpu, FileText, BarChart3, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut' as const,
      },
    },
  };

  const features = [
    {
      icon: Cpu,
      title: 'AI Exam Generator',
      description: 'Generate customized exams tailored to specific topics, questions counts, and difficulty levels in seconds.',
      color: 'from-blue-500 to-indigo-500',
    },
    {
      icon: FileText,
      title: 'PDF Document Parsing',
      description: 'Drag and drop course files or books to instantly create evaluation sheets directly from your reading material.',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: BarChart3,
      title: 'Granular Analytics',
      description: 'Visualize your progress with custom Chart.js dashboards. Pinpoint weak topics and track score retention.',
      color: 'from-emerald-500 to-teal-500',
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center py-10">
      {/* Hero Section */}
      <motion.div
        className="w-full max-w-5xl text-center space-y-8"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-400">
          <Zap className="h-4 w-4 fill-current" />
          <span>Next Generation AI Assessment Platform</span>
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl"
        >
          Master Any Topic with <br />
          <span className="text-gradient-primary">AI-Powered Evaluations</span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="mx-auto max-w-2xl text-lg text-gray-400 sm:text-xl"
        >
          Transform textbook chapters, custom topics, or reference PDFs into interactive exams. Analyze scores, receive explanations, and accelerate your learning journey.
        </motion.p>

        <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-4">
          <Link
            href={user ? '/dashboard' : '/register'}
            className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:scale-105 hover:shadow-xl hover:shadow-blue-500/35"
          >
            <span>{user ? 'Go to Dashboard' : 'Get Started Free'}</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="#features"
            className="flex items-center space-x-2 rounded-xl border border-white/10 bg-white/5 px-8 py-4 text-base font-semibold text-gray-300 hover:bg-white/10 hover:text-white transition-all"
          >
            <span>Learn More</span>
          </Link>
        </motion.div>
      </motion.div>

      {/* Floating Preview Card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="mt-16 w-full max-w-4xl rounded-2xl glass-panel p-2 shadow-2xl relative"
      >
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 opacity-20 blur-xl"></div>
        <div className="rounded-xl overflow-hidden bg-gray-950/80 border border-white/5 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center space-x-3">
              <div className="h-3 w-3 rounded-full bg-rose-500"></div>
              <div className="h-3 w-3 rounded-full bg-amber-500"></div>
              <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
            </div>
            <span className="text-xs text-gray-500">exam_session_simulation.json</span>
          </div>

          <div className="space-y-4">
            <span className="inline-block text-xs font-semibold text-purple-400 bg-purple-950/30 px-2.5 py-0.5 rounded-full border border-purple-500/20">Question 3 of 5</span>
            <h3 className="text-lg font-medium text-white">How does React synchronize virtual DOM updates to the physical page?</h3>
            <div className="grid gap-3">
              {[
                { label: 'A', text: 'By triggering fully synchronous, browser-wide rendering scripts directly.', correct: false },
                { label: 'B', text: 'Through reconciliation which computes differences and applies minimal changes.', correct: true },
                { label: 'C', text: 'Relying exclusively on inline script triggers and stylesheet reloads.', correct: false },
                { label: 'D', text: 'By forcing full document reloads on every user input event.', correct: false },
              ].map((opt, i) => (
                <div
                  key={i}
                  className={`flex items-center space-x-3 rounded-lg border p-4 transition-all ${
                    opt.correct
                      ? 'border-blue-500/50 bg-blue-950/20 text-blue-300'
                      : 'border-white/10 bg-white/5 text-gray-300'
                  }`}
                >
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                    opt.correct ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'
                  }`}>{opt.label}</span>
                  <span className="text-sm">{opt.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Features Section */}
      <section id="features" className="mt-32 w-full max-w-6xl space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Platform Features</h2>
          <p className="mx-auto max-w-xl text-gray-400 text-sm sm:text-base">Everything you need to practice, learn, and test your knowledge dynamically.</p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-2xl glass-panel p-6 space-y-4 shadow-lg border border-white/5 transition-all hover:scale-[1.02] hover:border-white/15"
              >
                <div className={`inline-flex rounded-xl p-3 bg-gradient-to-br ${feature.color} text-white shadow-md`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-white">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { User as UserIcon, Mail, ShieldAlert, Database, RefreshCw, Check, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  
  const [resetSuccess, setResetSuccess] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleResetData = async () => {
    setClearing(true);
    // Clear all exam progress and results
    localStorage.removeItem('mock_results');
    localStorage.removeItem('mock_exams');
    localStorage.removeItem('mock_questions');
    
    // Trigger seed refresh
    localStorage.removeItem('use_mock');
    
    setResetSuccess(true);
    setClearing(false);

    setTimeout(() => {
      setResetSuccess(false);
      window.location.reload();
    }, 1200);
  };

  if (authLoading || !user) return null;

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">My Profile</h1>
        <p className="text-gray-400 mt-1">Manage your account configurations and local database controls.</p>
      </div>

      {/* Account Info Card */}
      <div className="rounded-2xl glass-panel p-8 space-y-6 shadow-md relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-20 w-20 rounded-full border border-white/20 bg-gray-800"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-white text-2xl font-bold">
              {user.name.charAt(0)}
            </div>
          )}
          
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="text-2xl font-bold text-white">{user.name}</h2>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center text-xs font-semibold text-blue-400 bg-blue-950/20 border border-blue-500/20 px-2.5 py-0.5 rounded-full">
                {user.role === 'admin' ? 'SYSTEM ADMINISTRATOR' : 'STUDENT ROLE'}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-6 space-y-4 text-sm">
          <div className="flex items-center space-x-3 text-gray-300">
            <Mail className="h-4 w-4 text-gray-500 shrink-0" />
            <div className="overflow-hidden">
              <p className="text-xs text-gray-500">EMAIL ADDRESS</p>
              <p className="font-medium text-white truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-gray-300">
            <UserIcon className="h-4 w-4 text-gray-500 shrink-0" />
            <div>
              <p className="text-xs text-gray-500">USER UNIQUE ID</p>
              <p className="font-mono text-xs text-white">{user.id}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Developer Control / Database Resets */}
      <div className="rounded-2xl glass-panel p-8 space-y-6 shadow-md">
        <div className="space-y-1">
          <h3 className="font-bold text-white text-lg flex items-center gap-2">
            <Database className="h-5 w-5 text-purple-400" />
            <span>Developer Mock Controls</span>
          </h3>
          <p className="text-xs text-gray-400">Clear cached data, force re-seeding templates, or sign out safely.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 border-t border-white/5 pt-6">
          <button
            onClick={handleResetData}
            disabled={clearing || resetSuccess}
            className="flex-1 flex items-center justify-center space-x-2 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-gray-300 hover:bg-white/10 hover:text-white transition-all disabled:opacity-50"
          >
            {resetSuccess ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-400">Data Cleared!</span>
              </>
            ) : clearing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                <span>Reset Sandbox Database</span>
              </>
            )}
          </button>

          <button
            onClick={logout}
            className="flex-1 rounded-xl bg-rose-600/10 border border-rose-500/25 py-3 text-sm font-semibold text-rose-400 hover:bg-rose-600 hover:text-white transition-all"
          >
            Sign Out Account
          </button>
        </div>
      </div>
    </div>
  );
}

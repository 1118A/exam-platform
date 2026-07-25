'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, BookOpen, GraduationCap, LayoutDashboard, Settings } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/60 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo / Brand */}
        <Link href="/" className="flex items-center space-x-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-md transition-all group-hover:scale-105">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-gradient-primary">
            AegisExam
          </span>
        </Link>

        {/* Action buttons / Profile */}
        <nav className="flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="hidden items-center space-x-1 text-sm font-medium text-gray-300 hover:text-white sm:flex transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
              
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className="hidden items-center space-x-1 text-sm font-medium text-purple-400 hover:text-purple-300 sm:flex transition-colors"
                >
                  <Settings className="h-4 w-4" />
                  <span>Admin</span>
                </Link>
              )}

              {/* User Dropdown */}
              <div className="relative group flex items-center space-x-2">
                <Link href="/profile" className="flex items-center space-x-2 rounded-full p-1 hover:bg-white/5 transition-all">
                  {user.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-8 w-8 rounded-full border border-white/20 bg-gray-800"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-semibold">
                      {user.name.charAt(0)}
                    </div>
                  )}
                  <span className="hidden text-sm font-medium text-gray-200 md:inline-block">
                    {user.name}
                  </span>
                </Link>

                <button
                  onClick={logout}
                  className="rounded-lg p-2 text-gray-400 hover:text-rose-400 hover:bg-white/5 transition-all"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                href="/login"
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/20 hover:opacity-90 transition-all hover:scale-[1.02]"
              >
                Sign Up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

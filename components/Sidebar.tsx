'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FilePlus, 
  Upload, 
  BarChart3, 
  User, 
  ShieldAlert,
  Award
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/generate', label: 'Generate Exam', icon: FilePlus },
    { href: '/upload', label: 'Upload PDF', icon: Upload },
    { href: '/analytics', label: 'Analytics & History', icon: BarChart3 },
    { href: '/profile', label: 'My Profile', icon: User },
  ];

  return (
    <aside className="fixed bottom-0 left-0 z-40 hidden h-[calc(100vh-4rem)] w-64 border-r border-white/10 bg-background md:block">
      <div className="flex h-full flex-col justify-between px-3 py-6">
        <div className="space-y-6">
          <div className="px-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Exam Center
            </h2>
          </div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/10 text-blue-400 border-l-2 border-blue-500 shadow-md'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 transition-transform group-hover:scale-105 ${
                    isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-white'
                  }`} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {user.role === 'admin' && (
          <div className="border-t border-white/10 pt-4">
            <Link
              href="/admin"
              className={`group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                pathname === '/admin'
                  ? 'bg-purple-900/20 text-purple-400 border-l-2 border-purple-500'
                  : 'text-gray-400 hover:bg-white/5 hover:text-purple-300'
              }`}
            >
              <ShieldAlert className="mr-3 h-5 w-5 text-purple-400" />
              Admin Controls
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}

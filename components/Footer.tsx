import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/5 bg-background/30 py-6 text-center text-xs text-gray-500">
      <div className="mx-auto max-w-7xl px-4 flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
        <p>&copy; {new Date().getFullYear()} AegisExam. All rights reserved.</p>
        <div className="flex items-center space-x-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>All Services Operational (Mock Sandbox Enabled)</span>
        </div>
      </div>
    </footer>
  );
}

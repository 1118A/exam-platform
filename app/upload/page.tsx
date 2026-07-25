'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { pdfService } from '../../services/pdf';
import { UploadCloud, AlertCircle, FileText, CheckCircle2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UploadPDFPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError(null);
    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
      setError('Please select a valid PDF document.');
      return;
    }
    // Limit file size to 15MB for mock processing
    if (selectedFile.size > 15 * 1024 * 1024) {
      setError('File is too large. Maximum size is 15MB.');
      return;
    }
    setFile(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      const response = await pdfService.uploadPDF(file, (percent) => {
        setProgress(percent);
      });
      // Delay redirection briefly to show completion checkmark
      setTimeout(() => {
        router.push(`/exam/${response.examId}`);
      }, 1000);
    } catch (err: any) {
      setError(err?.message || 'Failed to upload and parse PDF. Please try again.');
      setUploading(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Upload PDF Document</h1>
        <p className="text-gray-400">Upload your study syllabus, research papers or lecture files to generate an immediate exam sheet.</p>
      </div>

      {error && (
        <div className="mb-6 flex items-center space-x-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl glass-panel p-8 space-y-6">
        {!uploading ? (
          <div className="space-y-6">
            {/* Drag & Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-4 ${
                dragActive
                  ? 'border-blue-500 bg-blue-950/20 shadow-lg shadow-blue-500/10'
                  : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                className="hidden"
                accept=".pdf"
                onChange={handleChange}
              />
              <div className="rounded-full p-4 bg-white/5 border border-white/10">
                <UploadCloud className="h-10 w-10 text-blue-400" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-white">Drag and drop file here</p>
                <p className="text-xs text-gray-500">or click to browse from files (Max 15MB PDF)</p>
              </div>
            </div>

            {/* Selected File Details */}
            {file && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 p-4"
              >
                <div className="flex items-center space-x-3 overflow-hidden">
                  <FileText className="h-8 w-8 text-blue-400 shrink-0" />
                  <div className="overflow-hidden">
                    <p className="font-medium text-white text-sm truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                </div>
                <button
                  onClick={handleUpload}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-blue-500 transition-colors"
                >
                  Generate from PDF
                </button>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="space-y-6 text-center py-6 flex flex-col items-center">
            {progress < 100 ? (
              <>
                <div className="h-12 w-12 rounded-full border-t-2 border-r-2 border-blue-500 animate-spin"></div>
                <div className="space-y-2 w-full max-w-sm">
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Extracting PDF context...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              </>
            ) : (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-4"
              >
                <div className="flex justify-center">
                  <div className="rounded-full p-4 bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 className="h-12 w-12 text-emerald-400" />
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">Extraction Complete!</h3>
                  <p className="text-sm text-gray-400 flex items-center justify-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
                    Generating tailored quiz sheet...
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

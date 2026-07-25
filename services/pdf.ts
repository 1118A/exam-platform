import { api, isMockMode } from './api';
import { Exam } from '../types';

export const pdfService = {
  uploadPDF: async (
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<{ examId: string; exam: Exam }> => {
    if (isMockMode()) {
      // Simulate progress updates
      for (let i = 1; i <= 10; i++) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        if (onProgress) onProgress(i * 10);
      }

      await new Promise((resolve) => setTimeout(resolve, 800));

      const mockExams = JSON.parse(localStorage.getItem('mock_exams') || '[]');
      const newExam: Exam = {
        id: `exam-pdf-${Date.now()}`,
        title: `AI Generated from PDF: ${file.name.replace('.pdf', '')}`,
        description: `Exam generated dynamically using advanced LLM processing on file "${file.name}".`,
        topic: 'PDF Document Analysis',
        difficulty: 'medium',
        questionCount: 5,
        timeLimit: 10,
        createdAt: new Date().toISOString(),
      };

      const generatedQuestions = Array.from({ length: 5 }).map((_, i) => ({
        id: `q-pdf-${Date.now()}-${i}`,
        text: `Based on the uploaded PDF document details, which statement best represents key highlight #${i + 1}?`,
        type: i % 2 === 1 ? 'true-false' : 'multiple-choice',
        options: i % 2 === 1
          ? ['True', 'False']
          : ['The primary design specification outlined in the document', 'A legacy implementation method deprecated globally', 'An unverified hypothesis without reference markers', 'An alternative variable definition without compiler validation'],
        correctAnswer: i % 2 === 1 ? 'True' : 'The primary design specification outlined in the document',
        explanation: `This explanation is parsed from your uploaded document "${file.name}". Refer to the main sections of the PDF for context on highlight #${i + 1}.`,
      }));

      mockExams.unshift(newExam);
      localStorage.setItem('mock_exams', JSON.stringify(mockExams));

      const mockQs = JSON.parse(localStorage.getItem('mock_questions') || '{}');
      mockQs[newExam.id] = generatedQuestions;
      localStorage.setItem('mock_questions', JSON.stringify(mockQs));

      return { examId: newExam.id, exam: newExam };
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<{ examId: string; exam: Exam }>('/pdf/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });

    return response.data;
  },
};

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import QueryProvider from "../components/QueryProvider";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AegisExam | AI-Powered Dynamic Exam & Evaluation Platform",
  description: "Generate tailored mock exams, upload reference PDFs, take real-time assessments, and track analytics powered by AI models.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full dark antialiased`}
    >
      <body className="min-h-full bg-background text-foreground flex flex-col font-sans">
        <QueryProvider>
          <AuthProvider>
            <Navbar />
            <div className="flex flex-1">
              <Sidebar />
              {/* Dynamic padding left for desktop layout to clear sidebar */}
              <main className="flex-1 md:pl-64 flex flex-col min-h-[calc(100vh-4rem)]">
                <div className="flex-1 p-4 sm:p-6 lg:p-8">
                  {children}
                </div>
                <Footer />
              </main>
            </div>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

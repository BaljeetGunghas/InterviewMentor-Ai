import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "InterviewMentor AI — Ace Your Next Interview with an AI Mentor",
  description:
    "Practice realistic AI-powered mock interviews with a lifelike interviewer that asks role-specific questions, transcribes your voice, and scores every answer in real time.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark scroll-smooth`}>
      <body className="min-h-screen bg-[#0F172A] text-slate-50 antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}

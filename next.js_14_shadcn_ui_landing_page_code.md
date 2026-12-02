# InterviewMentor AI — Next.js 14 App Router + TypeScript + shadcn/ui

Complete production implementation matching the **InterviewMentor AI** landing page design, using **Next.js 14 App Router**, **TypeScript**, **Tailwind CSS**, **shadcn/ui** (`Button`, `Card`, `Badge`, `Accordion`), and **Lucide React** icons.

---

## Folder Structure

```text
app/
├── globals.css
├── layout.tsx
└── page.tsx
components/
└── landing/
    ├── Navbar.tsx
    ├── HeroSection.tsx
    ├── FeaturesSection.tsx
    ├── HowItWorksSection.tsx
    ├── InterviewRolesSection.tsx
    ├── ProductPreviewSection.tsx
    ├── PricingSection.tsx
    ├── TestimonialsSection.tsx
    ├── FaqSection.tsx
    ├── FinalCtaSection.tsx
    └── Footer.tsx
```

---

## 1. `tailwind.config.ts` & `app/globals.css`

### `tailwind.config.ts`

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#0F172A",
        "surface-low": "#131B2E",
        "surface-card": "#1E293B",
        "surface-high": "#283044",
        primary: {
          DEFAULT: "#7C3AED",
          soft: "#A476FF",
          foreground: "#FFFFFF",
        },
        accent: {
          DEFAULT: "#06B6D4",
          soft: "#4CD7F6",
          foreground: "#001F26",
        },
        success: "#10B981",
        warning: "#F59E0B",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
```

### `app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@keyframes heroGradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.hero-animated-bg {
  background: radial-gradient(circle at 20% 25%, rgba(124, 58, 237, 0.28) 0%, transparent 48%),
    radial-gradient(circle at 80% 30%, rgba(6, 182, 212, 0.16) 0%, transparent 45%),
    linear-gradient(135deg, #0f172a 0%, #1e1b4b 48%, #0f172a 100%);
  background-size: 160% 160%;
  animation: heroGradientShift 14s ease infinite;
}

.cta-glow {
  box-shadow: 0 0 28px rgba(124, 58, 237, 0.45), 0 8px 20px rgba(15, 23, 42, 0.5);
}

.cta-glow:hover {
  box-shadow: 0 0 36px rgba(124, 58, 237, 0.65), 0 10px 24px rgba(15, 23, 42, 0.6);
}
```

---

## 2. `app/page.tsx`

```tsx
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { InterviewRolesSection } from "@/components/landing/InterviewRolesSection";
import { ProductPreviewSection } from "@/components/landing/ProductPreviewSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { Footer } from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0F172A] text-slate-50">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <InterviewRolesSection />
        <ProductPreviewSection />
        <PricingSection />
        <TestimonialsSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
```

---

## 3. `components/landing/Navbar.tsx`

```tsx
import Link from "next/link";
import { BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#0F172A]/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center cta-glow">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <span className="font-bold text-base tracking-tight text-slate-50">
            InterviewMentor AI
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          <Link href="#features" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
            Features
          </Link>
          <Link href="#how-it-works" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
            How It Works
          </Link>
          <Link href="#pricing" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
            Pricing
          </Link>
          <Link href="#faq" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-800/60">
            Login
          </Button>
          <Button className="bg-[#7C3AED] hover:bg-[#8D4FFF] text-white cta-glow">
            Start Practicing Free
          </Button>
        </div>
      </div>
    </header>
  );
}
```

---

## 4. `components/landing/HeroSection.tsx`

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, AudioLines, BarChart3, Bolt, Captions, CheckCircle2, Clock, Mic, MicOff, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  const [micMuted, setMicMuted] = useState(false);

  return (
    <section className="hero-animated-bg relative overflow-hidden border-b border-slate-800/70">
      <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-5 flex flex-col items-start gap-6">
          <Badge className="rounded-full bg-[#3F008E]/60 border border-[#7C3AED]/40 text-purple-200 px-3.5 py-1.5 gap-2">
            <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
            AI-Powered Interview Practice
          </Badge>

          <h1 className="text-4xl md:text-[56px] md:leading-[64px] font-extrabold tracking-tight text-slate-50 text-balance">
            Ace Your Next Interview with an AI Mentor
          </h1>

          <p className="text-lg text-slate-300 text-pretty max-w-prose">
            Practice realistic AI-powered mock interviews with a lifelike interviewer that asks role-specific questions, transcribes your voice, and scores every answer in real time.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button size="lg" className="bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white cta-glow gap-2">
              Start Practicing Free
              <ArrowRight className="w-4 h-4" />
            </Button>

            <Button size="lg" variant="outline" asChild className="bg-[#1E293B]/75 border-slate-700 text-slate-100 hover:border-[#06B6D4] hover:text-[#4CD7F6] active:scale-95 transition-all">
              <Link href="#how-it-works">See How It Works</Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-800/80 w-full text-sm font-semibold text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#06B6D4]" />
              Realistic AI Interviews
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bolt className="w-4 h-4 text-[#10B981]" />
              Instant Feedback
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#A476FF]" />
              Practice Anytime
            </span>
          </div>
        </div>

        {/* Right Mockup: Realistic AI Interview Room UI */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-[#1E293B]/90 backdrop-blur-md border border-slate-700/80 p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                <span className="text-sm font-semibold text-slate-100">Frontend Developer · Medium</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-300 tabular-nums">Question 3 of 5</span>
                  <div className="flex items-center gap-1">
                    <span className="w-4 h-1.5 rounded-full bg-[#06B6D4]" />
                    <span className="w-4 h-1.5 rounded-full bg-[#06B6D4]" />
                    <span className="w-4 h-1.5 rounded-full bg-[#06B6D4]" />
                    <span className="w-4 h-1.5 rounded-full bg-slate-700" />
                    <span className="w-4 h-1.5 rounded-full bg-slate-700" />
                  </div>
                </div>
                <Badge className="rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/50 gap-1.5 tabular-nums">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  Recording · 00:42
                </Badge>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-slate-700/70 bg-[#131B2E]">
              <Image
                src="/images/ai_interviewer_avatar.jpg"
                alt="AI interviewer avatar speaking in a live mock interview session"
                width={720}
                height={400}
                className="w-full h-60 md:h-72 object-cover object-top"
              />
              <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-[#0F172A]/85 backdrop-blur-md border border-slate-700 flex items-center gap-1.5">
                <AudioLines className="w-4 h-4 text-[#06B6D4]" />
                <span className="text-xs font-semibold text-slate-100">AI Mentor Speaking</span>
              </div>
              <div className="p-4 lg:p-5 bg-[#131B2E]/95 border-t border-slate-800 flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#4CD7F6]">Current Interview Question</span>
                  <p className="text-lg font-semibold text-slate-50">
                    &ldquo;How would you optimize re-renders in a large React dashboard?&rdquo;
                  </p>
                </div>
                <Button
                  size="icon"
                  onClick={() => setMicMuted((prev) => !prev)}
                  aria-label="Toggle microphone"
                  className="w-12 h-12 rounded-full bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white cta-glow shrink-0"
                >
                  {micMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#131B2E]/90 border border-slate-800 p-4 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300">
                  <Captions className="w-4 h-4 text-[#A476FF]" />
                  Live Voice Transcription
                </span>
                <span className="text-xs font-semibold text-[#4CD7F6]">Listening...</span>
              </div>
              <p className="text-sm text-slate-100 leading-relaxed">
                &ldquo;First, I profile the component tree with React DevTools, colocate state closer to leaf nodes, and wrap expensive chart widgets with React.memo and useMemo...&rdquo;
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-5 rounded-2xl bg-[#131B2E]/90 border border-slate-800 p-4 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-300">Answer Score</span>
                  <BarChart3 className="w-4 h-4 text-[#10B981]" />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-[#10B981] tabular-nums">92</span>
                  <span className="text-xs font-semibold text-slate-400 tabular-nums">/ 100</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-11/12 rounded-full bg-[#10B981]" />
                </div>
              </div>

              <div className="sm:col-span-7 rounded-2xl bg-[#131B2E]/90 border border-slate-800 p-4 flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                  <Sparkles className="w-4 h-4 text-[#06B6D4]" />
                  AI Feedback
                </span>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Clear, structured answer. Great mention of state colocation—consider adding virtualized lists for large tables.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

---

## 5. `components/landing/FeaturesSection.tsx`

```tsx
import { Bolt, Bot, Code2, Mic, SlidersHorizontal, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FEATURES = [
  {
    title: "AI Avatar Interviewer",
    description: "Practice with a lifelike AI interviewer that asks realistic, adaptive follow-up questions.",
    icon: Bot,
    accentClass: "bg-[#3F008E]/60 border-[#7C3AED]/30 text-[#A476FF]",
  },
  {
    title: "Voice-Based Interviews",
    description: "Speak your answers naturally with live voice transcription—no typing required.",
    icon: Mic,
    accentClass: "bg-cyan-950/60 border-[#06B6D4]/30 text-[#4CD7F6]",
  },
  {
    title: "Instant AI Feedback",
    description: "Get immediate answer scores, key strengths, and targeted improvement suggestions.",
    icon: Bolt,
    accentClass: "bg-emerald-950/60 border-[#10B981]/30 text-emerald-300",
  },
  {
    title: "Role-Specific Questions",
    description: "Tailored prompts for Frontend, Backend, Full Stack, System Design, and Behavioral rounds.",
    icon: Code2,
    accentClass: "bg-[#3F008E]/60 border-[#7C3AED]/30 text-[#A476FF]",
  },
  {
    title: "Progress Dashboard",
    description: "Review past sessions, track score trends over time, and spot weak areas fast.",
    icon: TrendingUp,
    accentClass: "bg-cyan-950/60 border-[#06B6D4]/30 text-[#4CD7F6]",
  },
  {
    title: "Flexible Practice",
    description: "Choose your difficulty and question count—practice quick warm-ups or full rounds anytime.",
    icon: SlidersHorizontal,
    accentClass: "bg-amber-950/60 border-[#F59E0B]/30 text-amber-300",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-6 py-20">
      <div className="flex flex-col items-center text-center gap-4 mb-12">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50 text-balance">
          Everything You Need to Master Every Interview
        </h2>
        <p className="text-lg text-slate-300 max-w-prose text-pretty">
          Focused tools for realistic voice practice, instant feedback, and measurable progress.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card
              key={feature.title}
              className="h-full bg-[#1E293B]/75 backdrop-blur-md border-slate-800 hover:border-[#7C3AED]/60 hover:-translate-y-1 transition-transform duration-150"
            >
              <CardHeader className="flex-row items-center gap-4 space-y-0">
                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${feature.accentClass}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <CardTitle className="text-lg text-slate-50">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-300 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
```

---

## 6. `components/landing/HowItWorksSection.tsx`

```tsx
import { ArrowDown, ArrowRight, ClipboardCheck, Mic, SlidersHorizontal } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Choose Your Interview",
    description: "Select your role, difficulty, and number of questions.",
    icon: SlidersHorizontal,
    badgeClass: "bg-[#3F008E] text-purple-200",
    iconClass: "text-[#A476FF]",
  },
  {
    step: "02",
    title: "Interview with AI",
    description: "Answer realistic interview questions using your voice.",
    icon: Mic,
    badgeClass: "bg-cyan-950 text-[#4CD7F6]",
    iconClass: "text-[#4CD7F6]",
  },
  {
    step: "03",
    title: "Get Feedback & Improve",
    description: "Receive scores, feedback, strengths, and improvement suggestions.",
    icon: ClipboardCheck,
    badgeClass: "bg-emerald-950 text-emerald-200",
    iconClass: "text-[#10B981]",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-[#131B2E]/70 border-y border-slate-800/70">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col items-center text-center gap-4 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">
            How It Works
          </h2>
          <p className="text-lg text-slate-300 max-w-prose">
            Go from setup to actionable feedback in three connected steps.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="contents">
                <div className="flex-1 flex flex-col gap-4 p-6 rounded-2xl bg-[#1E293B]/80 backdrop-blur-md border border-slate-800 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className={`px-3.5 py-1.5 rounded-full text-base font-bold tabular-nums ${item.badgeClass}`}>
                      {item.step}
                    </span>
                    <Icon className={`w-6 h-6 ${item.iconClass}`} />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-50">{item.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className="flex items-center justify-center text-[#06B6D4] shrink-0 py-1 lg:py-0" aria-hidden="true">
                    <ArrowRight className="w-6 h-6 hidden lg:block" />
                    <ArrowDown className="w-6 h-6 lg:hidden" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
```

---

## 7. `components/landing/InterviewRolesSection.tsx`

```tsx
"use client";

import { useState } from "react";
import { Code2, Layers, MessageSquare, Network, Server } from "lucide-react";

const ROLES = [
  { id: "frontend", title: "Frontend Developer", topics: "React, CSS, DOM & UI", icon: Code2, iconBg: "bg-[#7C3AED] text-white" },
  { id: "backend", title: "Backend Developer", topics: "APIs, Databases & Auth", icon: Server, iconBg: "bg-cyan-950 text-[#4CD7F6]" },
  { id: "fullstack", title: "Full Stack Developer", topics: "End-to-End Architecture", icon: Layers, iconBg: "bg-[#3F008E] text-[#A476FF]" },
  { id: "system-design", title: "System Design", topics: "Scale, Caching & Queues", icon: Network, iconBg: "bg-amber-950 text-amber-300" },
  { id: "behavioral", title: "HR & Behavioral", topics: "STAR Stories & Leadership", icon: MessageSquare, iconBg: "bg-emerald-950 text-emerald-300" },
];

export function InterviewRolesSection() {
  const [selectedRole, setSelectedRole] = useState("frontend");

  return (
    <section id="roles" className="max-w-6xl mx-auto px-6 py-20">
      <div className="flex flex-col items-center text-center gap-2 mb-10">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">
          Practice Across Popular Interview Roles
        </h2>
        <p className="text-base text-slate-300 max-w-prose">
          Pick a role track to practice realistic technical and behavioral interviews.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
        {ROLES.map((role) => {
          const Icon = role.icon;
          const active = selectedRole === role.id;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => setSelectedRole(role.id)}
              className={`h-full flex flex-col items-start gap-3 p-5 rounded-2xl border text-left transition-all duration-150 active:scale-[0.98] ${
                active
                  ? "bg-[#3F008E]/50 border-[#7C3AED] ring-2 ring-[#7C3AED]/40"
                  : "bg-[#1E293B]/80 border-slate-800 hover:border-[#06B6D4]"
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role.iconBg}`}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-base text-slate-50">{role.title}</span>
              <span className="text-sm text-slate-300">{role.topics}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
```

---

## 8. `components/landing/ProductPreviewSection.tsx`

```tsx
import Image from "next/image";
import { ArrowRight, AudioLines, Mic, Pause } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ProductPreviewSection() {
  return (
    <section id="product-preview" className="bg-[#131B2E]/70 border-t border-slate-800/70">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col items-center text-center gap-4 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">
            Inside the AI Interview Room
          </h2>
          <p className="text-lg text-slate-300 max-w-prose">
            See the exact workspace you enter after clicking Start Practicing Free—live voice transcription, mic controls, and real-time answer evaluation side by side.
          </p>
        </div>

        <div className="rounded-3xl bg-[#1E293B]/85 backdrop-blur-md border border-slate-700/80 p-6 lg:p-8 shadow-2xl flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-base text-slate-50">System Design · Hard</span>
              <Badge className="rounded-full bg-cyan-950/70 border border-[#06B6D4]/30 text-[#4CD7F6]">
                Voice Mode Active
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-300 tabular-nums">Progress: 3 of 5 Questions</span>
              <div className="flex items-center gap-1">
                <span className="w-5 h-2 rounded-full bg-[#7C3AED]" />
                <span className="w-5 h-2 rounded-full bg-[#7C3AED]" />
                <span className="w-5 h-2 rounded-full bg-[#7C3AED]" />
                <span className="w-5 h-2 rounded-full bg-slate-800" />
                <span className="w-5 h-2 rounded-full bg-slate-800" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#131B2E]">
                <Image
                  src="/images/ai_interviewer_avatar.jpg"
                  alt="AI interviewer video feed in the full interview room"
                  width={720}
                  height={400}
                  className="w-full h-60 md:h-72 object-cover object-top"
                />
                <div className="absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="px-3 py-1.5 rounded-full bg-[#0F172A]/90 backdrop-blur-md border border-slate-700 flex items-center gap-1.5">
                    <AudioLines className="w-4 h-4 text-[#06B6D4]" />
                    <span className="text-xs font-semibold text-slate-100">AI Mentor Speaking</span>
                  </div>
                  <Badge className="rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/50 gap-1.5 tabular-nums">
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                    Recording · 01:14
                  </Badge>
                </div>
                <div className="p-4 lg:p-5 bg-[#131B2E]/95 border-t border-slate-800 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#4CD7F6]">Interview Question #3</span>
                  <p className="font-semibold text-lg text-slate-50">
                    &ldquo;Design a rate limiter for a distributed API gateway handling 50k requests per second.&rdquo;
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#131B2E]/90 border border-slate-800 p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-300">Live Speech Transcription</span>
                  <span className="text-xs font-semibold text-[#10B981] tabular-nums">Capturing Audio</span>
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">
                  &ldquo;I would use a token bucket algorithm backed by Redis with atomic Lua scripts so multiple gateway nodes share consistent rate counters without race conditions.&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#131B2E]/90 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Button size="sm" className="bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white gap-1.5">
                    <Mic className="w-4 h-4" />
                    Mic On
                  </Button>
                  <Button size="sm" variant="outline" className="bg-slate-800 border-slate-700 text-slate-100 active:scale-95 transition-all gap-1.5">
                    <Pause className="w-4 h-4" />
                    Pause
                  </Button>
                </div>
                <Button size="sm" variant="outline" className="bg-slate-800 border-slate-700 text-slate-100 active:scale-95 transition-all gap-1.5">
                  Submit Answer
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-4 p-6 rounded-2xl bg-[#131B2E]/90 border border-slate-800">
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-xs font-semibold text-slate-400">Answer Evaluation</span>
                    <h3 className="text-xl font-semibold text-slate-50">Real-Time Feedback</h3>
                  </div>
                  <span className="text-4xl font-bold text-[#10B981] tabular-nums">88</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#10B981]">Strengths</span>
                  <p className="text-sm text-slate-300">
                    Strong choice of token bucket + Redis Lua scripts to guarantee atomic updates across distributed nodes.
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#F59E0B]">Improvement Suggestion</span>
                  <p className="text-sm text-slate-300">
                    Address Redis failover behavior—explain whether the gateway fails open or closed during a cache outage.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-400">Technical Accuracy</span>
                  <span className="text-slate-100 tabular-nums">90%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-11/12 rounded-full bg-[#06B6D4]" />
                </div>
                <div className="flex items-center justify-between text-xs font-semibold pt-1">
                  <span className="text-slate-400">Communication Clarity</span>
                  <span className="text-slate-100 tabular-nums">86%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-10/12 rounded-full bg-[#A476FF]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

---

## 9. `components/landing/PricingSection.tsx`

```tsx
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

const FREE_FEATURES = [
  "3 interview sessions per month",
  "Basic AI feedback",
  "Essential interview roles",
  "Progress tracking",
];

const PREMIUM_FEATURES = [
  "Unlimited interview sessions",
  "PDF interview reports",
  "Advanced and hard questions",
  "Priority support",
];

export function PricingSection() {
  return (
    <section id="pricing" className="max-w-5xl mx-auto px-6 py-20">
      <div className="flex flex-col items-center text-center gap-4 mb-12">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">
          Simple, Transparent Pricing
        </h2>
        <p className="text-lg text-slate-300 max-w-prose">
          Start with the Free Plan or upgrade for unlimited sessions and detailed PDF reports.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        <Card className="h-full flex flex-col justify-between bg-[#1E293B]/80 backdrop-blur-md border-slate-800 hover:border-[#7C3AED]/50 hover:-translate-y-0.5 transition-all p-4">
          <div>
            <CardHeader className="gap-2">
              <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Free Plan</span>
              <div className="text-4xl font-extrabold text-slate-50 tabular-nums">₹0</div>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {FREE_FEATURES.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </div>
          <CardFooter>
            <Button variant="outline" className="w-full bg-slate-800 border-slate-700 text-slate-100 hover:border-[#7C3AED] active:scale-95 transition-all">
              Start Practicing Free
            </Button>
          </CardFooter>
        </Card>

        <Card className="h-full flex flex-col justify-between bg-[#1E293B]/90 backdrop-blur-md border-[#7C3AED] cta-glow hover:-translate-y-0.5 transition-all p-4">
          <div>
            <CardHeader className="gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold uppercase tracking-wider text-[#4CD7F6]">Premium Plan</span>
                <Badge className="rounded-full bg-[#7C3AED] text-white">Most Popular</Badge>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-50 tabular-nums">₹299</span>
                <span className="text-sm text-slate-400">/month</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {PREMIUM_FEATURES.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-[#06B6D4] shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </div>
          <CardFooter>
            <Button className="w-full bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white cta-glow">
              Upgrade to Premium
            </Button>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
```

---

## 10. `components/landing/TestimonialsSection.tsx`

```tsx
import { Quote } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

const SAMPLE_TESTIMONIALS = [
  {
    initials: "RS",
    name: "Rahul S.",
    role: "Software Engineer (Sample)",
    quote: "Practicing out loud with the AI interviewer helped me structure my system design answers clearly.",
    avatarClass: "bg-[#3F008E] text-purple-200",
  },
  {
    initials: "PM",
    name: "Priya M.",
    role: "Frontend Developer (Sample)",
    quote: "Seeing the live transcript and instant score breakdown right after each question made practice focused.",
    avatarClass: "bg-cyan-950 text-cyan-200",
  },
  {
    initials: "AK",
    name: "Arjun K.",
    role: "CS Graduate (Sample)",
    quote: "Reviewing my previous sessions on the dashboard showed me exactly which topics to revisit.",
    avatarClass: "bg-emerald-950 text-emerald-200",
  },
];

export function TestimonialsSection() {
  return (
    <section className="bg-[#131B2E]/70 border-y border-slate-800/70">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col items-center text-center gap-2 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">
            Loved by Candidates Landing Offers
          </h2>
          <p className="text-sm text-slate-400">Sample candidate feedback shown for layout preview</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <Card key={item.name} className="h-full flex flex-col justify-between bg-[#1E293B]/75 backdrop-blur-md border-slate-800 hover:border-[#7C3AED]/40 hover:-translate-y-0.5 transition-all">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-semibold text-slate-400">Sample Review</span>
                <Quote className="w-4 h-4 text-[#A476FF]" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-100 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              </CardContent>
              <CardFooter className="gap-3 pt-4 border-t border-slate-800/80">
                <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${item.avatarClass}`}>
                  {item.initials}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-50">{item.name}</span>
                  <span className="text-xs text-slate-400">{item.role}</span>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
```

---

## 11. `components/landing/FaqSection.tsx`

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "Is it really free to start?",
    a: "Yes. The Free Plan includes 3 interview sessions per month with basic AI feedback, essential interview roles, and progress tracking at ₹0.",
  },
  {
    q: "How does the AI interview work?",
    a: "Choose your role, difficulty, and question count. The AI avatar asks questions aloud, transcribes your spoken answers in real time, and evaluates each response.",
  },
  {
    q: "Can I practice specific job roles?",
    a: "Yes. You can practice dedicated tracks for Frontend Developer, Backend Developer, Full Stack Developer, System Design, and HR & Behavioral interviews.",
  },
  {
    q: "How is my answer evaluated?",
    a: "Each spoken response is scored on technical accuracy and communication clarity, paired with a summary of your strengths and specific improvement suggestions.",
  },
  {
    q: "Can I review my previous interviews?",
    a: "Yes. Your Progress Dashboard stores past session scores and feedback, and Premium Plan users can also export full PDF interview reports.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="max-w-3xl mx-auto px-6 py-20">
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50 text-center mb-12">
        Frequently Asked Questions
      </h2>

      <Accordion type="single" collapsible defaultValue="item-0" className="flex flex-col gap-3">
        {FAQS.map((item, idx) => (
          <AccordionItem
            key={item.q}
            value={`item-${idx}`}
            className="rounded-2xl bg-[#1E293B]/75 backdrop-blur-md border border-slate-800 px-6"
          >
            <AccordionTrigger className="text-left text-base font-semibold text-slate-50 hover:no-underline">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="text-sm text-slate-300 leading-relaxed">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
```

---

## 12. `components/landing/FinalCtaSection.tsx` & `components/landing/Footer.tsx`

### `components/landing/FinalCtaSection.tsx`

```tsx
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  return (
    <section className="hero-animated-bg border-t border-slate-800/70">
      <div className="max-w-4xl mx-auto px-6 py-20 text-center flex flex-col items-center gap-6">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50 text-balance">
          Your Next Interview Starts Here
        </h2>
        <p className="text-lg text-slate-300 max-w-prose text-pretty">
          Practice smarter, improve your confidence, and prepare for your next opportunity.
        </p>
        <Button size="lg" className="bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white cta-glow gap-2">
          Start Practicing Free
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </section>
  );
}
```

### `components/landing/Footer.tsx`

```tsx
import Link from "next/link";
import { BrainCircuit, Github, Linkedin, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#0F172A]">
      <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-slate-50">InterviewMentor AI</span>
            </div>
            <p className="text-xs text-slate-400">Practice smarter. Interview better.</p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-300">
            <Link href="#features" className="hover:text-white transition-colors">Features</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="#how-it-works" className="hover:text-white transition-colors">Blog</Link>
            <Link href="#faq" className="hover:text-white transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="#github" aria-label="GitHub" className="w-9 h-9 rounded-lg bg-[#1E293B] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-[#7C3AED] transition-colors">
              <Github className="w-4 h-4" />
            </Link>
            <Link href="#twitter" aria-label="Twitter" className="w-9 h-9 rounded-lg bg-[#1E293B] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-[#7C3AED] transition-colors">
              <Twitter className="w-4 h-4" />
            </Link>
            <Link href="#linkedin" aria-label="LinkedIn" className="w-9 h-9 rounded-lg bg-[#1E293B] border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-[#7C3AED] transition-colors">
              <Linkedin className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80">
          <p className="text-xs text-slate-400">Copyright © 2025 InterviewMentor AI</p>
        </div>
      </div>
    </footer>
  );
}
```

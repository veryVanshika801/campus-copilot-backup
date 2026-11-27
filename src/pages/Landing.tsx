import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Calendar,
  Cpu,
  FileSearch,
  Layers,
  PieChart,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { PrimaryButton, SecondaryButton } from '../components/Button';
import { CosmicEarthVisual } from '../components/CosmicEarthVisual';
import { PublicLayout } from '../layouts/PublicLayout';

const FEATURES = [
  {
    num: '01',
    title: 'Document Intelligence & Conflict Detection',
    description:
      'Upload semester exam notices, circulars, and syllabi. Campus Copilot extracts dates, flags overlapping viva or exam slots, and highlights policy exceptions.',
    metric: 'Cross-checks multi-page PDFs in seconds',
    icon: FileSearch,
    span: 'lg:col-span-2',
  },
  {
    num: '02',
    title: 'Citation-Backed AI Copilot',
    description:
      'Ask natural questions about attendance rules, pending labs, or exam venues and receive structured answers linked to exact page excerpts.',
    metric: 'Every answer grounded in campus circulars',
    icon: Cpu,
    span: 'lg:col-span-1',
  },
  {
    num: '03',
    title: 'Deterministic Attendance Guard',
    description:
      'Pure mathematical tracking tells you the exact classes required to cross 75% or how many safe skips remain per course.',
    metric: 'Zero guesswork on exam eligibility',
    icon: PieChart,
    span: 'lg:col-span-1',
  },
  {
    num: '04',
    title: 'Adaptive Study & Exam Planner',
    description:
      'Convert upcoming examination dates and free timetable windows into realistic daily study blocks with progress tracking.',
    metric: 'Aligned with your weekly class schedule',
    icon: BookOpen,
    span: 'lg:col-span-1',
  },
  {
    num: '05',
    title: 'Unified Timetable & Campus Events',
    description:
      'See active lectures, lab rooms, faculty contacts, and hackathon duty-leave events in one distraction-free workspace.',
    metric: 'Monday–Saturday academic grid',
    icon: Calendar,
    span: 'lg:col-span-1',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Ingest Your Campus Context',
    detail:
      'Upload official PDF circulars, examination timetables, and attendance logs—or sync automatically once connected to the Python Flask + ChromaDB backend.',
  },
  {
    step: '02',
    title: 'Specialized Agent Routing',
    detail:
      'Queries are routed across dedicated Policy, Schedule Conflict, Coursework, and Study Planner agents so numeric rules and document facts stay accurate.',
  },
  {
    step: '03',
    title: 'Daily Briefing & Action',
    detail:
      'Start every morning with one crisp briefing showing overdue labs, attendance risk alerts, today’s classes, and upcoming exams.',
  },
];

const AGENTS = [
  {
    name: 'Policy & Regulation Agent',
    role: 'Interprets university attendance thresholds, medical condonation windows, and academic rulebooks.',
    sampleQuery: 'Can I apply for medical condonation at 71%?',
    sampleOutcome: 'Cites Clause 4.2 (65%–74.9% band) and 5-day CMO endorsement rule.',
  },
  {
    name: 'Schedule & Conflict Agent',
    role: 'Compares newly uploaded examination notices against lab vivas and department circulars.',
    sampleQuery: 'Do any circulars clash with my Dec 08 DBMS exam?',
    sampleOutcome: 'Flags Batch B2 OS Viva overlap at 10:00 AM on Dec 08.',
  },
  {
    name: 'Study Orchestrator Agent',
    role: 'Synthesizes syllabus units, assignment due dates, and free timetable slots into daily plans.',
    sampleQuery: 'Build a 5-day revision schedule for CS501.',
    sampleOutcome: 'Allocates 90-minute blocks around your Tuesday & Friday free periods.',
  },
  {
    name: 'Attendance Telemetry Engine',
    role: 'Computes deterministic safe-skip counts and consecutive classes needed per subject.',
    sampleQuery: 'How many CS502 sessions do I need for 75%?',
    sampleOutcome: 'Calculates exact requirement: 6 consecutive classes (27/38 → 33/44).',
  },
];

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('home');
  const [selectedAgentIdx, setSelectedAgentIdx] = useState(0);

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const ids = ['home', 'features', 'how-it-works', 'ai-agents', 'about'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 220;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(ids[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const currentAgent = AGENTS[selectedAgentIdx];

  return (
    <PublicLayout activeSection={activeSection} onSelectSection={scrollToSection}>
      {/* SECTION 1: CINEMATIC FULL-SCREEN SPACE HERO WITH ROTATING EARTH */}
      <section
        id="home"
        className="relative min-h-[calc(100vh-3.5rem)] lg:min-h-screen flex flex-col justify-between bg-[#090B0E] text-white overflow-hidden"
      >
        {/* Animated Rotating Earth, Orbital Rings, Satellites & Twinkling Stars */}
        <CosmicEarthVisual />

        {/* Readability Gradient Scrim behind left editorial column */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#090B0E]/95 via-[#090B0E]/72 to-transparent pointer-events-none"
        />

        {/* Top editorial eyebrow bar */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 pt-8 sm:pt-12 flex items-center justify-between gap-6"
        >
          <div className="text-xs font-semibold tracking-[0.2em] text-[#F4B740] uppercase">
            THE FUTURE OF CAMPUS LIFE
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-white/80 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>USN Portal Sign In</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
          </button>
        </motion.div>

        {/* Hero Main Content */}
        <div className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 my-auto py-12">
          <div className="max-w-2xl">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-6xl lg:text-[64px] font-extrabold tracking-tight leading-[1.06] text-balance mb-6"
            >
              YOUR CAMPUS.
              <br />
              YOUR <span className="text-[#FF8A00]">UNIVERSE.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-white/85 leading-relaxed max-w-xl mb-9"
            >
              Meet Campus Copilot – your intelligent academic companion. Manage your studies,
              understand college documents, track deadlines and experience a smarter campus
              journey, all from one platform.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-4"
            >
              <PrimaryButton
                size="lg"
                onClick={() => navigate('/login')}
                className="px-7 tracking-wide"
              >
                <span>GET STARTED</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PrimaryButton>

              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-lg border border-white/25 bg-white/[0.06] hover:bg-white/[0.12] hover:-translate-y-0.5 text-sm font-semibold tracking-wide text-white transition-all duration-150 whitespace-nowrap cursor-pointer"
              >
                EXPLORE FEATURES
              </button>
            </motion.div>
          </div>
        </div>

        {/* Bottom Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-t border-white/10 pt-6"
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/75">
            <span>One intelligent companion for your entire academic journey</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="text-[#F4B740]">Built for Flask, Groq &amp; ChromaDB integration</span>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('features')}
            aria-label="Scroll to features"
            className="inline-flex items-center gap-2 text-xs font-medium text-white/80 hover:text-[#FF8A00] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>
        </motion.div>
      </section>

      {/* SECTION 2: FEATURES BENTO GRID */}
      <section id="features" className="bg-[#F8F8F6] text-[#111827] py-20 sm:py-24 px-6 sm:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-[#E7E7E2]">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FF8A00] uppercase mb-3">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Platform Capabilities</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Every academic workflow, unified in one intelligent workspace.
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#6B7280] max-w-md leading-relaxed">
              Designed for high-stakes semester weeks where missing one revised circular or one
              attendance threshold costs an entire course.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.article
                  key={feat.num}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className={`rounded-xl border border-[#E7E7E2] bg-white p-7 flex flex-col justify-between transition-colors hover:border-[#FF8A00]/65 ${feat.span}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <span className="font-mono-tabular text-xs font-semibold text-[#6B7280]">
                        {feat.num}
                      </span>
                      <div className="w-10 h-10 rounded-lg bg-[#F8F8F6] border border-[#E7E7E2] flex items-center justify-center text-[#FF8A00]">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                    </div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-[#111827] mb-2.5">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-[#374151] leading-relaxed">{feat.description}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E7E7E2] text-xs font-medium text-[#6B7280]">
                    {feat.metric}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section
        id="how-it-works"
        className="bg-white text-[#111827] py-20 sm:py-24 px-6 sm:px-10 border-t border-[#E7E7E2]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FF8A00] uppercase mb-3">
              <Workflow className="w-3.5 h-3.5" aria-hidden="true" />
              <span>How It Works</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              From scattered PDF circulars to clear daily decisions.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {WORKFLOW_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="pt-6 border-t-2 border-[#111827]"
              >
                <div className="font-mono-tabular text-sm font-bold text-[#FF8A00] mb-3">
                  Step {item.step}
                </div>
                <h3 className="font-display text-xl font-bold text-[#111827] mb-2.5">
                  {item.title}
                </h3>
                <p className="text-sm text-[#374151] leading-relaxed">{item.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: AI AGENTS INTERACTIVE ARCHITECTURE */}
      <section id="ai-agents" className="bg-[#0F1115] text-white py-20 sm:py-24 px-6 sm:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-[#232730]">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#F4B740] uppercase mb-3">
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Multi-Agent Intelligence</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Purpose-built agents that verify instead of guessing.
              </h2>
            </div>
            <p className="text-sm text-white/75 max-w-md leading-relaxed">
              Select an agent below to inspect how Campus Copilot separates document RAG retrieval
              from deterministic academic math.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 space-y-2.5">
              {AGENTS.map((agent, index) => {
                const active = index === selectedAgentIdx;
                return (
                  <button
                    key={agent.name}
                    type="button"
                    onClick={() => setSelectedAgentIdx(index)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-[#171A21] border-[#FF8A00] text-white shadow-[0_0_16px_rgba(255,138,0,0.12)]'
                        : 'bg-[#13161C] border-[#232730] text-white/75 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-base font-semibold">{agent.name}</span>
                      <span className="font-mono-tabular text-xs text-[#FF8A00]">
                        0{index + 1}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-xl border border-[#232730] bg-[#13161C] p-7 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#F4B740] mb-2">
                  Active Agent Specification
                </div>
                <h3 className="font-display text-2xl font-bold text-white mb-3">
                  {currentAgent.name}
                </h3>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6">
                  {currentAgent.role}
                </p>

                <div className="space-y-4 pt-5 border-t border-[#232730]">
                  <div>
                    <div className="text-xs font-medium text-white/60 mb-1">Sample Query</div>
                    <p className="text-sm font-medium text-white">“{currentAgent.sampleQuery}”</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-white/60 mb-1">Verified Outcome</div>
                    <p className="text-sm text-[#2E9B6B] font-semibold">
                      {currentAgent.sampleOutcome}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[#232730] flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-white/65">
                  Interactive preview · Sign in with your USN to launch the workspace
                </span>
                <PrimaryButton size="sm" onClick={() => navigate('/login')}>
                  Try AI Assistant
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: ABOUT & FINAL CONVERSION */}
      <section id="about" className="bg-[#F8F8F6] text-[#111827] py-20 sm:py-24 px-6 sm:px-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#FF8A00] uppercase mb-3">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>About Campus Copilot</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance mb-4">
              Built for students navigating dense academic portals and last-minute notices.
            </h2>
            <p className="text-base text-[#374151] leading-relaxed mb-7">
              Campus Copilot pairs a calm, high-contrast academic workspace with a decoupled REST
              service layer engineered for Python Flask, SQLite, Groq LLM inference, and ChromaDB
              vector retrieval.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <PrimaryButton size="lg" onClick={() => navigate('/login')}>
                <span>Open USN Portal</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PrimaryButton>
              <SecondaryButton size="lg" onClick={() => navigate('/signup')}>
                Create Account
              </SecondaryButton>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#E7E7E2] bg-white p-6">
              <div className="font-display text-3xl font-bold tabular-nums text-[#111827] mb-1">
                5
              </div>
              <div className="text-xs font-medium text-[#6B7280]">
                Core academic modules unified
              </div>
            </div>
            <div className="rounded-xl border border-[#E7E7E2] bg-white p-6">
              <div className="font-display text-3xl font-bold tabular-nums text-[#FF8A00] mb-1">
                75%
              </div>
              <div className="text-xs font-medium text-[#6B7280]">
                Automated attendance threshold tracking
              </div>
            </div>
            <div className="rounded-xl border border-[#E7E7E2] bg-white p-6">
              <div className="font-display text-3xl font-bold tabular-nums text-[#111827] mb-1">
                100%
              </div>
              <div className="text-xs font-medium text-[#6B7280]">
                Deterministic JS math for class skips
              </div>
            </div>
            <div className="rounded-xl border border-[#E7E7E2] bg-white p-6">
              <div className="font-display text-3xl font-bold tabular-nums text-[#2E9B6B] mb-1">
                11
              </div>
              <div className="text-xs font-medium text-[#6B7280]">
                Flask REST API contracts ready
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="bg-[#0F1115] text-white border-t border-[#232730] py-10 px-6 sm:px-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo />
            <p className="text-xs text-white/60">
              Your Campus. Your Universe. · Intelligent Campus Companion Platform
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-white/75">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#FF8A00] transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ai-agents')}
              className="hover:text-[#FF8A00] transition-colors cursor-pointer"
            >
              AI Agents
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="hover:text-[#FF8A00] transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="hover:text-[#FF8A00] transition-colors cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>
      </footer>
    </PublicLayout>
  );
};

'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Cpu,
  FileSearch,
  Menu,
  PieChart,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';

interface FeatureItem {
  num: string;
  title: string;
  description: string;
  metric: string;
  span: string;
  icon: 'search' | 'cpu' | 'chart' | 'book' | 'calendar';
}

interface CourseAttendance {
  code: string;
  name: string;
  attended: number;
  total: number;
}

interface QuerySample {
  id: string;
  prompt: string;
  answer: string;
  citationTitle: string;
  citationExcerpt: string;
}

interface AgentSpec {
  name: string;
  role: string;
  sampleQuery: string;
  sampleOutcome: string;
}

const FEATURES: FeatureItem[] = [
  {
    num: '01.',
    title: 'Document Intelligence & Conflict Detection',
    description:
      'Upload semester exam notices, circulars, and syllabi. CampusOrbit extracts dates, flags overlapping viva or exam slots, and highlights policy exceptions.',
    metric: 'Cross-checks multi-page PDFs in seconds',
    span: 'lg:col-span-2',
    icon: 'search',
  },
  {
    num: '02.',
    title: 'Citation-Backed Academic AI',
    description:
      'Ask natural questions about attendance rules, pending labs, or exam venues and receive structured answers linked to exact page excerpts.',
    metric: 'Every answer grounded in campus circulars',
    span: 'lg:col-span-1',
    icon: 'cpu',
  },
  {
    num: '03.',
    title: 'Deterministic Attendance Guard',
    description:
      'Pure mathematical tracking computes the exact classes needed to cross 75% or how many safe skips remain per course.',
    metric: 'Zero guesswork on exam eligibility',
    span: 'lg:col-span-1',
    icon: 'chart',
  },
  {
    num: '04.',
    title: 'Adaptive Study & Exam Planner',
    description:
      'Convert upcoming examination dates and free timetable windows into realistic daily study blocks with completion tracking.',
    metric: 'Aligned with your weekly class schedule',
    span: 'lg:col-span-1',
    icon: 'book',
  },
  {
    num: '05.',
    title: 'Unified Timetable & Campus Events',
    description:
      'See active lectures, lab rooms, faculty contacts, and hackathon duty-leave events in one distraction-free workspace.',
    metric: 'Monday–Saturday academic grid',
    span: 'lg:col-span-1',
    icon: 'calendar',
  },
];

const INITIAL_COURSES: CourseAttendance[] = [
  { code: 'CS501', name: 'Database Management Systems', attended: 72, total: 98 },
  { code: 'CS502', name: 'Operating Systems', attended: 82, total: 100 },
  { code: 'CS503', name: 'Computer Networks', attended: 88, total: 100 },
  { code: 'CS504', name: 'Software Engineering', attended: 76, total: 96 },
  { code: 'MA501', name: 'Engineering Mathematics', attended: 90, total: 100 },
];

const QUERY_SAMPLES: QuerySample[] = [
  {
    id: 'clash',
    prompt: 'What is the DBMS exam date?',
    answer:
      'Conflicting notices detected for CS501 Database Management Systems: Exam_Timetable_Official.pdf lists 10 December 2026, while the newer Exam_Timetable_Revised.pdf lists 12 December 2026. Please verify the latest official schedule.',
    citationTitle: 'Exam_Timetable_Official.pdf vs Exam_Timetable_Revised.pdf',
    citationExcerpt:
      'Official notice states 10 Dec 2026 (matches exams.json); newer revised notice states 12 Dec 2026. Both notices are preserved for verification.',
  },
  {
    id: 'policy',
    prompt: 'What is the minimum attendance required?',
    answer:
      'The minimum attendance requirement is 75%. Currently CS501 Database Management Systems is at 73.47% (72/98), requiring 6 consecutive classes (78/104) to reach 75.00%.',
    citationTitle: 'Attendance_Policy.pdf · Page 1',
    citationExcerpt:
      'The minimum attendance requirement is 75%.',
  },
  {
    id: 'plan',
    prompt: 'Which assignments and events are coming up?',
    answer:
      'Immediate deadlines: SQL Query Optimization Report (CS501) due 30 Nov 2026 and Process Scheduling Worksheet (CS502) due 02 Dec 2026. Campus events include CodeSprint 2026 (05 Dec, Main Auditorium) and AI Project Showcase (18 Dec, Innovation Lab).',
    citationTitle: 'Assignment_Notice_01.pdf & Campus_Events_December.pdf',
    citationExcerpt:
      '4 assignments tracked across CS501–CS504 and 4 December campus events across Tech, Cultural, and Sports categories.',
  },
];

const AGENTS: AgentSpec[] = [
  {
    name: 'Policy & Regulation Agent',
    role: 'Interprets university attendance thresholds and academic circulars with exact page citations.',
    sampleQuery: 'What is the minimum attendance required?',
    sampleOutcome: 'Cites Attendance_Policy.pdf (Page 1): Minimum attendance requirement is 75%.',
  },
  {
    name: 'Schedule & Conflict Agent',
    role: 'Compares official examination timetables against newer revised notices to catch date changes.',
    sampleQuery: 'What is the DBMS exam date?',
    sampleOutcome:
      'Flags conflict: Exam_Timetable_Official.pdf (10 Dec 2026) vs newer Exam_Timetable_Revised.pdf (12 Dec 2026).',
  },
  {
    name: 'Study Orchestrator Agent',
    role: 'Synthesizes syllabus units, assignment due dates, and reminders into prioritized study blocks.',
    sampleQuery: 'Build a revision plan for CS501 DBMS.',
    sampleOutcome: 'Orders SQL Optimization Report (30 Nov) and DBMS normalization prep (07–09 Dec).',
  },
  {
    name: 'Attendance Telemetry Engine',
    role: 'Computes deterministic safe-skip counts and consecutive classes needed per subject.',
    sampleQuery: 'How many CS501 DBMS classes do I need for 75%?',
    sampleOutcome: 'Calculates exact requirement: 6 consecutive classes (72/98 = 73.47% to 78/104 = 75.00%).',
  },
];

const STARS = [
  { top: '10%', left: '14%', size: 2, delay: '0s', duration: '3.8s' },
  { top: '16%', left: '46%', size: 1.5, delay: '1.1s', duration: '4.4s' },
  { top: '12%', left: '80%', size: 2.5, delay: '0.5s', duration: '3.4s' },
  { top: '28%', left: '24%', size: 1.5, delay: '1.7s', duration: '4.8s' },
  { top: '34%', left: '90%', size: 2, delay: '0.3s', duration: '4.1s' },
  { top: '62%', left: '16%', size: 2, delay: '1.4s', duration: '4.2s' },
  { top: '76%', left: '38%', size: 1.5, delay: '0.8s', duration: '4.6s' },
  { top: '84%', left: '74%', size: 2.5, delay: '2.0s', duration: '3.7s' },
];

const PARTICLES = [
  { top: '24%', left: '56%', size: 3, delay: '0s', duration: '12s' },
  { top: '42%', left: '78%', size: 2.5, delay: '2.4s', duration: '14s' },
  { top: '66%', left: '62%', size: 3, delay: '1.3s', duration: '11s' },
  { top: '74%', left: '84%', size: 2, delay: '3.8s', duration: '13s' },
];

function computeAttendanceStatus(attended: number, total: number, threshold = 75) {
  const pct = total > 0 ? Math.round((attended / total) * 10000) / 100 : 100;
  const ratio = threshold / 100;

  if (pct < threshold) {
    const needed = Math.max(0, Math.ceil((ratio * total - attended) / (1 - ratio)));
    return { pct, status: 'Below 75%', tone: 'danger' as const, note: `Attend next ${needed} class${needed === 1 ? '' : 'es'}` };
  }

  const safeSkips = Math.max(0, Math.floor(attended / ratio - total));
  if (pct < threshold + 4) {
    return { pct, status: 'Near Threshold', tone: 'warning' as const, note: `${safeSkips} safe skip${safeSkips === 1 ? '' : 's'} left` };
  }

  return { pct, status: 'Healthy', tone: 'healthy' as const, note: `${safeSkips} safe skip${safeSkips === 1 ? '' : 's'} left` };
}

function renderFeatureIcon(kind: FeatureItem['icon']) {
  switch (kind) {
    case 'search':
      return <FileSearch className="w-5 h-5" aria-hidden="true" />;
    case 'cpu':
      return <Cpu className="w-5 h-5" aria-hidden="true" />;
    case 'chart':
      return <PieChart className="w-5 h-5" aria-hidden="true" />;
    case 'book':
      return <BookOpen className="w-5 h-5" aria-hidden="true" />;
    case 'calendar':
      return <Calendar className="w-5 h-5" aria-hidden="true" />;
  }
}

export const CampusOrbitDemo: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [courses, setCourses] = useState<CourseAttendance[]>(INITIAL_COURSES);
  const [selectedQueryId, setSelectedQueryId] = useState<string>(QUERY_SAMPLES[0].id);
  const [citationOpen, setCitationOpen] = useState(true);
  const [selectedAgentIdx, setSelectedAgentIdx] = useState(0);

  const activeQuery = QUERY_SAMPLES.find((q) => q.id === selectedQueryId) ?? QUERY_SAMPLES[0];
  const activeAgent = AGENTS[selectedAgentIdx];

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleMarkClass = (code: string, attendedDelta: number) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.code === code
          ? { ...c, attended: c.attended + attendedDelta, total: c.total + 1 }
          : c
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F0] text-[#171717]">
      {/* TOP BAR CONTRACT: 3 ZONES (Brand | 4 Links | 1 Primary CTA) */}
      <header className="sticky top-0 z-40 bg-[#0B0D10]/95 backdrop-blur-md text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect width="36" height="36" rx="9" fill="#0B0D10" stroke="#242933" />
              <circle cx="18" cy="18" r="9" stroke="#FF8A00" strokeWidth="1.8" />
              <ellipse
                cx="18"
                cy="18"
                rx="13.5"
                ry="5"
                transform="rotate(-24 18 18)"
                stroke="#FFFFFF"
                strokeOpacity="0.72"
                strokeWidth="1.3"
              />
              <circle cx="27.5" cy="13.5" r="2.2" fill="#FF8A00" />
            </svg>
            <span className="font-display text-[22px] font-semibold tracking-tight text-white leading-none">
              Campus<span className="italic text-[#FF8A00]">Orbit</span>
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-white/75"
          >
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('preview')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Live Sandbox
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('agents')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              AI Agents
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('architecture')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Architecture
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('preview')}
              className="hidden sm:inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#FF6A2A] text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Try Interactive Demo</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 rounded-lg border border-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#15181D] px-6 py-4 space-y-2">
            {[
              { id: 'features', label: 'Capabilities' },
              { id: 'preview', label: 'Live Sandbox' },
              { id: 'agents', label: 'AI Agents' },
              { id: 'architecture', label: 'Architecture' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="block w-full text-left py-2.5 text-sm font-medium text-white/85 hover:text-[#FF8A00] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* SECTION 1: CINEMATIC COSMIC HERO */}
        <section
          id="home"
          className="relative min-h-[640px] lg:min-h-[88vh] flex flex-col justify-between bg-[#0B0D10] text-white overflow-hidden"
        >
          {/* Animated Cosmic Earth, Orbital Rings, Nebula & Twinkling Stars */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden select-none"
          >
            <div
              className="absolute right-[-16%] sm:right-[-4%] top-[8%] w-[520px] h-[520px] sm:w-[740px] sm:h-[740px] rounded-full animate-nebula-drift"
              style={{
                background:
                  'radial-gradient(circle at 46% 44%, rgba(255, 138, 0, 0.14) 0%, rgba(244, 183, 64, 0.06) 36%, rgba(11, 13, 16, 0) 70%)',
              }}
            />

            {STARS.map((star, idx) => (
              <span
                key={idx}
                className="absolute rounded-full bg-white/80 animate-star-twinkle"
                style={{
                  top: star.top,
                  left: star.left,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  animationDelay: star.delay,
                  animationDuration: star.duration,
                }}
              />
            ))}

            {PARTICLES.map((p, idx) => (
              <span
                key={`p-${idx}`}
                className="absolute rounded-full bg-[#F4B740]/60 animate-particle-drift"
                style={{
                  top: p.top,
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                }}
              />
            ))}

            <div
              className="absolute right-[-12%] sm:right-[2%] lg:right-[6%] top-1/2 -translate-y-1/2 w-[360px] h-[360px] sm:w-[500px] sm:h-[500px] lg:w-[620px] lg:h-[620px] rounded-full animate-ambient-glow"
              style={{
                background:
                  'radial-gradient(circle at 38% 42%, rgba(255, 138, 0, 0.28) 0%, rgba(255, 106, 42, 0.12) 40%, rgba(11, 13, 16, 0) 72%)',
              }}
            />

            <div className="absolute right-[-18%] sm:right-[4%] lg:right-[8%] top-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] lg:w-[540px] lg:h-[540px] flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-white/10 animate-orbit-slow">
                <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,138,0,0.85)]" />
              </div>

              <div
                className="absolute inset-[10%] rounded-full border border-[#FF8A00]/25"
                style={{ transform: 'rotate(-22deg) scaleY(0.56)' }}
              >
                <div className="w-full h-full animate-orbit-medium relative">
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#F4B740] shadow-[0_0_10px_rgba(244,183,64,0.85)]" />
                </div>
              </div>

              <div
                className="absolute inset-[16%] rounded-full border border-white/15"
                style={{ transform: 'rotate(28deg) scaleY(0.46)' }}
              >
                <div className="w-full h-full animate-orbit-fast relative">
                  <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#FF6A2A]" />
                </div>
              </div>

              <div
                className="relative w-[210px] h-[210px] sm:w-[290px] sm:h-[290px] lg:w-[340px] lg:h-[340px] rounded-full overflow-hidden border border-[#FF8A00]/30 shadow-[0_0_60px_rgba(255,138,0,0.22)]"
                style={{
                  background:
                    'radial-gradient(circle at 28% 30%, #262A34 0%, #151820 55%, #0B0D10 100%)',
                }}
              >
                <div className="absolute inset-y-0 left-0 w-[200%] flex animate-earth-spin opacity-85">
                  {[0, 1].map((panel) => (
                    <svg
                      key={panel}
                      viewBox="0 0 400 400"
                      className="w-1/2 h-full shrink-0"
                      preserveAspectRatio="none"
                    >
                      <g stroke="rgba(255, 138, 0, 0.14)" strokeWidth="0.8" fill="none">
                        <line x1="0" y1="100" x2="400" y2="100" />
                        <line x1="0" y1="200" x2="400" y2="200" />
                        <line x1="0" y1="300" x2="400" y2="300" />
                        <line x1="100" y1="0" x2="100" y2="400" />
                        <line x1="200" y1="0" x2="200" y2="400" />
                        <line x1="300" y1="0" x2="300" y2="400" />
                      </g>
                      <g fill="rgba(255, 138, 0, 0.24)" stroke="rgba(255, 180, 80, 0.35)" strokeWidth="1">
                        <path d="M35,115 C58,92 108,88 128,118 C144,142 126,174 148,196 C162,210 142,248 118,242 C96,236 94,205 72,192 C48,178 18,140 35,115 Z" />
                        <path d="M192,98 C236,84 295,94 316,126 C332,150 318,186 286,196 C262,204 268,236 244,258 C222,278 194,264 196,232 C198,200 176,176 178,144 C180,118 176,104 192,98 Z" />
                        <path d="M294,236 C322,226 364,238 372,268 C380,294 352,318 322,310 C294,302 276,264 294,236 Z" />
                      </g>
                    </svg>
                  ))}
                </div>

                <div className="absolute inset-y-0 left-0 w-[200%] flex animate-cloud-spin opacity-25">
                  {[0, 1].map((panel) => (
                    <svg
                      key={panel}
                      viewBox="0 0 400 400"
                      className="w-1/2 h-full shrink-0"
                      preserveAspectRatio="none"
                    >
                      <g fill="rgba(255, 255, 255, 0.45)">
                        <ellipse cx="95" cy="120" rx="52" ry="8" />
                        <ellipse cx="265" cy="168" rx="64" ry="9" />
                        <ellipse cx="180" cy="245" rx="56" ry="7" />
                      </g>
                    </svg>
                  ))}
                </div>

                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 26% 32%, rgba(255, 180, 90, 0.14) 0%, rgba(11, 13, 16, 0.15) 42%, rgba(6, 7, 10, 0.88) 76%, rgba(4, 5, 7, 0.97) 100%)',
                    boxShadow:
                      'inset 10px 6px 26px rgba(255, 138, 0, 0.35), inset -28px -18px 48px rgba(0, 0, 0, 0.92)',
                  }}
                />
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/95 via-[#0B0D10]/75 to-transparent pointer-events-none"
          />

          <div className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 pt-10 flex items-center justify-between gap-4">
            <div className="text-eyebrow text-[#F4B740]">
              THE FUTURE OF YOUR ACADEMIC UNIVERSE
            </div>
            <div className="hidden sm:block text-meta text-white/60">
              Next.js App Router Showcase
            </div>
          </div>

          <div className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 my-auto py-14">
            <div className="max-w-2xl">
              <h1 className="heading-hero text-balance mb-6 animate-fade-slide-up">
                YOUR CAMPUS.
                <br />
                YOUR <span className="italic text-[#FF8A00]">UNIVERSE.</span>
              </h1>

              <p
                className="text-base sm:text-[17px] text-white/80 leading-relaxed max-w-xl mb-10 animate-fade-slide-up"
                style={{ animationDelay: '90ms' }}
              >
                Meet CampusOrbit — your intelligent academic companion. Manage your studies,
                understand college documents, track attendance thresholds, and experience a smarter
                campus journey from one editorial workspace.
              </p>

              <div
                className="flex flex-wrap items-center gap-4 animate-fade-slide-up"
                style={{ animationDelay: '170ms' }}
              >
                <button
                  type="button"
                  onClick={() => scrollToSection('preview')}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-3 rounded-lg bg-[#FF8A00] hover:bg-[#FF6A2A] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] shadow-[0_6px_22px_rgba(255,138,0,0.3)] text-sm font-medium text-white transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  <span>Launch Sandbox</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-lg border border-white/25 bg-white/[0.06] hover:bg-white/[0.12] hover:-translate-y-0.5 active:translate-y-0 text-sm font-medium text-white transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  Explore Capabilities
                </button>
              </div>
            </div>
          </div>

          <div className="relative z-10 max-w-6xl w-full mx-auto px-6 sm:px-10 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-white/10 pt-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/70">
              <span>One intelligent companion for your entire academic journey</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="text-[#F4B740]">Independent Next.js + React + TypeScript build</span>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="inline-flex items-center gap-2 text-xs font-medium text-white/80 hover:text-[#FF8A00] transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <span>Scroll to explore</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* SECTION 2: CORE CAPABILITIES BENTO GRID */}
        <section id="features" className="bg-[#F8F6F0] text-[#171717] py-24 px-6 sm:px-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 pb-8 border-b border-[#E6E2D8]">
              <div className="max-w-2xl">
                <div className="text-eyebrow text-[#FF8A00] mb-3">
                  Platform Capabilities
                </div>
                <h2 className="heading-section text-balance">
                  Every academic workflow, unified in one{' '}
                  <span className="italic text-[#FF8A00]">intelligent</span> workspace.
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#6B7280] max-w-md leading-relaxed">
                Built for high-stakes semester weeks where missing one revised circular or one
                attendance threshold costs an entire course.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {FEATURES.map((feat) => (
                <article
                  key={feat.num}
                  className={`group rounded-xl border border-[#E6E2D8] bg-white p-7 flex flex-col justify-between transition-all duration-200 hover:border-[#FF8A00]/65 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(23,23,23,0.06)] ${feat.span}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-5">
                      <span className="font-mono-tabular text-xs font-semibold text-[#6B7280]">
                        {feat.num}
                      </span>
                      <div className="w-10 h-10 rounded-lg bg-[#F8F6F0] border border-[#E6E2D8] flex items-center justify-center text-[#FF8A00] transition-transform duration-200 group-hover:scale-105">
                        {renderFeatureIcon(feat.icon)}
                      </div>
                    </div>
                    <h3 className="heading-card text-[#171717] mb-2.5">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-[#3F3F46] leading-relaxed">{feat.description}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E6E2D8] text-xs font-medium text-[#6B7280]">
                    {feat.metric}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: INTERACTIVE LIVE SANDBOX */}
        <section
          id="preview"
          className="bg-white text-[#171717] py-24 px-6 sm:px-10 border-t border-[#E6E2D8]"
        >
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <div className="text-eyebrow text-[#FF8A00] mb-3">
                  Interactive Next.js Preview
                </div>
                <h2 className="heading-section text-balance">
                  Test deterministic attendance math and{' '}
                  <span className="italic text-[#FF8A00]">citation-backed</span> retrieval.
                </h2>
              </div>
              <div className="text-xs text-[#6B7280] font-medium">
                Active Profile: <span className="text-[#171717]">Riya Sharma</span> (
                <span className="font-mono-tabular text-[#171717]">student1 · 1NT24CS084</span>) ·
                Computer Science · Semester 5
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Attendance Calculator Panel */}
              <div className="lg:col-span-6 rounded-xl border border-[#E6E2D8] bg-[#F8F6F0] p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div>
                      <h3 className="heading-card text-[#171717]">
                        Attendance Guard (75% Rule)
                      </h3>
                      <p className="text-meta text-[#6B7280] mt-0.5">
                        Click Attend or Skip to recalculate safe-skip margins live
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCourses(INITIAL_COURSES)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6E2D8] bg-white text-xs font-medium text-[#171717] hover:border-[#FF8A00] transition-colors shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {courses.map((course) => {
                      const calc = computeAttendanceStatus(course.attended, course.total, 75);
                      const barColor =
                        calc.tone === 'danger'
                          ? 'bg-[#E94F4F]'
                          : calc.tone === 'warning'
                          ? 'bg-[#F4B740]'
                          : 'bg-[#2E9B6B]';
                      const textColor =
                        calc.tone === 'danger'
                          ? 'text-[#E94F4F]'
                          : calc.tone === 'warning'
                          ? 'text-[#B45309]'
                          : 'text-[#2E9B6B]';

                      return (
                        <div
                          key={course.code}
                          className="rounded-lg border border-[#E6E2D8] bg-white p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="min-w-0">
                              <span className="font-mono-tabular text-xs font-semibold text-[#6B7280] mr-2">
                                {course.code}
                              </span>
                              <span className="font-display text-base font-semibold text-[#171717]">
                                {course.name}
                              </span>
                            </div>
                            <span className={`font-mono-tabular text-sm font-semibold ${textColor}`}>
                              {calc.pct.toFixed(2)}%
                            </span>
                          </div>

                          <div className="h-2 w-full rounded-full bg-[#E6E2D8] overflow-hidden mb-3">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                              style={{ width: `${Math.min(100, calc.pct)}%` }}
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="text-xs text-[#6B7280]">
                              <span className="font-mono-tabular text-[#171717] font-semibold">
                                {course.attended}/{course.total}
                              </span>{' '}
                              · <span className={textColor}>{calc.status}</span> · {calc.note}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleMarkClass(course.code, 1)}
                                className="px-3 py-1.5 rounded-md bg-[#2E9B6B] hover:opacity-90 text-white text-xs font-medium whitespace-nowrap cursor-pointer"
                              >
                                + Attend
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMarkClass(course.code, 0)}
                                className="px-3 py-1.5 rounded-md bg-[#E94F4F] hover:opacity-90 text-white text-xs font-medium whitespace-nowrap cursor-pointer"
                              >
                                + Skip
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Citation-Backed CampusOrbit Preview */}
              <div className="lg:col-span-6 rounded-xl border border-[#242933] bg-[#0B0D10] text-white p-6 flex flex-col justify-between">
                <div>
                  <div className="text-eyebrow text-[#F4B740] mb-1.5">
                    Document RAG Preview
                  </div>
                  <h3 className="heading-card text-white mb-4">
                    Select a campus question to inspect grounded output
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {QUERY_SAMPLES.map((sample) => {
                      const active = sample.id === selectedQueryId;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => setSelectedQueryId(sample.id)}
                          className={`text-left px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FF8A00] border-[#FF8A00] text-white'
                              : 'bg-[#15181D] border-[#242933] text-white/80 hover:border-white/30'
                          }`}
                        >
                          {sample.prompt}
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-lg border border-[#242933] bg-[#15181D] p-5 space-y-4">
                    <div className="text-xs text-white/60">
                      Prompt: <span className="text-white font-medium">{activeQuery.prompt}</span>
                    </div>
                    <p className="text-sm text-white/90 leading-relaxed">{activeQuery.answer}</p>

                    <div className="pt-3 border-t border-[#242933]">
                      <button
                        type="button"
                        onClick={() => setCitationOpen((v) => !v)}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#F4B740] hover:text-[#FF8A00] cursor-pointer"
                      >
                        <span>{activeQuery.citationTitle}</span>
                        {citationOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {citationOpen && (
                        <p className="mt-2.5 text-xs text-white/70 leading-relaxed">
                          “{activeQuery.citationExcerpt}”
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#242933] flex flex-wrap items-center justify-between gap-3 text-xs text-white/60">
                  <span>Rendered with Next.js App Router + React 19</span>
                  <span className="font-mono-tabular text-[#FF8A00]">USN 1NT24CS084</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: MULTI-AGENT ARCHITECTURE */}
        <section id="agents" className="bg-[#0B0D10] text-white py-24 px-6 sm:px-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-[#242933]">
              <div className="max-w-2xl">
                <div className="text-eyebrow text-[#F4B740] mb-3">
                  Multi-Agent Intelligence
                </div>
                <h2 className="heading-section text-balance">
                  Purpose-built agents that{' '}
                  <span className="italic text-[#FF8A00]">verify</span> instead of guessing.
                </h2>
              </div>
              <p className="text-sm text-white/75 max-w-md leading-relaxed">
                Select an agent to inspect how CampusOrbit separates circular retrieval from
                deterministic academic calculations.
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
                          ? 'bg-[#15181D] border-[#FF8A00] text-white'
                          : 'bg-[#111318] border-[#242933] text-white/75 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-lg font-semibold">{agent.name}</span>
                        <span className="font-mono-tabular text-xs text-[#FF8A00]">
                          0{index + 1}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 rounded-xl border border-[#242933] bg-[#15181D] p-7 flex flex-col justify-between">
                <div>
                  <div className="text-eyebrow text-[#F4B740] mb-2">
                    Active Agent Specification
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mb-3">
                    {activeAgent.name}
                  </h3>
                  <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6">
                    {activeAgent.role}
                  </p>

                  <div className="space-y-4 pt-5 border-t border-[#242933]">
                    <div>
                      <div className="text-xs font-medium text-white/60 mb-1">Sample Query</div>
                      <p className="text-sm font-medium text-white">“{activeAgent.sampleQuery}”</p>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-white/60 mb-1">Verified Outcome</div>
                      <p className="text-sm text-[#2E9B6B] font-semibold">
                        {activeAgent.sampleOutcome}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: NEXT.JS ARCHITECTURE SUMMARY */}
        <section id="architecture" className="bg-[#F8F6F0] text-[#171717] py-24 px-6 sm:px-10">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-eyebrow text-[#FF8A00] mb-3">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Independent Next.js Module</span>
              </div>
              <h2 className="heading-section text-balance mb-4">
                Built cleanly with Next.js App Router alongside the{' '}
                <span className="italic text-[#FF8A00]">core</span> workspace.
              </h2>
              <p className="text-base text-[#3F3F46] leading-relaxed">
                This standalone Next.js frontend uses App Router (<code>app/layout.tsx</code> and{' '}
                <code>app/page.tsx</code>), TypeScript, and Tailwind CSS inside{' '}
                <code>nextjs-version/</code> while keeping the primary React + Vite + Flask REST
                workspace intact.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E6E2D8] bg-white p-6">
                <div className="font-display text-2xl font-semibold text-[#171717] mb-1">App Router</div>
                <div className="text-xs font-medium text-[#6B7280]">
                  Server layout &amp; client interactivity
                </div>
              </div>
              <div className="rounded-xl border border-[#E6E2D8] bg-white p-6">
                <div className="font-display text-2xl font-semibold text-[#FF8A00] mb-1">TypeScript</div>
                <div className="text-xs font-medium text-[#6B7280]">
                  Strict typed models &amp; components
                </div>
              </div>
              <div className="rounded-xl border border-[#E6E2D8] bg-white p-6">
                <div className="font-display text-2xl font-semibold text-[#171717] mb-1">Tailwind v4</div>
                <div className="text-xs font-medium text-[#6B7280]">
                  Consistent CampusOrbit palette
                </div>
              </div>
              <div className="rounded-xl border border-[#E6E2D8] bg-white p-6">
                <div className="font-display text-2xl font-semibold text-[#2E9B6B] mb-1">Port 3001</div>
                <div className="text-xs font-medium text-[#6B7280]">
                  Runs independently from Vite
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER */}
      <footer className="bg-[#0B0D10] text-white border-t border-[#242933] py-12 px-6 sm:px-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="font-display text-[22px] font-semibold text-white">
              Campus<span className="italic text-[#FF8A00]">Orbit</span>
            </div>
            <p className="text-xs text-white/60">
              Your Campus. Your Universe. · Independent Next.js App Router Edition
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-white/75">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#FF8A00] transition-colors cursor-pointer"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('preview')}
              className="hover:text-[#FF8A00] transition-colors cursor-pointer"
            >
              Live Sandbox
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('agents')}
              className="hover:text-[#FF8A00] transition-colors cursor-pointer"
            >
              AI Agents
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('architecture')}
              className="hover:text-[#FF8A00] transition-colors cursor-pointer"
            >
              Architecture
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const CampusCopilotDemo = CampusOrbitDemo;

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PrimaryButton, SecondaryButton } from '../components/Button';
import { MOTION_EASE } from '../components/MotionPrimitives';
import { OrbitLoader } from '../components/OrbitLoader';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, StatusText } from '../components/UiPrimitives';
import { useApp } from '../context/AppContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { StudyTask } from '../types';

export const Planner: React.FC = () => {
  const {
    user,
    studyTasks,
    subjectGoals,
    examinations,
    assignments,
    toggleStudyTask,
    addStudyTasks,
    toggleAssignmentStatus,
    addToast,
  } = useApp();

  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [aiPrompt, setAiPrompt] = useState(
    'Generate a study plan for my upcoming DBMS examination.'
  );
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [generatedPreview, setGeneratedPreview] = useState<StudyTask[] | null>(null);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCourse, setNewTaskCourse] = useState('CS501');
  const [newTaskDay, setNewTaskDay] = useState('Saturday');

  const filteredTasks = useMemo(() => {
    if (taskFilter === 'pending') return studyTasks.filter((t) => !t.completed);
    if (taskFilter === 'completed') return studyTasks.filter((t) => t.completed);
    return studyTasks;
  }, [studyTasks, taskFilter]);

  const completedCount = studyTasks.filter((t) => t.completed).length;

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || generatingPlan) return;
    setGeneratingPlan(true);
    await new Promise((r) => setTimeout(r, 550));

    const q = aiPrompt.toLowerCase();
    const isOs = q.includes('os') || q.includes('operating');
    const code = isOs ? 'CS502' : 'CS501';
    const name = isOs ? 'Operating Systems' : 'Database Management Systems';

    const blocks: StudyTask[] = isOs
      ? [
          {
            id: `gen-${Date.now()}-1`,
            title: 'CPU Scheduling & Banker’s Deadlock Numericals',
            courseCode: 'CS502',
            courseName: name,
            day: 'Saturday',
            timeSlot: '02:00 PM – 03:30 PM',
            durationMinutes: 90,
            completed: false,
            priority: 'high',
          },
          {
            id: `gen-${Date.now()}-2`,
            title: 'Virtual Memory Page Replacement (LRU / Optimal) Drills',
            courseCode: 'CS502',
            courseName: name,
            day: 'Sunday',
            timeSlot: '10:30 AM – 12:00 PM',
            durationMinutes: 90,
            completed: false,
            priority: 'high',
          },
          {
            id: `gen-${Date.now()}-3`,
            title: 'Inode Structure & Disk Scheduling Timed Practice',
            courseCode: 'CS502',
            courseName: name,
            day: 'Tuesday',
            timeSlot: '06:00 PM – 07:30 PM',
            durationMinutes: 90,
            completed: false,
            priority: 'medium',
          },
        ]
      : [
          {
            id: `gen-${Date.now()}-1`,
            title: 'B+ Tree Insertion/Deletion & Cost Estimation Drills',
            courseCode: code,
            courseName: name,
            day: 'Saturday',
            timeSlot: '03:00 PM – 04:30 PM',
            durationMinutes: 90,
            completed: false,
            priority: 'high',
          },
          {
            id: `gen-${Date.now()}-2`,
            title: 'BCNF / 4NF Lossless Join & Dependency Preservation Set',
            courseCode: code,
            courseName: name,
            day: 'Sunday',
            timeSlot: '11:00 AM – 12:30 PM',
            durationMinutes: 90,
            completed: false,
            priority: 'high',
          },
          {
            id: `gen-${Date.now()}-3`,
            title: 'Strict 2PL, Conflict Serializability & ARIES Recovery Review',
            courseCode: code,
            courseName: name,
            day: 'Monday',
            timeSlot: '06:00 PM – 07:30 PM',
            durationMinutes: 90,
            completed: false,
            priority: 'medium',
          },
        ];

    setGeneratedPreview(blocks);
    setGeneratingPlan(false);
  };

  const handleApplyGeneratedPlan = () => {
    if (!generatedPreview) return;
    addStudyTasks(generatedPreview);
    setGeneratedPreview(null);
    addToast({
      type: 'success',
      title: 'Study schedule added',
      description: `${generatedPreview.length} study sessions added to your weekly planner.`,
    });
  };

  const handleAddCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const courseNames: Record<string, string> = {
      CS501: 'Database Management Systems',
      CS502: 'Operating Systems',
      CS503: 'Computer Networks',
      CS504: 'Machine Learning Foundations',
      CS505: 'Software Engineering',
    };
    addStudyTasks([
      {
        id: `tsk-${Date.now()}`,
        title: newTaskTitle.trim(),
        courseCode: newTaskCourse,
        courseName: courseNames[newTaskCourse] || 'Core Course',
        day: newTaskDay,
        timeSlot: '05:00 PM – 06:00 PM',
        durationMinutes: 60,
        completed: false,
        priority: 'medium',
      },
    ]);
    setNewTaskTitle('');
    addToast({ type: 'success', title: 'Study task added' });
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Study Planner"
        subtitle={`Study schedule & examination prep for USN ${user.usn}`}
      />

      {/* AI STUDY PLAN GENERATOR */}
      <section className="rounded-2xl bg-[#0B0D10] text-white border border-[#242933] p-6 sm:p-8 mb-8">
        <div className="flex items-center gap-2 text-eyebrow text-[#F4B740] mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
          <span>AI Study Plan Generator (Sample Preview)</span>
        </div>
        <h2 className="font-display text-2xl sm:text-[26px] font-semibold leading-tight mb-5">
          Turn an upcoming exam into structured revision blocks
        </h2>

        <form onSubmit={handleGeneratePlan} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            aria-label="Study plan generation prompt"
            placeholder="e.g., Generate a study plan for my upcoming DBMS examination."
            className="flex-1 min-h-[44px] px-4 py-2 rounded-lg border border-[#242933] bg-[#15181D] text-sm text-white placeholder:text-white/50 focus:border-[#FF8A00] focus:shadow-[0_0_0_3px_rgba(255,138,0,0.16)] focus:outline-none transition-all duration-150"
          />
          <PrimaryButton type="submit" size="lg" loading={generatingPlan}>
            Generate Plan
          </PrimaryButton>
        </form>

        <AnimatePresence>
          {generatingPlan && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4"
            >
              <OrbitLoader size="sm" label="Analyzing syllabus units and timetable gaps..." />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {generatedPreview && !generatingPlan && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              className="mt-5 pt-5 border-t border-[#242933]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <span className="text-xs font-semibold text-[#F4B740]">
                  Generated 3-Session Revision Schedule
                </span>
                <div className="flex items-center gap-2">
                  <SecondaryButton
                    size="sm"
                    onClick={() => setGeneratedPreview(null)}
                    className="!bg-[#15181D] !border-[#242933] !text-white hover:!bg-[#1E222A]"
                  >
                    Dismiss
                  </SecondaryButton>
                  <PrimaryButton size="sm" onClick={handleApplyGeneratedPlan}>
                    Add All to My Planner
                  </PrimaryButton>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {generatedPreview.map((blk, idx) => (
                  <motion.div
                    key={blk.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.05, ease: MOTION_EASE }}
                    className="rounded-lg border border-[#242933] bg-[#15181D] p-4"
                  >
                    <div className="text-xs text-[#FF8A00] font-semibold mb-1">
                      {blk.day} · {blk.timeSlot}
                    </div>
                    <div className="text-sm font-semibold text-white mb-1">{blk.title}</div>
                    <div className="text-xs text-white/65">
                      {blk.courseCode} · {blk.durationMinutes} mins
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-7">
        <section className="lg:col-span-7 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Weekly Study Schedule
              </h2>
              <p className="text-meta text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                {completedCount} of {studyTasks.length} study blocks completed
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F8F6F0] dark:bg-[#111318] self-start sm:self-auto">
              {(['all', 'pending', 'completed'] as const).map((filterKey) => {
                const active = taskFilter === filterKey;
                return (
                  <button
                    key={filterKey}
                    type="button"
                    onClick={() => setTaskFilter(filterKey)}
                    className={`relative px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                      active
                        ? 'text-[#171717] dark:text-white'
                        : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#171717] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="planner-filter-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#15181D] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{filterKey}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleAddCustomTask} className="flex flex-col sm:flex-row gap-2 mb-5">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a study task..."
              aria-label="New study task title"
              className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318] text-sm text-[#171717] dark:text-white placeholder:text-[#6B7280] focus:border-[#FF8A00] focus:outline-none"
            />
            <select
              value={newTaskCourse}
              onChange={(e) => setNewTaskCourse(e.target.value)}
              aria-label="Course code"
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318] text-xs font-medium text-[#171717] dark:text-white"
            >
              <option value="CS501">CS501</option>
              <option value="CS502">CS502</option>
              <option value="CS503">CS503</option>
              <option value="CS504">CS504</option>
              <option value="CS505">CS505</option>
            </select>
            <select
              value={newTaskDay}
              onChange={(e) => setNewTaskDay(e.target.value)}
              aria-label="Day of study task"
              className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318] text-xs font-medium text-[#171717] dark:text-white"
            >
              <option value="Today">Today</option>
              <option value="Saturday">Saturday</option>
              <option value="Sunday">Sunday</option>
              <option value="Monday">Monday</option>
            </select>
            <PrimaryButton type="submit" size="sm">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </PrimaryButton>
          </form>

          {filteredTasks.length === 0 ? (
            <EmptyState
              title="No tasks in this view"
              description="Switch tabs or add a new study session above."
            />
          ) : (
            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {filteredTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                    className="flex items-start justify-between gap-4 p-4 rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0]/70 dark:bg-[#111318] transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleStudyTask(task.id)}
                        aria-label={`Mark ${task.title} as ${task.completed ? 'pending' : 'completed'}`}
                        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-all duration-150 active:scale-90 cursor-pointer ${
                          task.completed
                            ? 'bg-[#2E9B6B] border-[#2E9B6B] text-white'
                            : 'border-[#D1D5DB] dark:border-[#3F3F46] hover:border-[#FF8A00]'
                        }`}
                      >
                        {task.completed && (
                          <motion.span
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </motion.span>
                        )}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold transition-colors ${
                            task.completed
                              ? 'line-through text-[#6B7280] dark:text-[#9CA3AF]'
                              : 'text-[#171717] dark:text-[#F8F6F0]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                          <span className="font-semibold text-[#FF8A00]">{task.courseCode}</span>
                          <span aria-hidden="true">·</span>
                          <span>{task.day}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{task.timeSlot}</span>
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs text-[#6B7280] dark:text-[#9CA3AF] shrink-0">
                      {task.durationMinutes}m
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
            <div className="flex items-center gap-2 mb-4">
              <CalendarClock className="w-4 h-4 text-[#FF8A00]" aria-hidden="true" />
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Examination Countdown
              </h2>
            </div>

            <div className="space-y-3">
              {examinations.map((exm, idx) => (
                <div
                  key={exm.id}
                  className={`p-3.5 rounded-lg border ${
                    idx === 0
                      ? 'border-[#FF8A00]/45 bg-[#FFFBF5] dark:bg-[#1A1612]'
                      : 'border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#171717] dark:text-[#F8F6F0]">
                      {exm.courseCode} · {exm.courseName}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-[#FF8A00] shrink-0">
                      {exm.daysRemaining} days
                    </span>
                  </div>
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    {exm.date} · {exm.time}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-[#FF8A00]" aria-hidden="true" />
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Subject-Wise Study Goals
              </h2>
            </div>
            <div className="space-y-4">
              {subjectGoals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.completedHours / goal.targetHours) * 100));
                return (
                  <div key={goal.id}>
                    <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
                      <span className="font-semibold text-[#171717] dark:text-[#F8F6F0]">
                        {goal.courseCode} · {goal.courseName}
                      </span>
                      <span className="font-mono-tabular text-[#6B7280] dark:text-[#9CA3AF]">
                        {goal.completedHours} / {goal.targetHours} hrs
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-sm bg-[#E6E2D8] dark:bg-[#242933] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.55, ease: MOTION_EASE }}
                        className="h-full bg-[#FF8A00]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* ASSIGNMENT DEADLINES LIST */}
      <section className="rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-[#FF8A00]" aria-hidden="true" />
          <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
            Assignment Deadlines
          </h2>
        </div>
        <div className="divide-y divide-[#E6E2D8] dark:divide-[#242933]">
          {assignments.map((asg) => (
            <div
              key={asg.id}
              className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggleAssignmentStatus(asg.id)}
                  aria-label={`Toggle ${asg.title}`}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-all duration-150 active:scale-90 cursor-pointer ${
                    asg.status === 'completed'
                      ? 'bg-[#2E9B6B] border-[#2E9B6B] text-white'
                      : 'border-[#D1D5DB] dark:border-[#3F3F46] hover:border-[#FF8A00]'
                  }`}
                >
                  {asg.status === 'completed' && (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
                <div>
                  <h3
                    className={`text-sm font-semibold transition-colors ${
                      asg.status === 'completed'
                        ? 'line-through text-[#6B7280] dark:text-[#9CA3AF]'
                        : 'text-[#171717] dark:text-[#F8F6F0]'
                    }`}
                  >
                    {asg.title}
                  </h3>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 leading-relaxed">
                    {asg.courseCode} · {asg.courseName} · {asg.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 pl-8 sm:pl-0 shrink-0">
                <span className="font-mono-tabular text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Due {asg.dueDate}
                </span>
                <StatusText
                  tone={
                    asg.status === 'completed'
                      ? 'success'
                      : asg.status === 'overdue'
                      ? 'danger'
                      : 'warning'
                  }
                  label={
                    asg.status === 'completed'
                      ? 'Completed'
                      : asg.status === 'overdue'
                      ? 'Overdue'
                      : 'Pending'
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
};

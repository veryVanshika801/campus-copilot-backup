import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  PieChart,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PrimaryButton } from '../components/Button';
import {
  FadeSlideUp,
  MOTION_EASE,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { StatCard } from '../components/StatCard';
import { SkeletonLoader, StatusText } from '../components/UiPrimitives';
import { useApp } from '../context/AppContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { dashboardService } from '../services/dashboardService';
import { evaluateOverallAttendance, evaluateSubjectAttendance } from '../utils/attendance';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    settings,
    assignments,
    examinations,
    attendance,
    timetable,
    events,
    notifications,
    studyTasks,
    toggleAssignmentStatus,
    unreadCount,
  } = useApp();

  const [hydrating, setHydrating] = useState(true);

  useEffect(() => {
    let active = true;
    dashboardService
      .fetchDashboardSummary()
      .finally(() => {
        setTimeout(() => {
          if (active) setHydrating(false);
        }, 180);
      });
    return () => {
      active = false;
    };
  }, []);

  const firstName = user.name.split(' ')[0] || 'User';
  const overall = evaluateOverallAttendance(attendance, settings.attendanceThreshold);

  const pendingAssignments = assignments.filter((a) => a.status !== 'completed');
  const overdueAssignments = assignments.filter((a) => a.status === 'overdue');
  const todayClasses = timetable.filter((slot) => slot.day === 'Friday' && slot.type !== 'Free');
  const completedStudyTasks = studyTasks.filter((t) => t.completed).length;
  const studyCompletionPct =
    studyTasks.length > 0 ? Math.round((completedStudyTasks / studyTasks.length) * 100) : 0;

  const belowThresholdSubjects = attendance
    .map((s) => ({
      ...s,
      metrics: evaluateSubjectAttendance(s, settings.attendanceThreshold),
    }))
    .filter((s) => s.metrics.status === 'critical');

  const chartData = attendance.map((s) => {
    const metrics = evaluateSubjectAttendance(s, settings.attendanceThreshold);
    return {
      code: s.courseCode,
      subject: s.courseName,
      percentage: metrics.percentage,
      status: metrics.status,
    };
  });

  const barColorForStatus = (status: 'healthy' | 'approaching' | 'critical') => {
    if (status === 'healthy') return '#2E9B6B';
    if (status === 'approaching') return '#F4B740';
    return '#E94F4F';
  };

  return (
    <DashboardLayout>
      <PageHeader
        title={`Good morning, ${firstName}.`}
        subtitle={`USN ${user.usn} · ${user.department} · ${user.semester} · Friday, Nov 27, 2026`}
      />

      {/* COMPACT AI DAILY BRIEFING */}
      <FadeSlideUp>
        <section
          aria-labelledby="daily-briefing-heading"
          className="relative overflow-hidden rounded-2xl bg-[#0B0D10] text-white border border-[#242933] p-6 sm:p-8 mb-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full opacity-40"
            style={{
              background:
                'radial-gradient(circle, rgba(255,138,0,0.22) 0%, rgba(11,13,16,0) 70%)',
            }}
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-eyebrow text-[#F4B740]">
                <Sparkles className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
                <span>Daily Briefing · USN {user.usn}</span>
              </div>
              <h2
                id="daily-briefing-heading"
                className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-balance leading-[1.2]"
              >
                {overdueAssignments.length > 0
                  ? `${overdueAssignments.length} overdue lab, ${belowThresholdSubjects.length} attendance warning, and ${todayClasses.length} classes scheduled today.`
                  : `All systems nominal: ${pendingAssignments.length} active assignments and ${todayClasses.length} classes scheduled today.`}
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                Next examination:{' '}
                <strong className="font-semibold text-white">{examinations[0]?.courseCode}</strong>{' '}
                in {examinations[0]?.daysRemaining} days ({examinations[0]?.date}) · {unreadCount}{' '}
                unread campus alerts.
              </p>
            </div>

            <div className="shrink-0">
              <PrimaryButton size="lg" onClick={() => navigate('/chat')}>
                <span>Ask CampusOrbit</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PrimaryButton>
            </div>
          </div>
        </section>
      </FadeSlideUp>

      {/* 4 MEANINGFUL KPI CARDS */}
      <section aria-label="Academic key metrics" className="mb-7">
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StaggerItem>
            <StatCard
              title="Pending Assignments"
              value={pendingAssignments.length}
              animatedNumber={pendingAssignments.length}
              subtitle={
                overdueAssignments.length > 0
                  ? `${overdueAssignments.length} overdue · ${pendingAssignments.length - overdueAssignments.length} upcoming`
                  : 'All due dates ahead'
              }
              icon={BookCheck}
              tone={overdueAssignments.length > 0 ? 'red' : 'orange'}
              onClick={() => navigate('/planner')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Upcoming Exams"
              value={examinations.length}
              animatedNumber={examinations.length}
              subtitle={`Starts ${examinations[0]?.date} (${examinations[0]?.courseCode})`}
              icon={GraduationCap}
              tone="amber"
              onClick={() => navigate('/planner')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Overall Attendance"
              value={`${overall.percentage}%`}
              animatedNumber={overall.percentage}
              animatedDecimals={1}
              animatedSuffix="%"
              subtitle={`${overall.totalAttended}/${overall.totalClasses} classes · ${overall.statusLabel}`}
              icon={PieChart}
              tone={
                overall.status === 'healthy'
                  ? 'green'
                  : overall.status === 'approaching'
                  ? 'amber'
                  : 'red'
              }
              onClick={() => navigate('/attendance')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              title="Campus Events"
              value={events.length}
              animatedNumber={events.length}
              subtitle={`${events.filter((e) => e.registered).length} registered · OrbitHack Dec 04`}
              icon={CalendarDays}
              tone="orange"
              onClick={() => navigate('/events')}
            />
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* ATTENDANCE SUMMARY + UPCOMING CLASSES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-7">
        <section className="lg:col-span-7 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Attendance Summary
              </h2>
              <p className="text-meta text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                USN {user.usn} · Dashed threshold at {settings.attendanceThreshold}%
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/attendance')}
              className="text-xs font-medium text-[#FF8A00] hover:text-[#FF6A2A] hover:underline whitespace-nowrap cursor-pointer"
            >
              Open calculator
            </button>
          </div>

          <AnimatePresence mode="wait">
            {hydrating ? (
              <motion.div
                key="chart-skeleton"
                initial={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <SkeletonLoader rows={5} />
              </motion.div>
            ) : (
              <motion.div
                key="chart-content"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: MOTION_EASE }}
                className="h-64 w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6E2D8" vertical={false} />
                    <XAxis
                      dataKey="code"
                      tick={{ fill: '#6B7280', fontSize: 12 }}
                      axisLine={{ stroke: '#E6E2D8' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: '#6B7280', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      unit="%"
                    />
                    <Tooltip
                      formatter={(value) => [`${value ?? 0}%`, 'Attendance']}
                      contentStyle={{
                        backgroundColor: '#0B0D10',
                        borderColor: '#242933',
                        borderRadius: '8px',
                        color: '#FFFFFF',
                        fontSize: '12px',
                      }}
                    />
                    <ReferenceLine
                      y={settings.attendanceThreshold}
                      stroke="#171717"
                      strokeDasharray="4 4"
                    />
                    <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={42}>
                      {chartData.map((entry) => (
                        <Cell key={entry.code} fill={barColorForStatus(entry.status)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Upcoming Classes
              </h2>
              <p className="text-meta text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                Today (Friday) · {todayClasses.length} academic sessions
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/timetable')}
              className="text-xs font-semibold text-[#FF8A00] hover:text-[#FF6A2A] hover:underline whitespace-nowrap cursor-pointer"
            >
              Full timetable
            </button>
          </div>

          <AnimatePresence mode="wait">
            {hydrating ? (
              <motion.div
                key="classes-skeleton"
                initial={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <SkeletonLoader rows={4} />
              </motion.div>
            ) : (
              <motion.div
                key="classes-content"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: MOTION_EASE }}
                className="space-y-3"
              >
                {todayClasses.map((slot, index) => {
                  const isCurrent = index === 1;
                  return (
                    <div
                      key={slot.id}
                      className={`flex items-center justify-between gap-4 p-3.5 rounded-lg border transition-all duration-150 hover:-translate-y-0.5 ${
                        isCurrent
                          ? 'border-[#FF8A00] bg-[#FFF8F0] dark:bg-[#1E1812] shadow-[0_4px_16px_rgba(255,138,0,0.08)]'
                          : 'border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                          <span className="font-mono-tabular font-semibold text-[#171717] dark:text-[#F8F6F0]">
                            {slot.startTime}–{slot.endTime}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{slot.room}</span>
                          {isCurrent && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#FF8A00]">Active</span>
                            </>
                          )}
                        </div>
                        <div className="text-sm font-semibold text-[#171717] dark:text-[#F8F6F0] truncate">
                          {slot.courseCode} · {slot.courseName}
                        </div>
                        <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                          {slot.faculty} · {slot.type}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      {/* ASSIGNMENTS + EXAMS & STUDY PROGRESS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-7">
        <section className="lg:col-span-6 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
              Pending Assignments
            </h2>
            <button
              type="button"
              onClick={() => navigate('/planner')}
              className="text-xs font-medium text-[#FF8A00] hover:underline cursor-pointer"
            >
              Manage all
            </button>
          </div>

          <div className="divide-y divide-[#E6E2D8] dark:divide-[#242933]">
            {assignments.slice(0, 4).map((asg) => (
              <div
                key={asg.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleAssignmentStatus(asg.id)}
                    aria-label={`Toggle completion for ${asg.title}`}
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-all duration-150 active:scale-90 cursor-pointer ${
                      asg.status === 'completed'
                        ? 'bg-[#2E9B6B] border-[#2E9B6B] text-white'
                        : 'border-[#D1D5DB] dark:border-[#3F3F46] hover:border-[#FF8A00]'
                    }`}
                  >
                    {asg.status === 'completed' && (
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
                      className={`text-sm font-semibold truncate transition-colors ${
                        asg.status === 'completed'
                          ? 'line-through text-[#6B7280] dark:text-[#9CA3AF]'
                          : 'text-[#171717] dark:text-[#F8F6F0]'
                      }`}
                    >
                      {asg.title}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                      {asg.courseCode} · Due {asg.dueDate}
                    </p>
                  </div>
                </div>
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
            ))}
          </div>
        </section>

        <div className="lg:col-span-6 space-y-6">
          <section className="rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Upcoming Exams &amp; Deadlines
              </h2>
              <span className="text-meta text-[#6B7280] dark:text-[#9CA3AF]">Odd Sem 2026</span>
            </div>

            <div className="space-y-3">
              {examinations.slice(0, 3).map((exm, idx) => (
                <div
                  key={exm.id}
                  className={`flex items-center justify-between gap-4 p-3.5 rounded-lg border transition-colors ${
                    idx === 0
                      ? 'bg-[#FFFBF5] dark:bg-[#1A1612] border-[#FF8A00]/45'
                      : 'bg-[#F8F6F0] dark:bg-[#111318] border-[#E6E2D8] dark:border-[#242933]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#171717] dark:text-[#F8F6F0] truncate">
                      {exm.courseCode} · {exm.courseName}
                    </div>
                    <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                      {exm.date} · {exm.venue}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-tabular text-sm font-semibold text-[#FF8A00]">
                      {exm.daysRemaining}d
                    </div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Seat {exm.seatNumber}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Study Progress
              </h2>
              <span className="font-mono-tabular text-sm font-semibold text-[#2E9B6B]">
                {studyCompletionPct}%
              </span>
            </div>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-3.5">
              {completedStudyTasks} of {studyTasks.length} scheduled study blocks completed
            </p>
            <div className="w-full h-2.5 rounded-sm bg-[#E6E2D8] dark:bg-[#242933] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${studyCompletionPct}%` }}
                transition={{ duration: 0.6, ease: MOTION_EASE }}
                className="h-full bg-[#2E9B6B]"
              />
            </div>
          </section>
        </div>
      </div>

      {/* RECENT NOTIFICATIONS + RELEVANT CAMPUS EVENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
              Recent Notifications
            </h2>
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="text-xs font-medium text-[#FF8A00] hover:underline cursor-pointer"
            >
              View center
            </button>
          </div>
          <div className="space-y-3">
            {notifications.slice(0, 3).map((ntf) => (
              <button
                key={ntf.id}
                type="button"
                onClick={() => navigate(ntf.actionRoute || '/notifications')}
                className="w-full text-left p-4 rounded-lg border border-[#E6E2D8] dark:border-[#242933] hover:border-[#FF8A00]/65 hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#171717] dark:text-[#F8F6F0]">
                    {ntf.category === 'Conflict' || ntf.category === 'Attendance' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-[#E94F4F]" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
                    )}
                    {ntf.category}
                  </span>
                  <span>{ntf.timestamp}</span>
                </div>
                <p className="text-sm font-semibold text-[#171717] dark:text-[#F8F6F0]">
                  {ntf.title}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1 line-clamp-2 leading-relaxed">
                  {ntf.message}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
              Relevant Campus Events
            </h2>
            <button
              type="button"
              onClick={() => navigate('/events')}
              className="text-xs font-medium text-[#FF8A00] hover:underline cursor-pointer"
            >
              Explore events
            </button>
          </div>
          <div className="space-y-3">
            {events.slice(0, 3).map((evt) => (
              <div
                key={evt.id}
                className="flex items-center gap-4 p-3.5 rounded-lg border border-[#E6E2D8] dark:border-[#242933] hover:border-[#FF8A00]/45 transition-colors"
              >
                <SafeImage
                  src={evt.imageUrl}
                  alt={evt.title}
                  className="w-20 h-16 rounded-md object-cover shrink-0"
                  fallbackLabel={evt.category}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    {evt.category} · {evt.date}
                  </div>
                  <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F8F6F0] truncate mt-0.5">
                    {evt.title}
                  </h3>
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 truncate">
                    {evt.venue}
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold shrink-0 ${
                    evt.registered ? 'text-[#2E9B6B]' : 'text-[#FF8A00]'
                  }`}
                >
                  {evt.registered ? 'Registered' : `${evt.seatsLeft} seats`}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

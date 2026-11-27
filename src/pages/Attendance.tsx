import React, { useState } from 'react';
import { HelpCircle, Minus, Plus, RotateCcw } from 'lucide-react';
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
import { SecondaryButton } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { AttendanceProgressBar, StatusText } from '../components/UiPrimitives';
import { useApp } from '../context/AppContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import {
  evaluateOverallAttendance,
  evaluateSubjectAttendance,
} from '../utils/attendance';

export const Attendance: React.FC = () => {
  const { user, attendance, settings, updateSettings, adjustSubjectAttendance, resetDemoData } =
    useApp();

  const [thresholdInput, setThresholdInput] = useState(settings.attendanceThreshold);

  const handleThresholdChange = (val: number) => {
    setThresholdInput(val);
    updateSettings({ attendanceThreshold: val });
  };

  const overall = evaluateOverallAttendance(attendance, thresholdInput);

  const chartData = attendance.map((sub) => {
    const metrics = evaluateSubjectAttendance(sub, thresholdInput);
    return {
      code: sub.courseCode,
      name: sub.courseName,
      percentage: metrics.percentage,
      status: metrics.status,
    };
  });

  const barFill = (status: 'healthy' | 'approaching' | 'critical') =>
    status === 'healthy' ? '#2E9B6B' : status === 'approaching' ? '#F4B740' : '#E94F4F';

  return (
    <DashboardLayout>
      <PageHeader
        title="Attendance Analytics"
        subtitle={`Academic attendance records for USN ${user.usn} · Demo simulation mode until Flask sync`}
        action={
          <SecondaryButton size="sm" onClick={resetDemoData}>
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Demo Counts</span>
          </SecondaryButton>
        }
      />

      {/* OVERALL ATTENDANCE + SUBJECT CHART */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-7">
        <section className="lg:col-span-5 rounded-xl bg-[#0F1115] text-white border border-[#232730] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#F4B740]">
                USN {user.usn} · Overall Standing
              </span>
              <StatusText
                tone={
                  overall.status === 'healthy'
                    ? 'success'
                    : overall.status === 'approaching'
                    ? 'warning'
                    : 'danger'
                }
                label={overall.statusLabel}
              />
            </div>

            <div className="flex items-baseline gap-3 mb-2">
              <span className="font-display text-5xl font-extrabold tabular-nums">
                {overall.percentage}%
              </span>
              <span className="font-mono-tabular text-sm text-white/70">
                ({overall.totalAttended} / {overall.totalClasses} classes)
              </span>
            </div>

            <p className="text-xs text-white/75 leading-relaxed mb-6">
              {overall.classesNeeded > 0
                ? `Attend ${overall.classesNeeded} consecutive classes overall to reach the ${thresholdInput}% requirement.`
                : `Aggregate safe-skip allowance: ${overall.safeSkips} classes before falling below ${thresholdInput}%.`}
            </p>
          </div>

          <div className="pt-4 border-t border-[#232730]">
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="text-white/75">Required Attendance Threshold</span>
              <span className="font-mono-tabular font-bold text-[#FF8A00]">{thresholdInput}%</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[70, 75, 80, 85].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleThresholdChange(pct)}
                  className={`flex-1 py-2 rounded-md font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${
                    thresholdInput === pct
                      ? 'bg-[#FF8A00] text-white'
                      : 'bg-[#171A21] border border-[#232730] text-white/75 hover:text-white'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-xl border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F8F8F6]">
                Subject-Wise Comparison
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                Healthy ≥ {thresholdInput + 5}% · Near Threshold {thresholdInput}–
                {thresholdInput + 4.9}% · Below Required &lt; {thresholdInput}%
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E7E2" vertical={false} />
                <XAxis dataKey="code" tick={{ fill: '#6B7280', fontSize: 12 }} tickLine={false} />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${value ?? 0}%`, 'Attendance']}
                  contentStyle={{
                    backgroundColor: '#0F1115',
                    borderColor: '#232730',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine y={thresholdInput} stroke="#111827" strokeDasharray="4 4" />
                <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={46}>
                  {chartData.map((entry) => (
                    <Cell key={entry.code} fill={barFill(entry.status)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* SUBJECT CARDS WITH SKIP-CLASS CALCULATOR & DISTINCT ACTIONS */}
      <section
        aria-label="Subject-wise attendance details"
        className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-7"
      >
        {attendance.map((sub) => {
          const metrics = evaluateSubjectAttendance(sub, thresholdInput);
          const tone =
            metrics.status === 'healthy'
              ? 'success'
              : metrics.status === 'approaching'
              ? 'warning'
              : 'danger';

          return (
            <article
              key={sub.id}
              className="rounded-xl border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] p-6"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#FF8A00] mb-1">
                    {sub.courseCode} · {sub.faculty}
                  </div>
                  <h3 className="font-display text-base font-bold text-[#111827] dark:text-[#F8F8F6] truncate">
                    {sub.courseName}
                  </h3>
                </div>
                <StatusText tone={tone} label={metrics.statusLabel} />
              </div>

              <div className="flex items-baseline justify-between gap-4 mb-3">
                <span className="font-display text-3xl font-bold tabular-nums text-[#111827] dark:text-[#F8F8F6]">
                  {metrics.percentage}%
                </span>
                <span className="font-mono-tabular text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  {sub.attended} attended / {sub.total} total classes
                </span>
              </div>

              <AttendanceProgressBar
                percentage={metrics.percentage}
                status={metrics.status}
                threshold={thresholdInput}
              />

              <div className="mt-5 pt-4 border-t border-[#E7E7E2] dark:border-[#232730] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs">
                  {metrics.classesNeeded > 0 ? (
                    <span className="font-semibold text-[#E94F4F]">
                      Need {metrics.classesNeeded} consecutive classes to reach {thresholdInput}%
                    </span>
                  ) : (
                    <span className="font-semibold text-[#2E9B6B]">
                      Can safely skip {metrics.safeSkips}{' '}
                      {metrics.safeSkips === 1 ? 'class' : 'classes'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => adjustSubjectAttendance(sub.id, 1, 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E9B6B]/12 border border-[#2E9B6B]/40 text-xs font-semibold text-[#2E9B6B] hover:bg-[#2E9B6B]/20 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Attend</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustSubjectAttendance(sub.id, 0, 1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E94F4F]/12 border border-[#E94F4F]/40 text-xs font-semibold text-[#E94F4F] hover:bg-[#E94F4F]/20 transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Skip</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* TRANSPARENT CALCULATION EXPLANATION */}
      <section className="rounded-xl border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] p-6">
        <div className="flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-[#FF8A00] mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8F8F6] mb-1.5">
              How Attendance &amp; Safe-Skip Calculations Work
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
              Every percentage, recovery target, and safe-skip allowance is calculated locally in
              JavaScript from your attended and total class counts: Safe skips equal{' '}
              <code className="font-mono text-[#111827] dark:text-white">
                floor(attended / threshold - total)
              </code>
              , while consecutive classes needed equal{' '}
              <code className="font-mono text-[#111827] dark:text-white">
                ceil((threshold * total - attended) / (1 - threshold))
              </code>
              . Changes made with Attend/Skip buttons update local demo state until connected to
              your Flask backend.
            </p>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
};

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, User } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { TimetableSlot, Weekday } from '../types';

const WEEKDAYS: Weekday[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const COLOR_STYLES: Record<TimetableSlot['colorKey'], string> = {
  orange: 'border-[#FF8A00]/35 bg-[#FFF9F2] dark:bg-[#1C1611]',
  amber: 'border-[#F4B740]/40 bg-[#FFFDF5] dark:bg-[#1A1811]',
  green: 'border-[#2E9B6B]/35 bg-[#F4FBF7] dark:bg-[#111C17]',
  red: 'border-[#E94F4F]/35 bg-[#FFF6F6] dark:bg-[#1C1214]',
  neutral: 'border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318]',
};

export const Timetable: React.FC = () => {
  const { timetable, user } = useApp();
  const [viewMode, setViewMode] = useState<'week' | 'day'>('week');
  const [selectedDay, setSelectedDay] = useState<Weekday>('Friday');
  const [weekOffset, setWeekOffset] = useState(0);

  const currentDayIdx = WEEKDAYS.indexOf(selectedDay);
  const weekLabel =
    weekOffset === 0
      ? 'Current Week (Nov 23 – Nov 28, 2026)'
      : weekOffset > 0
      ? `Upcoming Week (+${weekOffset})`
      : `Previous Week (${weekOffset})`;

  const shiftDay = (dir: -1 | 1) => {
    const nextIdx = (currentDayIdx + dir + WEEKDAYS.length) % WEEKDAYS.length;
    setSelectedDay(WEEKDAYS[nextIdx]);
  };

  const renderSlotCard = (slot: TimetableSlot) => {
    const isCurrentClass =
      weekOffset === 0 && slot.day === 'Friday' && slot.startTime === '10:00';
    const isFree = slot.type === 'Free';

    return (
      <div
        key={slot.id}
        className={`rounded-xl border p-4 min-h-[126px] flex flex-col justify-between transition-colors ${
          isCurrentClass
            ? 'border-[#FF8A00] ring-1 ring-[#FF8A00]/40 bg-[#FFF5EB] dark:bg-[#22170F]'
            : isFree
            ? 'border-dashed border-[#D1D5DB] dark:border-[#2E3440] bg-[#F8F6F0]/60 dark:bg-transparent'
            : COLOR_STYLES[slot.colorKey]
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] mb-1.5">
            <span className="font-mono-tabular font-semibold text-[#171717] dark:text-[#F8F6F0]">
              {slot.startTime} – {slot.endTime}
            </span>
            {isCurrentClass ? (
              <span className="font-semibold text-[#FF8A00]">Active Now</span>
            ) : (
              <span className="text-[#6B7280] dark:text-[#9CA3AF]">{slot.type}</span>
            )}
          </div>

          <div className="font-display text-base font-semibold text-[#171717] dark:text-[#F8F6F0] leading-snug">
            {slot.courseCode === 'FREE'
              ? slot.courseName
              : `${slot.courseCode} · ${slot.courseName}`}
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.06] space-y-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#FF8A00]" aria-hidden="true" />
            <span className="truncate">{slot.room}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{slot.faculty}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Weekly Timetable"
        subtitle={`Schedule for USN ${user.usn} (${user.semester}) · Monday through Saturday`}
      />

      {/* CONTROLS TOOLBAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-4">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => (viewMode === 'week' ? setWeekOffset((w) => w - 1) : shiftDay(-1))}
            aria-label={viewMode === 'week' ? 'Previous week' : 'Previous day'}
            className="w-9 h-9 rounded-lg border border-[#E6E2D8] dark:border-[#242933] flex items-center justify-center hover:border-[#FF8A00] shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <div className="px-2 min-w-0">
            <div className="font-display text-base font-semibold text-[#171717] dark:text-[#F8F6F0] truncate">
              {viewMode === 'week' ? weekLabel : `${selectedDay} Schedule`}
            </div>
          </div>
          <button
            type="button"
            onClick={() => (viewMode === 'week' ? setWeekOffset((w) => w + 1) : shiftDay(1))}
            aria-label={viewMode === 'week' ? 'Next week' : 'Next day'}
            className="w-9 h-9 rounded-lg border border-[#E6E2D8] dark:border-[#242933] flex items-center justify-center hover:border-[#FF8A00] shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
          {weekOffset !== 0 && (
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              className="text-xs font-medium text-[#FF8A00] hover:underline ml-1 shrink-0 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
          {viewMode === 'day' && (
            <div className="flex items-center gap-1 overflow-x-auto max-w-full">
              {WEEKDAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedDay === day
                      ? 'bg-[#FF8A00] text-white'
                      : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#171717] dark:hover:text-white'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F8F6F0] dark:bg-[#111318] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                viewMode === 'week'
                  ? 'bg-white dark:bg-[#15181D] text-[#171717] dark:text-white shadow-sm'
                  : 'text-[#6B7280] dark:text-[#9CA3AF]'
              }`}
            >
              Week View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                viewMode === 'day'
                  ? 'bg-white dark:bg-[#15181D] text-[#171717] dark:text-white shadow-sm'
                  : 'text-[#6B7280] dark:text-[#9CA3AF]'
              }`}
            >
              Day View
            </button>
          </div>
        </div>
      </div>

      {/* TIMETABLE GRID */}
      {viewMode === 'week' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {WEEKDAYS.map((day) => {
            const slots = timetable.filter((s) => s.day === day);
            const isToday = weekOffset === 0 && day === 'Friday';

            return (
              <section
                key={day}
                className={`rounded-xl border p-5 bg-white dark:bg-[#15181D] ${
                  isToday
                    ? 'border-[#FF8A00]'
                    : 'border-[#E6E2D8] dark:border-[#242933]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#E6E2D8] dark:border-[#242933]">
                  <h2 className="font-display text-xl font-semibold text-[#171717] dark:text-[#F8F6F0]">
                    {day}
                  </h2>
                  <span
                    className={`text-xs font-medium ${
                      isToday ? 'text-[#FF8A00]' : 'text-[#6B7280] dark:text-[#9CA3AF]'
                    }`}
                  >
                    {isToday ? `Today · ${slots.length} slots` : `${slots.length} slots`}
                  </span>
                </div>
                <div className="space-y-3.5">{slots.map(renderSlotCard)}</div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="max-w-2xl rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <div className="space-y-3.5">
            {timetable.filter((s) => s.day === selectedDay).map(renderSlotCard)}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

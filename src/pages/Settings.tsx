import React, { useState } from 'react';
import { LogOut, Moon, RotateCcw, Server, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PrimaryButton, SecondaryButton } from '../components/Button';
import { ConfirmationDialog } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { useApp } from '../context/AppContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { API_CONFIG } from '../services/api';

export const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { user, settings, updateSettings, logout, resetDemoData, addToast } = useApp();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const toggleSetting = (
    key:
      | 'emailAlerts'
      | 'attendanceWarnings'
      | 'examReminders'
      | 'eventDigests'
      | 'reducedMotion'
      | 'highContrast'
  ) => {
    updateSettings({ [key]: !settings[key] });
    addToast({ type: 'success', title: 'Preference updated' });
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Settings"
        subtitle={`Preferences for USN ${user.usn} · Theme, notifications, accessibility, and Flask backend status`}
      />

      <div className="max-w-3xl space-y-6">
        <section className="rounded-xl border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] p-6">
          <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F8F8F6] mb-1">
            Appearance &amp; Theme
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-5">
            Switch between the clean off-white workspace and cosmic dark mode.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                settings.theme === 'light'
                  ? 'border-[#FF8A00] bg-[#FFF8F0]'
                  : 'border-[#E7E7E2] dark:border-[#232730]'
              }`}
            >
              <Sun className="w-5 h-5 text-[#FF8A00] shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-[#111827] dark:text-white">
                  Light Mode
                </div>
                <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  High-contrast off-white surfaces
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                settings.theme === 'dark'
                  ? 'border-[#FF8A00] bg-[#1C1712]'
                  : 'border-[#E7E7E2] dark:border-[#232730]'
              }`}
            >
              <Moon className="w-5 h-5 text-[#F4B740] shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-[#111827] dark:text-white">
                  Dark Mode
                </div>
                <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Deep charcoal surfaces with warm accents
                </div>
              </div>
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] p-6">
          <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F8F8F6] mb-4">
            Notification Preferences
          </h2>
          <div className="divide-y divide-[#E7E7E2] dark:divide-[#232730]">
            {[
              {
                key: 'attendanceWarnings' as const,
                title: 'Attendance threshold alerts',
                desc: 'Warn immediately when any course drops below required percentage.',
              },
              {
                key: 'examReminders' as const,
                title: 'Examination & circular conflict alerts',
                desc: 'Highlight exam schedule shifts and overlapping viva notices.',
              },
              {
                key: 'emailAlerts' as const,
                title: 'Daily morning email digest',
                desc: 'Receive your Daily Briefing summary before 8:00 AM.',
              },
              {
                key: 'eventDigests' as const,
                title: 'Campus event announcements',
                desc: 'Notify when hackathons or workshops open registration.',
              },
            ].map((pref) => (
              <div
                key={pref.key}
                className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-sm font-semibold text-[#111827] dark:text-[#F8F8F6]">
                    {pref.title}
                  </div>
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                    {pref.desc}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings[pref.key]}
                  onChange={() => toggleSetting(pref.key)}
                  aria-label={pref.title}
                  className="w-5 h-5 accent-[#FF8A00] cursor-pointer shrink-0"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] p-6">
          <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F8F8F6] mb-4">
            Accessibility Settings
          </h2>
          <div className="divide-y divide-[#E7E7E2] dark:divide-[#232730]">
            <div className="pb-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#111827] dark:text-[#F8F8F6]">
                  Reduced Motion
                </div>
                <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                  Disable transitions and smooth scrolling across the interface.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={() => toggleSetting('reducedMotion')}
                aria-label="Reduced Motion"
                className="w-5 h-5 accent-[#FF8A00] cursor-pointer shrink-0"
              />
            </div>

            <div className="pt-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#111827] dark:text-[#F8F8F6]">
                  High Contrast Borders
                </div>
                <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                  Strengthen card borders and muted label legibility.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.highContrast}
                onChange={() => toggleSetting('highContrast')}
                aria-label="High Contrast Borders"
                className="w-5 h-5 accent-[#FF8A00] cursor-pointer shrink-0"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Server className="w-5 h-5 text-[#FF8A00] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8F8F6]">
                Python Flask Backend Configuration
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                Configured via <code className="font-mono">VITE_API_BASE_URL</code>:{' '}
                <span className="font-mono text-[#111827] dark:text-white">
                  {API_CONFIG.baseUrl || 'Not set (Demo Mock Mode)'}
                </span>
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E7E7E2] dark:border-[#232730] flex flex-wrap items-center justify-between gap-3">
            <SecondaryButton onClick={resetDemoData}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </SecondaryButton>

            <PrimaryButton onClick={() => setConfirmLogout(true)}>
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Logout</span>
            </PrimaryButton>
          </div>
        </section>
      </div>

      <ConfirmationDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={() => {
          logout();
          navigate('/login');
        }}
        title="Sign out of Campus Copilot?"
        message="You will be returned to the login screen."
        confirmLabel="Logout"
      />
    </DashboardLayout>
  );
};

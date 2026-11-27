import React, { useState } from 'react';
import { BookOpen, Building2, Edit3, Hash, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/Button';
import { Modal } from '../components/Modal';
import { AnimatedCounter, FadeSlideUp } from '../components/MotionPrimitives';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { FormInput } from '../components/UiPrimitives';
import { useApp } from '../context/AppContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { calculateAttendancePercentage } from '../utils/attendance';

export const Profile: React.FC = () => {
  const { user, updateProfile, attendance, assignments } = useApp();
  const [editOpen, setEditOpen] = useState(false);

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email || '');
  const [usn, setUsn] = useState(user.usn);
  const [department, setDepartment] = useState(user.department);
  const [semester, setSemester] = useState(user.semester);

  const openEditModal = () => {
    setName(user.name);
    setEmail(user.email || '');
    setUsn(user.usn);
    setDepartment(user.department);
    setSemester(user.semester);
    setEditOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !usn.trim()) return;
    updateProfile({
      name: name.trim(),
      email: email.trim() || undefined,
      usn: usn.trim().toUpperCase(),
      department: department.trim(),
      semester,
    });
    setEditOpen(false);
  };

  const completedAssignmentsCount = assignments.filter((a) => a.status === 'completed').length;

  return (
    <DashboardLayout>
      <PageHeader
        title="Academic Profile"
        subtitle={`${user.name} · Username: ${user.username} · USN: ${user.usn}`}
        action={
          <PrimaryButton size="sm" onClick={openEditModal}>
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit Profile</span>
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <FadeSlideUp className="lg:col-span-5">
          <section className="h-full rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
            <div className="flex items-center gap-4 pb-6 mb-6 border-b border-[#E6E2D8] dark:border-[#242933]">
              <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#E6E2D8] dark:border-[#242933] shrink-0">
                <SafeImage
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full object-cover"
                  fallbackLabel={user.name.slice(0, 2)}
                />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-semibold text-[#171717] dark:text-[#F8F6F0] truncate">
                  {user.name}
                </h2>
                <p className="font-mono-tabular text-sm text-[#FF8A00] font-semibold mt-0.5">
                  USN: {user.usn}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                  Account: {user.username}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    Dataset Username
                  </div>
                  <div className="font-mono font-semibold text-[#171717] dark:text-white">
                    {user.username} (user_id: {user.userId})
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Hash className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    USN (University Seat Number)
                  </div>
                  <div className="font-mono-tabular font-semibold text-[#171717] dark:text-white">
                    {user.usn}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Building2 className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Branch</div>
                  <div className="font-medium text-[#171717] dark:text-white">{user.department}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Current Semester</div>
                  <div className="font-medium text-[#171717] dark:text-white">{user.semester}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    Attendance Threshold
                  </div>
                  <div className="font-mono-tabular font-semibold text-[#171717] dark:text-white">
                    {user.attendanceThreshold}% minimum required
                  </div>
                </div>
              </div>

              {user.email && (
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Contact Email</div>
                    <div className="font-medium text-[#171717] dark:text-white truncate">
                      {user.email}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </FadeSlideUp>

        <FadeSlideUp delay={0.06} className="lg:col-span-7">
          <section className="h-full rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
            <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0] mb-4">
              Enrolled Subjects ({attendance.length})
            </h2>
            <div className="divide-y divide-[#E6E2D8] dark:divide-[#242933]">
              {attendance.map((sub) => {
                const pct = calculateAttendancePercentage(sub.attended, sub.total);
                const below = pct < sub.requiredPercentage;
                return (
                  <div
                    key={sub.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex items-center gap-3">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sub.subjectColor }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#171717] dark:text-[#F8F6F0] truncate">
                          {sub.courseCode} · {sub.courseName}
                        </div>
                        <div className="font-mono-tabular text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                          {sub.attended} / {sub.total} classes attended
                        </div>
                      </div>
                    </div>
                    <span
                      className={`font-mono-tabular text-xs font-semibold shrink-0 ${
                        below ? 'text-[#E94F4F]' : 'text-[#2E9B6B]'
                      }`}
                    >
                      {pct.toFixed(2)}%
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-[#E6E2D8] dark:border-[#242933] grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-[#F8F6F0] dark:bg-[#111318] p-4">
                <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Completed Assignments
                </div>
                <div className="font-display text-3xl font-semibold tabular-nums mt-1 text-[#171717] dark:text-white">
                  <AnimatedCounter value={completedAssignmentsCount} /> / {assignments.length}
                </div>
              </div>
              <div className="rounded-lg bg-[#F8F6F0] dark:bg-[#111318] p-4">
                <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Attendance Threshold
                </div>
                <div className="font-display text-3xl font-semibold text-[#FF8A00] mt-1 tabular-nums">
                  {user.attendanceThreshold}%
                </div>
              </div>
            </div>
          </section>
        </FadeSlideUp>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Academic Profile"
        description="Updates are saved in browser demo storage until connected to Flask."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormInput label="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
          <FormInput
            label="Contact Email (Optional)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Not specified in dataset"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <FormInput
              label="USN (University Seat Number)"
              value={usn}
              onChange={(e) => setUsn(e.target.value.toUpperCase())}
              className="font-mono uppercase"
            />
            <FormInput
              label="Semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            />
          </div>
          <FormInput
            label="Branch"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <SecondaryButton type="button" onClick={() => setEditOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit">Save Changes</PrimaryButton>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

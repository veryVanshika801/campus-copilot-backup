import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PrimaryButton } from '../components/Button';
import { FormInput } from '../components/UiPrimitives';
import { useApp } from '../context/AppContext';
import { AuthLayout } from '../layouts/AuthLayout';
import { authService } from '../services/authService';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Data Science & AI',
];

const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const { loginSuccess } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [usn, setUsn] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [semester, setSemester] = useState('Semester 5');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid college email address.';
    }
    if (usn.trim().length < 5 || !/^[a-zA-Z0-9-]+$/.test(usn.trim())) {
      next.usn = 'Enter a valid alphanumeric USN (e.g., 1NT24CS084).';
    }
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (confirmPassword !== password) next.confirmPassword = 'Passwords do not match.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await authService.signup({
        name,
        email,
        usn,
        department,
        semester,
        password,
      });
      loginSuccess(response.user);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Create your CampusOrbit workspace with your USN to unify documents, attendance, and study schedules.">
      <div className="rounded-2xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-7 sm:p-8">
        <div className="mb-6">
          <p className="text-eyebrow text-[#FF8A00] mb-2">
            USN Onboarding (Demo Mode)
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#171717] dark:text-[#F8F6F0]">
            Create Your <span className="italic text-[#FF8A00]">Account</span>
          </h1>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1.5 leading-relaxed">
            Register your academic profile using your University Seat Number.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormInput
            label="Full name"
            type="text"
            placeholder="Aarav Sharma"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="College email"
              type="email"
              placeholder="name@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <FormInput
              label="USN (University Seat Number)"
              type="text"
              placeholder="1NT24CS084"
              value={usn}
              onChange={(e) => setUsn(e.target.value.toUpperCase())}
              error={errors.usn}
              className="font-mono uppercase"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signup-department"
                className="block text-[13px] font-medium tracking-[0.01em] text-[#171717] dark:text-[#F8F6F0]"
              >
                Department
              </label>
              <select
                id="signup-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm rounded-lg border border-[#E6E2D8] dark:border-[#2A2F3A] bg-white dark:bg-[#15181D] text-[#171717] dark:text-[#F8F6F0] focus:border-[#FF8A00] focus:outline-none"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signup-semester"
                className="block text-[13px] font-medium tracking-[0.01em] text-[#171717] dark:text-[#F8F6F0]"
              >
                Semester
              </label>
              <select
                id="signup-semester"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 text-sm rounded-lg border border-[#E6E2D8] dark:border-[#2A2F3A] bg-white dark:bg-[#15181D] text-[#171717] dark:text-[#F8F6F0] focus:border-[#FF8A00] focus:outline-none"
              >
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <FormInput
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="p-1.5 text-[#6B7280] hover:text-[#171717] dark:hover:text-white cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            }
          />

          <FormInput
            label="Confirm password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
          />

          <PrimaryButton type="submit" fullWidth size="lg" loading={loading} className="mt-2">
            Create Account
          </PrimaryButton>
        </form>

        <p className="text-center text-meta text-[#6B7280] dark:text-[#9CA3AF] mt-5">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#FF8A00] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

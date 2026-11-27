import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { PrimaryButton, SecondaryButton } from '../components/Button';
import { Modal } from '../components/Modal';
import { MOTION_EASE, subtleShakeVariants } from '../components/MotionPrimitives';
import { FormInput } from '../components/UiPrimitives';
import { useApp } from '../context/AppContext';
import { AuthLayout } from '../layouts/AuthLayout';
import { authService } from '../services/authService';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { loginSuccess, addToast } = useApp();

  const [usn, setUsn] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ usn?: string; password?: string }>({});

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');

  const validate = () => {
    const errors: { usn?: string; password?: string } = {};
    const cleanUsn = usn.trim();
    if (!cleanUsn) {
      errors.usn = 'Enter your University Seat Number (USN).';
    } else if (cleanUsn.length < 5 || !/^[a-zA-Z0-9-]+$/.test(cleanUsn)) {
      errors.usn = 'Enter a valid alphanumeric USN (e.g., 1NT24CS084).';
    }

    if (!password) {
      errors.password = 'Enter your password.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) {
      setShakeKey((k) => k + 1);
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login({
        usn,
        password,
        rememberMe,
      });
      setSucceeded(true);
      loginSuccess(response.user);
      setTimeout(() => {
        navigate('/dashboard');
      }, 260);
    } catch {
      setFormError('Unable to sign in right now. Please verify your USN and password.');
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccess = async () => {
    setLoading(true);
    setFormError('');
    try {
      const response = await authService.login({
        usn: '1NT24CS084',
        password: 'demo-preview-session',
        rememberMe: true,
      });
      setSucceeded(true);
      loginSuccess(response.user);
      setTimeout(() => {
        navigate('/dashboard');
      }, 240);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setResetError('Enter a valid college email address.');
      return;
    }
    setResetError('');
    setForgotOpen(false);
    addToast({
      type: 'info',
      title: 'Password reset preview sent',
      description: `In production, Flask Auth will email a recovery link to ${resetEmail}.`,
    });
    setResetEmail('');
  };

  return (
    <AuthLayout>
      <motion.div
        key={shakeKey}
        variants={subtleShakeVariants}
        initial="idle"
        animate={shakeKey > 0 ? 'shake' : 'idle'}
        className="rounded-2xl border border-white/12 bg-[#15181D]/78 backdrop-blur-xl p-7 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
      >
        <div className="mb-7">
          <p className="text-eyebrow text-[#FF8A00] mb-2">
            USN Academic Access
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Welcome <span className="italic text-[#FF8A00]">Back</span>
          </h1>
          <p className="text-sm text-[#9CA3AF] mt-2 leading-relaxed">
            Sign in with your University Seat Number (USN) to enter CampusOrbit.
          </p>
        </div>

        <AnimatePresence>
          {formError && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: MOTION_EASE }}
              className="mb-5 rounded-lg border border-[#E94F4F]/45 bg-[#E94F4F]/12 px-4 py-3 text-xs font-medium text-[#FCA5A5]"
            >
              {formError}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormInput
            variant="darkGlass"
            label="USN (University Seat Number)"
            type="text"
            autoComplete="username"
            placeholder="e.g. 1NT24CS084"
            value={usn}
            onChange={(e) => {
              setUsn(e.target.value.toUpperCase());
              if (fieldErrors.usn) setFieldErrors((prev) => ({ ...prev, usn: undefined }));
            }}
            error={fieldErrors.usn}
            className="font-mono uppercase"
          />

          <FormInput
            variant="darkGlass"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={fieldErrors.password}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="p-1.5 text-[#9CA3AF] hover:text-white transition-colors cursor-pointer"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={showPassword ? 'eye-off' : 'eye'}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.12 }}
                    className="inline-flex"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
            }
          />

          <div className="flex items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#D1D5DB] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-[#0B0D10] accent-[#FF8A00]"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => setForgotOpen(true)}
              className="text-xs font-medium text-[#FF8A00] hover:text-[#F4B740] hover:underline transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          <PrimaryButton
            type="submit"
            fullWidth
            size="lg"
            loading={loading}
            disabled={succeeded}
            className={`mt-2 ${succeeded ? '!bg-[#2E9B6B] shadow-[0_8px_24px_rgba(46,155,107,0.3)]' : ''}`}
          >
            {succeeded ? (
              <>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Access Granted</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </PrimaryButton>
        </form>

        <div className="my-5 flex items-center gap-3 text-meta text-[#9CA3AF]">
          <div className="h-px flex-1 bg-white/10" />
          <span>or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <div className="space-y-2.5">
          <SecondaryButton
            type="button"
            fullWidth
            onClick={() =>
              addToast({
                type: 'info',
                title: 'Google OAuth Placeholder',
                description:
                  'Visual placeholder ready for Python Flask OAuth integration.',
              })
            }
            className="!bg-white/[0.04] !border-white/12 !text-white hover:!bg-white/[0.08] hover:!border-white/25"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 8.9 0 11.1 0 13.5s.6 4.6 1.6 6.5l3.7-2.8z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"
              />
            </svg>
            <span>Continue with Google (Placeholder)</span>
          </SecondaryButton>

          <button
            type="button"
            onClick={handleDemoAccess}
            disabled={loading || succeeded}
            className="w-full min-h-[42px] px-4 py-2 rounded-lg border border-dashed border-[#FF8A00]/55 bg-[#FF8A00]/10 hover:bg-[#FF8A00]/18 hover:border-[#FF8A00] hover:-translate-y-0.5 active:translate-y-0 text-xs font-medium text-[#FF8A00] flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:opacity-55"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Enter Demo Workspace (USN: 1NT24CS084 · student1)</span>
          </button>
        </div>

        <p className="text-center text-meta text-[#9CA3AF] mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-[#FF8A00] hover:text-[#F4B740] hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Your Password"
        description="Enter your registered college email to request a password reset link."
        tone="darkGlass"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <FormInput
            variant="darkGlass"
            label="College Email"
            type="email"
            placeholder="name@college.edu"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            error={resetError}
          />
          <div className="flex justify-end gap-3">
            <SecondaryButton
              type="button"
              onClick={() => setForgotOpen(false)}
              className="!bg-white/[0.04] !border-white/15 !text-white hover:!bg-white/[0.08]"
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit">Send Reset Link</PrimaryButton>
          </div>
        </form>
      </Modal>
    </AuthLayout>
  );
};

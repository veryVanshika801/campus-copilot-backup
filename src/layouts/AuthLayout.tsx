import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { SafeImage } from '../components/SafeImage';
import { ASSETS } from '../data/mockData';

interface AuthLayoutProps {
  children: React.ReactNode;
  subtitle?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  subtitle = 'Your intelligent academic companion is just one login away.',
}) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8F8F6] dark:bg-[#0B0D11]">
      {/* Left Cosmic Space Showcase */}
      <div className="relative lg:col-span-6 bg-[#0B0D10] text-white flex flex-col justify-between p-8 sm:p-12 overflow-hidden min-h-[280px] lg:min-h-screen">
        <SafeImage
          src={ASSETS.authCosmic}
          alt="Cosmic horizon with warm solar corona over a dark celestial body"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
          fallbackLabel="CampusOrbit Cosmic Horizon"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/50 to-[#0B0D10]/75"
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="cursor-pointer rounded-md"
            aria-label="Back to CampusOrbit homepage"
          >
            <BrandLogo />
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to home</span>
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-lg mt-12 lg:mt-0"
        >
          <p className="text-eyebrow text-[#F4B740] mb-3">
            CampusOrbit · Academic Companion
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-balance mb-4">
            Your Campus.{' '}
            <span className="italic font-semibold text-[#FF8A00]">Your Universe.</span>
          </h2>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-md">
            {subtitle}
          </p>
          <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-4 gap-y-2 text-meta text-white/70">
            <span>Document Intelligence</span>
            <span aria-hidden="true">·</span>
            <span>USN Attendance Forecast</span>
            <span aria-hidden="true">·</span>
            <span>Adaptive Study Plans</span>
          </div>
        </motion.div>
      </div>

      {/* Right Clean Authentication Surface */}
      <div className="lg:col-span-6 flex items-center justify-center p-5 sm:p-10 lg:p-14 bg-[#F8F6F0] dark:bg-[#0B0D10]">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
};

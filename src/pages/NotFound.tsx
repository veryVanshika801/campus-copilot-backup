import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { PrimaryButton, SecondaryButton } from '../components/Button';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0F1115] text-white flex flex-col items-center justify-center px-6 text-center">
      <div className="mb-8">
        <BrandLogo />
      </div>
      <div className="font-mono-tabular text-sm font-semibold text-[#FF8A00] mb-2">404</div>
      <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight mb-4">
        Coordinates Not Found
      </h1>
      <p className="text-sm sm:text-base text-white/75 max-w-md mb-8 leading-relaxed">
        The campus route you requested does not exist. Return to the homepage or open your USN
        dashboard.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <PrimaryButton onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </PrimaryButton>
        <SecondaryButton
          onClick={() => navigate('/dashboard')}
          className="bg-[#171A21] border-[#2A2F3A] text-white hover:bg-[#232730]"
        >
          Open Dashboard
        </SecondaryButton>
      </div>
    </div>
  );
};

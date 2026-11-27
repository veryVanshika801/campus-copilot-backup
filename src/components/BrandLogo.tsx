import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  darkText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, darkText = false }) => {
  return (
    <div className="inline-flex items-center gap-3 shrink-0 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="#0F1115" stroke="#282C36" strokeWidth="2" />
        <circle cx="32" cy="32" r="14" stroke="#FF8A00" strokeWidth="3.2" />
        <ellipse
          cx="32"
          cy="32"
          rx="23"
          ry="8.5"
          transform="rotate(-24 32 32)"
          stroke="#F4B740"
          strokeWidth="2.4"
        />
        <circle cx="49" cy="24" r="3.5" fill="#FF8A00" />
        <circle cx="32" cy="32" r="4.5" fill="#FFFFFF" />
      </svg>
      {!compact && (
        <span
          className={`font-display text-sm sm:text-[15px] font-bold tracking-tight whitespace-nowrap shrink-0 ${
            darkText ? 'text-[#111827] dark:text-[#F8F8F6]' : 'text-white'
          }`}
        >
          CAMPUS COPILOT
        </span>
      )}
    </div>
  );
};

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
        <rect width="64" height="64" rx="14" fill="#0B0D10" stroke="#242933" strokeWidth="2" />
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
          className={`font-display text-[21px] font-semibold tracking-tight leading-none whitespace-nowrap shrink-0 ${
            darkText ? 'text-[#171717] dark:text-[#F8F6F0]' : 'text-white'
          }`}
        >
          Campus<span className="italic text-[#FF8A00]">Orbit</span>
        </span>
      )}
    </div>
  );
};

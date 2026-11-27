import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import { SourceCitation as SourceCitationType } from '../types';

interface SourceCitationProps {
  citations: SourceCitationType[];
}

export const SourceCitation: React.FC<SourceCitationProps> = ({ citations }) => {
  const [expanded, setExpanded] = useState(true);

  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-4 pt-3.5 border-t border-[#E7E7E2] dark:border-[#232730]">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
          <span>Source Citations ({citations.length})</span>
        </span>
        {expanded ? (
          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {citations.map((cit) => (
            <div
              key={cit.id}
              className="rounded-lg border border-[#E7E7E2] dark:border-[#232730] bg-[#F8F8F6] dark:bg-[#171A21] p-3.5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#111827] dark:text-[#F8F8F6] mb-1">
                <FileText className="w-3.5 h-3.5 text-[#FF8A00] shrink-0" aria-hidden="true" />
                <span className="truncate">{cit.documentTitle}</span>
              </div>
              <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mb-1.5">
                {cit.section} · Page {cit.page}
              </div>
              <p className="text-xs text-[#374151] dark:text-[#D1D5DB] leading-relaxed">
                “{cit.excerpt}”
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

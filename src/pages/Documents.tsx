import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FileText,
  FileUp,
  Search,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { PrimaryButton } from '../components/Button';
import { MOTION_EASE } from '../components/MotionPrimitives';
import { OrbitLoader } from '../components/OrbitLoader';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, SearchBar, StatusText } from '../components/UiPrimitives';
import { useApp } from '../context/AppContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { documentService } from '../services/documentService';
import { DocumentCategory } from '../types';

const CATEGORIES: Array<'All' | DocumentCategory> = [
  'All',
  'Examination Notices',
  'Attendance Policies',
  'Assignment Notices',
  'Academic Regulations',
  'Campus Event Notices',
];

export const Documents: React.FC = () => {
  const navigate = useNavigate();
  const { user, documents, documentInsights, addDocument, addToast } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<'All' | DocumentCategory>('All');
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>('Examination Notices');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id || '');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadJustSucceeded, setUploadJustSucceeded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchesCat = selectedCategory === 'All' || doc.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [documents, selectedCategory, searchQuery]);

  const activeDoc =
    documents.find((d) => d.id === selectedDocId) || filteredDocs[0] || documents[0];

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      addToast({
        type: 'warning',
        title: 'PDF files recommended',
        description: 'Please select a .pdf circular or notice to upload.',
      });
      return;
    }

    setIsUploading(true);
    setUploadJustSucceeded(false);
    try {
      const uploaded = await documentService.uploadDocument(file, uploadCategory);
      addDocument(uploaded);
      setSelectedDocId(uploaded.id);
      setUploadJustSucceeded(true);
      setTimeout(() => setUploadJustSucceeded(false), 1800);
      addToast({
        type: 'success',
        title: 'Document processed',
        description: `${uploaded.fileName} added under ${uploadCategory}.`,
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Document Intelligence"
        subtitle={`Indexed circulars for USN ${user.usn} · Upload PDFs, inspect extracted dates, and review schedule conflicts`}
      />

      {/* UPLOAD & DOCUMENT INTELLIGENCE TOP ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-7">
        {/* Upload Dropzone */}
        <section className="lg:col-span-5 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Upload Campus PDF
              </h2>
              <span className="text-meta text-[#6B7280] dark:text-[#9CA3AF]">PDF Ingestion</span>
            </div>

            <div className="mb-4">
              <label
                htmlFor="upload-category"
                className="block text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] mb-1.5"
              >
                Document category
              </label>
              <select
                id="upload-category"
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value as DocumentCategory)}
                className="w-full min-h-[42px] px-3 py-2 text-sm rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318] text-[#171717] dark:text-white focus:border-[#FF8A00] focus:outline-none"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`rounded-xl border-2 border-dashed p-7 text-center transition-all duration-200 ${
                isDragging
                  ? 'border-[#FF8A00] bg-[#FF8A00]/10 scale-[1.01] shadow-[0_0_24px_rgba(255,138,0,0.14)]'
                  : 'border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }}
              />

              <AnimatePresence mode="wait">
                {isUploading ? (
                  <motion.div
                    key="uploading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-4 space-y-3 flex flex-col items-center"
                  >
                    <OrbitLoader size="md" label="Extracting dates and clauses..." />
                    <div className="w-48 h-1.5 rounded-full bg-[#E6E2D8] dark:bg-[#242933] overflow-hidden">
                      <motion.div
                        initial={{ width: '10%' }}
                        animate={{ width: '92%' }}
                        transition={{ duration: 0.9, ease: MOTION_EASE }}
                        className="h-full bg-[#FF8A00]"
                      />
                    </div>
                  </motion.div>
                ) : uploadJustSucceeded ? (
                  <motion.div
                    key="uploaded-ok"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-4 flex flex-col items-center gap-2"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#2E9B6B]/15 text-[#2E9B6B] flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-semibold text-[#2E9B6B]">
                      Circular Indexed Successfully
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="w-11 h-11 rounded-lg bg-[#0B0D10] text-[#FF8A00] flex items-center justify-center mx-auto mb-3">
                      <FileUp className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-semibold text-[#171717] dark:text-[#F8F6F0] mb-1">
                      Drag and drop a PDF notice here
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-4">
                      Exam schedules, attendance circulars, or assignment rubrics
                    </p>
                    <PrimaryButton
                      type="button"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Choose PDF File
                    </PrimaryButton>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* DOCUMENT INTELLIGENCE INSIGHTS */}
        <section className="lg:col-span-7 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FF8A00]" aria-hidden="true" />
              <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                Document Intelligence
              </h2>
            </div>
            <span className="text-meta text-[#6B7280] dark:text-[#9CA3AF]">
              Extracted from {documents.length} circulars
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documentInsights.map((ins, idx) => (
              <motion.div
                key={ins.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.05, ease: MOTION_EASE }}
                className={`rounded-lg border p-4 transition-colors ${
                  ins.severity === 'critical'
                    ? 'border-[#E94F4F]/45 bg-[#E94F4F]/6'
                    : ins.severity === 'warning'
                    ? 'border-[#F4B740]/50 bg-[#F4B740]/8'
                    : 'border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      ins.severity === 'critical'
                        ? 'text-[#E94F4F]'
                        : ins.severity === 'warning'
                        ? 'text-[#B7790A] dark:text-[#F4B740]'
                        : 'text-[#FF8A00]'
                    }`}
                  >
                    {ins.severity === 'critical' ? (
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {ins.type}
                  </span>
                  <span className="font-mono-tabular text-[#6B7280] dark:text-[#9CA3AF]">
                    {ins.dateLabel}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#171717] dark:text-[#F8F6F0] mb-1">
                  {ins.title}
                </h3>
                <p className="text-xs text-[#3F3F46] dark:text-[#D1D5DB] leading-relaxed mb-2">
                  {ins.detail}
                </p>
                <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                  Source: {ins.sourceDoc}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      {/* FILTER BAR + SEARCH */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                  active
                    ? 'bg-[#0B0D10] dark:bg-white text-white dark:text-[#171717]'
                    : 'bg-white dark:bg-[#15181D] border border-[#E6E2D8] dark:border-[#242933] text-[#3F3F46] dark:text-[#D1D5DB] hover:border-[#FF8A00]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Filter documents by title or filename..."
          className="w-full lg:w-72"
          ariaLabel="Filter uploaded documents"
        />
      </div>

      {/* DOCUMENT LIST + PDF PREVIEW PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 space-y-3">
          {filteredDocs.length === 0 ? (
            <EmptyState
              title="No matching documents"
              description="Try clearing your search query or switching document categories."
              action={
                <PrimaryButton
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                >
                  Reset Filters
                </PrimaryButton>
              }
            />
          ) : (
            filteredDocs.map((doc) => {
              const selected = activeDoc?.id === doc.id;
              return (
                <motion.button
                  key={doc.id}
                  layout
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full text-left rounded-xl border p-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer ${
                    selected
                      ? 'border-[#FF8A00] bg-[#FFFBF5] dark:bg-[#1A1612] shadow-[0_6px_18px_rgba(255,138,0,0.08)]'
                      : 'border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] hover:border-[#FF8A00]/65'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
                      <h3 className="font-display text-base font-semibold text-[#171717] dark:text-[#F8F6F0] truncate">
                        {doc.title}
                      </h3>
                    </div>
                    <StatusText
                      tone={
                        doc.status === 'Conflict Flagged'
                          ? 'danger'
                          : doc.status === 'Processing'
                          ? 'warning'
                          : 'success'
                      }
                      label={doc.status}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    <span>{doc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{doc.uploadDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {doc.pageCount} pages ({doc.sizeLabel})
                    </span>
                  </div>
                </motion.button>
              );
            })
          )}
        </section>

        {/* PDF Preview Panel */}
        <section className="lg:col-span-6 rounded-xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] p-6">
          <AnimatePresence mode="wait">
            {activeDoc ? (
              <motion.div
                key={activeDoc.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: MOTION_EASE }}
              >
                <div className="pb-4 mb-5 border-b border-[#E6E2D8] dark:border-[#242933]">
                  <div className="text-xs font-semibold text-[#FF8A00] mb-1">
                    PDF Document Preview · {activeDoc.category}
                  </div>
                  <h2 className="heading-card text-[#171717] dark:text-[#F8F6F0]">
                    {activeDoc.title}
                  </h2>
                  <p className="font-mono text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    {activeDoc.fileName} · {activeDoc.pageCount} pages · {activeDoc.sizeLabel}
                  </p>
                </div>

                <div className="rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318] p-5 mb-5">
                  <div className="text-eyebrow text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                    Extracted Document Summary
                  </div>
                  <p className="text-sm text-[#3F3F46] dark:text-[#D1D5DB] leading-relaxed mb-4">
                    {activeDoc.summary}
                  </p>

                  <div className="text-eyebrow text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                    Key Indexed Clauses
                  </div>
                  <ul className="space-y-2.5">
                    {activeDoc.keyClauses.map((clause, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#171717] dark:text-[#F8F6F0]"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-[#2E9B6B] mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{clause}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF] inline-flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Full PDF byte rendering activates with Flask storage</span>
                  </span>
                  <PrimaryButton size="sm" onClick={() => navigate('/chat')}>
                    <span>Ask CampusOrbit About This PDF</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </PrimaryButton>
                </div>
              </motion.div>
            ) : (
              <EmptyState
                title="Select a document"
                description="Click any document from the list to inspect its extracted summary and key clauses."
              />
            )}
          </AnimatePresence>
        </section>
      </div>
    </DashboardLayout>
  );
};

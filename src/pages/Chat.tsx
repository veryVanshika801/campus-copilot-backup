import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  MessageSquare,
  Paperclip,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MOTION_EASE, prefersReducedMotion } from '../components/MotionPrimitives';
import { OrbitLoader } from '../components/OrbitLoader';
import { PageHeader } from '../components/PageHeader';
import { SourceCitation } from '../components/SourceCitation';
import { useApp } from '../context/AppContext';
import { INITIAL_CHAT_THREADS } from '../data/mockData';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { chatService } from '../services/chatService';
import { ChatMessage, ChatThread } from '../types';

const SUGGESTED_PROMPTS = [
  'What is the minimum attendance required?',
  'What is the DBMS exam date?',
  'Show my attendance percentage breakdown.',
  'Which assignments are due soon?',
  'Show my Friday timetable.',
  'What campus events are coming up?',
  'Create a study plan for my upcoming exams.',
];

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#171717] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#E6E2D8]/70 dark:bg-[#242933] font-mono text-xs text-[#171717] dark:text-white"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const MarkdownContent: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const headerCells = line
        .split('|')
        .filter((c) => c.trim() !== '')
        .map((c) => c.trim());
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        bodyRows.push(
          lines[i]
            .trim()
            .split('|')
            .filter((c) => c.trim() !== '')
            .map((c) => c.trim())
        );
        i++;
      }

      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-3 overflow-x-auto rounded-lg border border-[#E6E2D8] dark:border-[#242933]"
        >
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead className="bg-[#F8F6F0] dark:bg-[#111318] border-b border-[#E6E2D8] dark:border-[#242933]">
              <tr>
                {headerCells.map((h, idx) => (
                  <th
                    key={idx}
                    className="px-3 py-2 font-semibold text-[#171717] dark:text-white whitespace-nowrap"
                  >
                    {renderInlineFormatting(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D8] dark:divide-[#242933]">
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="px-3 py-2 text-[#3F3F46] dark:text-[#D1D5DB] tabular-nums"
                    >
                      {renderInlineFormatting(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (line.startsWith('#### ')) {
      blocks.push(
        <h4
          key={`h4-${i}`}
          className="font-display text-lg font-semibold text-[#171717] dark:text-white mt-4 mb-1.5"
        >
          {renderInlineFormatting(line.slice(5))}
        </h4>
      );
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="font-display text-xl font-semibold text-[#171717] dark:text-white mt-2 mb-2"
        >
          {renderInlineFormatting(line.slice(4))}
        </h3>
      );
      i++;
      continue;
    }

    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="list-disc pl-5 space-y-1.5 my-2 text-sm text-[#3F3F46] dark:text-[#D1D5DB]"
        >
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineFormatting(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (line.startsWith('> ')) {
      blocks.push(
        <p
          key={`bq-${i}`}
          className="my-2 px-3 py-2 rounded-lg bg-[#F8F6F0] dark:bg-[#111318] text-xs text-[#3F3F46] dark:text-[#D1D5DB]"
        >
          {renderInlineFormatting(line.slice(2))}
        </p>
      );
      i++;
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="text-sm text-[#3F3F46] dark:text-[#D1D5DB] leading-relaxed my-2">
        {renderInlineFormatting(line)}
      </p>
    );
    i++;
  }

  return <div>{blocks}</div>;
};

export const Chat: React.FC = () => {
  const { addToast, user } = useApp();
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_CHAT_THREADS[0].id);
  const [input, setInput] = useState('');
  const [attachedFile, setAttachedFile] = useState<string | undefined>(undefined);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedTraces, setExpandedTraces] = useState<Record<string, boolean>>({});
  const [mobileThreadsOpen, setMobileThreadsOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [activeThread.messages.length, isGenerating]);

  const handleNewConversation = () => {
    const newThread: ChatThread = {
      id: `thr-${Date.now()}`,
      title: 'New academic query',
      updatedAt: 'Just now',
      messages: [],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setInput('');
    setAttachedFile(undefined);
    setChatError(null);
    setMobileThreadsOpen(false);
  };

  const handleClearConversation = () => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id ? { ...t, messages: [], updatedAt: 'Cleared' } : t
      )
    );
    setChatError(null);
    addToast({ type: 'info', title: 'Conversation cleared' });
  };

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isGenerating) return;
    setChatError(null);

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachedFile,
    };

    const currentHistory = [...activeThread.messages, userMsg];
    const nextTitle =
      activeThread.messages.length === 0
        ? trimmed.slice(0, 42) + (trimmed.length > 42 ? '...' : '')
        : activeThread.title;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, title: nextTitle, updatedAt: 'Just now', messages: currentHistory }
          : t
      )
    );
    setInput('');
    const usedFile = attachedFile;
    setAttachedFile(undefined);
    setIsGenerating(true);

    try {
      const { reply } = await chatService.sendMessage(trimmed, currentHistory, usedFile);
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: reply.content,
        agent: reply.agent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: reply.citations,
        agentTrace: reply.agentTrace,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? { ...t, messages: [...currentHistory, assistantMsg], updatedAt: 'Just now' }
            : t
        )
      );
    } catch {
      setChatError('Unable to reach CampusOrbit service. Please retry your query.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = async (assistantMessageIndex: number) => {
    const precedingUserMsg = [...activeThread.messages]
      .slice(0, assistantMessageIndex)
      .reverse()
      .find((m) => m.role === 'user');

    if (!precedingUserMsg || isGenerating) return;
    setIsGenerating(true);
    setChatError(null);
    try {
      const { reply } = await chatService.sendMessage(
        precedingUserMsg.content,
        activeThread.messages.slice(0, assistantMessageIndex),
        precedingUserMsg.attachedFile
      );
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== activeThread.id) return t;
          const updated = [...t.messages];
          updated[assistantMessageIndex] = {
            ...updated[assistantMessageIndex],
            content: reply.content,
            agent: reply.agent,
            citations: reply.citations,
            agentTrace: reply.agentTrace,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          return { ...t, messages: updated };
        })
      );
      addToast({ type: 'success', title: 'Response regenerated' });
    } catch {
      setChatError('Regeneration failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      addToast({ type: 'error', title: 'Clipboard unavailable' });
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="AI Academic Assistant"
        subtitle={`Context for ${user.name} (USN ${user.usn}) · Connected to Flask API service layer (Demo Dataset Mode active)`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#E6E2D8] dark:border-[#242933] overflow-hidden bg-white dark:bg-[#15181D] min-h-[600px]">
        {/* Mobile Thread Toggle */}
        <div className="lg:hidden flex items-center justify-between gap-3 px-4 py-3 bg-[#0B0D10] text-white border-b border-[#242933]">
          <button
            type="button"
            onClick={() => setMobileThreadsOpen((p) => !p)}
            className="inline-flex items-center gap-2 text-xs font-medium text-white cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#FF8A00]" aria-hidden="true" />
            <span>Conversations ({threads.length})</span>
            {mobileThreadsOpen ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={handleNewConversation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FF8A00] hover:bg-[#FF6A2A] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New</span>
          </button>
        </div>

        {/* Dark Left Thread Rail */}
        <aside
          className={`${
            mobileThreadsOpen ? 'flex' : 'hidden'
          } lg:flex lg:col-span-3 bg-[#0B0D10] text-white border-b lg:border-b-0 lg:border-r border-[#242933] p-4 flex-col`}
        >
          <button
            type="button"
            onClick={handleNewConversation}
            className="hidden lg:flex w-full min-h-[42px] px-4 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#FF6A2A] hover:-translate-y-0.5 active:translate-y-0 text-white text-sm font-medium items-center justify-center gap-2 transition-all duration-150 cursor-pointer mb-4"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Conversation</span>
          </button>

          <div className="text-eyebrow text-white/50 px-2 mb-2">
            Recent Threads
          </div>
          <div className="space-y-1.5 flex-1 overflow-y-auto max-h-52 lg:max-h-none">
            {threads.map((thr) => {
              const active = thr.id === activeThread.id;
              return (
                <button
                  key={thr.id}
                  type="button"
                  onClick={() => {
                    setActiveThreadId(thr.id);
                    setMobileThreadsOpen(false);
                  }}
                  className={`relative w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#FF8A00]/60 text-white'
                      : 'bg-transparent border-transparent text-white/75 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="chat-thread-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-[#15181D]"
                    />
                  )}
                  <div className="relative z-10 text-xs font-medium truncate">{thr.title}</div>
                  <div className="relative z-10 text-[11px] text-white/50 mt-1">{thr.updatedAt}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-[#242933] text-[11px] text-white/60 leading-relaxed">
            Service route: <code className="text-[#F4B740]">POST /api/chat</code>. Uses local
            campus RAG preview when Flask is offline.
          </div>
        </aside>

        {/* Conversation Area */}
        <div className="lg:col-span-9 flex flex-col min-h-[520px] max-h-[760px]">
          {/* Minimal Toolbar */}
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E6E2D8] dark:border-[#242933]">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-white truncate">
                {activeThread.title}
              </h2>
              <p className="text-meta text-[#6B7280] dark:text-[#9CA3AF]">
                {activeThread.messages.length} messages · Citation-grounded responses
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearConversation}
              disabled={activeThread.messages.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6E2D8] dark:border-[#242933] text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#E94F4F] hover:border-[#E94F4F]/40 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#F8F6F0]/55 dark:bg-[#0B0D10]/55">
            {activeThread.messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: MOTION_EASE }}
                className="py-10 max-w-xl mx-auto text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-[#0B0D10] text-[#FF8A00] flex items-center justify-center mx-auto mb-4 shadow-[0_8px_22px_rgba(255,138,0,0.16)]">
                  <Cpu className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] dark:text-white mb-2">
                  Ask <span className="italic text-[#FF8A00]">CampusOrbit</span>
                </h3>
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-6 leading-relaxed">
                  Query attendance thresholds, exam schedule conflicts, pending labs, or university
                  policies for USN {user.usn}.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendPrompt(prompt)}
                      className="px-3.5 py-2 rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] hover:border-[#FF8A00] hover:-translate-y-0.5 text-xs font-medium text-[#171717] dark:text-white transition-all duration-150 cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              activeThread.messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const traceOpen = Boolean(expandedTraces[msg.id]);

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, ease: MOTION_EASE }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-3xl rounded-2xl p-4 sm:p-5 ${
                        isUser
                          ? 'bg-[#0B0D10] text-white'
                          : 'w-full border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-2 text-[11px] opacity-75">
                        <span className="font-semibold flex items-center gap-2">
                          <span>{isUser ? `${user.name} (${user.usn})` : 'CampusOrbit'}</span>
                          {!isUser && msg.agent && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F8F6F0] dark:bg-[#111318] border border-[#E6E2D8] dark:border-[#242933] text-[#FF8A00]">
                              agent: {msg.agent}
                            </span>
                          )}
                        </span>
                        <span>{msg.timestamp}</span>
                      </div>

                      {msg.attachedFile && (
                        <div className="mb-2 text-xs text-[#F4B740] font-medium">
                          Attached: {msg.attachedFile}
                        </div>
                      )}

                      {isUser ? (
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                      ) : (
                        <>
                          <MarkdownContent content={msg.content} />

                          {msg.citations && <SourceCitation citations={msg.citations} />}

                          {msg.agentTrace && msg.agentTrace.length > 0 && (
                            <div className="mt-3.5 pt-3 border-t border-[#E6E2D8] dark:border-[#242933]">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedTraces((prev) => ({
                                    ...prev,
                                    [msg.id]: !prev[msg.id],
                                  }))
                                }
                                className="inline-flex items-center gap-2 text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#FF8A00] transition-colors cursor-pointer"
                              >
                                <Cpu className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
                                <span>Agent Activity Trace ({msg.agentTrace.length} steps)</span>
                                {traceOpen ? (
                                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                              </button>

                              <AnimatePresence initial={false}>
                                {traceOpen && (
                                  <motion.ol
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                                    className="overflow-hidden mt-3 space-y-2 border-l border-[#E6E2D8] dark:border-[#242933] pl-3.5"
                                  >
                                    {msg.agentTrace.map((step, sIdx) => (
                                      <li key={sIdx} className="text-xs">
                                        <span className="font-semibold text-[#171717] dark:text-white">
                                          {step.step}:
                                        </span>{' '}
                                        <span className="text-[#6B7280] dark:text-[#9CA3AF]">
                                          {step.detail}
                                        </span>
                                      </li>
                                    ))}
                                  </motion.ol>
                                )}
                              </AnimatePresence>
                            </div>
                          )}

                          <div className="mt-4 pt-3 border-t border-[#E6E2D8] dark:border-[#242933] flex items-center gap-4">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#171717] dark:hover:text-white transition-colors cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-[#2E9B6B]" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRegenerate(idx)}
                              disabled={isGenerating}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#FF8A00] disabled:opacity-40 transition-colors cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Regenerate</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}

            {/* Branded Orbital AI Thinking Indicator */}
            <AnimatePresence>
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.18, ease: MOTION_EASE }}
                  className="rounded-2xl border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] px-4 py-3 max-w-xs"
                >
                  <OrbitLoader size="sm" label="CampusOrbit is thinking..." />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Clear Error State */}
            <AnimatePresence>
              {chatError && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border border-[#E94F4F]/45 bg-[#E94F4F]/10 p-4 flex items-center gap-3 text-xs text-[#E94F4F]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{chatError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts Strip */}
          {activeThread.messages.length > 0 && (
            <div className="px-4 py-2.5 border-t border-[#E6E2D8] dark:border-[#242933] flex items-center gap-2 overflow-x-auto">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendPrompt(prompt)}
                  disabled={isGenerating}
                  className="px-3 py-1.5 rounded-md border border-[#E6E2D8] dark:border-[#242933] text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:border-[#FF8A00] hover:text-[#171717] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Bottom Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="p-4 border-t border-[#E6E2D8] dark:border-[#242933] bg-[#F8F6F0] dark:bg-[#111318]"
          >
            <AnimatePresence>
              {attachedFile && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="mb-2 inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white dark:bg-[#15181D] border border-[#E6E2D8] dark:border-[#242933] text-xs"
                >
                  <span className="font-medium text-[#171717] dark:text-white truncate max-w-[220px]">
                    {attachedFile}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachedFile(undefined)}
                    aria-label="Remove attached file"
                    className="text-[#6B7280] hover:text-[#E94F4F] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.doc,.docx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setAttachedFile(file.name);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Attach campus document"
                className="w-10 h-10 rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] flex items-center justify-center text-[#6B7280] hover:text-[#FF8A00] hover:border-[#FF8A00]/65 transition-colors shrink-0 cursor-pointer"
              >
                <Paperclip className="w-4 h-4" aria-hidden="true" />
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your attendance, exams, deadlines, or circulars..."
                aria-label="Chat message input"
                className="flex-1 min-w-0 min-h-[42px] px-4 py-2 rounded-lg border border-[#E6E2D8] dark:border-[#242933] bg-white dark:bg-[#15181D] text-sm text-[#171717] dark:text-white placeholder:text-[#6B7280] focus:border-[#FF8A00] focus:shadow-[0_0_0_3px_rgba(255,138,0,0.12)] focus:outline-none transition-all duration-150"
              />

              <button
                type="submit"
                disabled={!input.trim() || isGenerating}
                aria-label="Send message"
                className="min-h-[42px] px-4 rounded-lg bg-[#FF8A00] hover:bg-[#FF6A2A] hover:-translate-y-0.5 active:translate-y-0 active:scale-95 disabled:opacity-50 disabled:hover:translate-y-0 text-white text-sm font-medium inline-flex items-center gap-2 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

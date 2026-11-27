import React, { useMemo, useState } from 'react';
import { Bell, Moon, Search, Settings, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Modal } from './Modal';
import { SafeImage } from './SafeImage';
import { SearchBar } from './UiPrimitives';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, action }) => {
  const navigate = useNavigate();
  const { user, settings, toggleTheme, unreadCount, assignments, documents, events } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items: Array<{ id: string; kind: string; title: string; route: string }> = [];

    assignments.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.courseCode.toLowerCase().includes(q)) {
        items.push({ id: a.id, kind: 'Assignment', title: `${a.courseCode} · ${a.title}`, route: '/planner' });
      }
    });
    documents.forEach((d) => {
      if (d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)) {
        items.push({ id: d.id, kind: 'Document', title: d.title, route: '/documents' });
      }
    });
    events.forEach((e) => {
      if (e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)) {
        items.push({ id: e.id, kind: 'Event', title: e.title, route: '/events' });
      }
    });

    return items.slice(0, 8);
  }, [query, assignments, documents, events]);

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-7 border-b border-[#E7E7E2] dark:border-[#232730]">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827] dark:text-[#F8F8F6] text-balance leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1.5 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {action}

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search campus workspace"
            className="inline-flex items-center gap-2 h-10 px-3.5 rounded-lg border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] text-sm text-[#6B7280] dark:text-[#9CA3AF] hover:border-[#FF8A00]/65 hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span className="hidden md:inline">Search...</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-10 h-10 rounded-lg border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:border-[#FF8A00]/65 transition-colors cursor-pointer"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#F4B740]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('/notifications')}
            aria-label={`Notifications (${unreadCount} unread)`}
            className="relative w-10 h-10 rounded-lg border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:border-[#FF8A00]/65 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-md bg-[#FF8A00] text-white font-mono-tabular text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('/settings')}
            aria-label="Open settings"
            className="w-10 h-10 rounded-lg border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:border-[#FF8A00]/65 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/profile')}
            aria-label={`Open profile for USN ${user.usn}`}
            title={`${user.name} · USN ${user.usn}`}
            className="w-10 h-10 rounded-lg overflow-hidden border border-[#E7E7E2] dark:border-[#232730] hover:border-[#FF8A00] transition-colors shrink-0 cursor-pointer"
          >
            <SafeImage
              src={user.avatarUrl}
              alt={user.name}
              className="w-full h-full object-cover"
              fallbackLabel={user.name.slice(0, 2)}
            />
          </button>
        </div>
      </header>

      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search Campus Workspace"
        description="Find assignments, uploaded PDF notices, or upcoming campus events."
      >
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Try 'DBMS', 'Attendance', 'OrbitHack', or 'CS502'..."
          ariaLabel="Search across campus data"
        />
        <div className="mt-4 space-y-2 max-h-72 overflow-y-auto">
          {!query.trim() ? (
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] py-4 text-center">
              Start typing to search across assignments, circulars, and events.
            </p>
          ) : searchResults.length === 0 ? (
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] py-4 text-center">
              No matching records found for “{query}”.
            </p>
          ) : (
            searchResults.map((res) => (
              <button
                key={`${res.kind}-${res.id}`}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery('');
                  navigate(res.route);
                }}
                className="w-full text-left flex items-center justify-between gap-3 p-3 rounded-lg border border-[#E7E7E2] dark:border-[#232730] hover:border-[#FF8A00] transition-colors cursor-pointer"
              >
                <span className="text-sm font-medium text-[#111827] dark:text-[#F8F8F6] truncate">
                  {res.title}
                </span>
                <span className="text-xs font-semibold text-[#FF8A00] shrink-0">{res.kind}</span>
              </button>
            ))
          )}
        </div>
      </Modal>
    </>
  );
};

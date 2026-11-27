import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Users } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/Button';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { EmptyState, SearchBar } from '../components/UiPrimitives';
import { useApp } from '../context/AppContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { CampusEvent, EventCategory } from '../types';

const EVENT_CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Hackathons',
  'Seminars',
  'Workshops',
  'Technical',
  'Cultural',
  'Sports',
];

export const Events: React.FC = () => {
  const { user, events, toggleEventRegistration, addToast } = useApp();
  const [selectedCat, setSelectedCat] = useState<'All' | EventCategory>('All');
  const [query, setQuery] = useState('');
  const [detailEvent, setDetailEvent] = useState<CampusEvent | null>(null);

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      const catMatch = selectedCat === 'All' || evt.category === selectedCat;
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [events, selectedCat, query]);

  const handleRegister = (evt: CampusEvent) => {
    toggleEventRegistration(evt.id);
    addToast({
      type: evt.registered ? 'info' : 'success',
      title: evt.registered ? 'Registration cancelled' : `Registered (USN ${user.usn})`,
      description: evt.title,
    });
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Campus Events"
        subtitle={`Discover hackathons, workshops, seminars, cultural nights, and sports · Register with USN ${user.usn}`}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCat === cat
                  ? 'bg-[#0F1115] dark:bg-white text-white dark:text-[#111827]'
                  : 'bg-white dark:bg-[#13161C] border border-[#E7E7E2] dark:border-[#232730] text-[#374151] dark:text-[#D1D5DB] hover:border-[#FF8A00]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search events or venues..."
          className="w-full lg:w-72"
          ariaLabel="Search campus events"
        />
      </div>

      {filteredEvents.length === 0 ? (
        <EmptyState
          title="No campus events match your filter"
          description="Try resetting your category filter or search term."
          action={
            <PrimaryButton
              size="sm"
              onClick={() => {
                setSelectedCat('All');
                setQuery('');
              }}
            >
              Show All Events
            </PrimaryButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEvents.map((evt) => (
            <article
              key={evt.id}
              className="rounded-xl border border-[#E7E7E2] dark:border-[#232730] bg-white dark:bg-[#13161C] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0F1115]">
                  <SafeImage
                    src={evt.imageUrl}
                    alt={evt.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={evt.category}
                  />
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                    <span className="font-semibold text-[#FF8A00]">{evt.category}</span>
                    <span className="font-mono-tabular">{evt.seatsLeft} seats left</span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F8F8F6] leading-snug mb-2">
                    {evt.title}
                  </h2>

                  <p className="text-sm text-[#374151] dark:text-[#D1D5DB] leading-relaxed line-clamp-2 mb-4">
                    {evt.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#FF8A00] shrink-0" aria-hidden="true" />
                      <span>
                        {evt.date} · {evt.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{evt.venue}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-5 pt-3.5 border-t border-[#E7E7E2] dark:border-[#232730] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setDetailEvent(evt)}
                  className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                >
                  View details
                </button>

                {evt.registered ? (
                  <SecondaryButton size="sm" onClick={() => handleRegister(evt)}>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2E9B6B]" aria-hidden="true" />
                    <span>Registered</span>
                  </SecondaryButton>
                ) : (
                  <PrimaryButton size="sm" onClick={() => handleRegister(evt)}>
                    Register
                  </PrimaryButton>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(detailEvent)}
        onClose={() => setDetailEvent(null)}
        title={detailEvent?.title || ''}
        description={
          detailEvent ? `${detailEvent.category} · Organized by ${detailEvent.organizer}` : ''
        }
      >
        {detailEvent && (
          <div className="space-y-4">
            <p className="text-sm text-[#374151] dark:text-[#D1D5DB] leading-relaxed">
              {detailEvent.description}
            </p>
            <div className="rounded-lg bg-[#F8F8F6] dark:bg-[#171A21] border border-[#E7E7E2] dark:border-[#232730] p-4 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
                <span>
                  {detailEvent.date} · {detailEvent.time}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
                <span>{detailEvent.venue}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-[#FF8A00]" aria-hidden="true" />
                <span>{detailEvent.seatsLeft} seats remaining</span>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <SecondaryButton onClick={() => setDetailEvent(null)}>Close</SecondaryButton>
              <PrimaryButton
                onClick={() => {
                  const current = events.find((e) => e.id === detailEvent.id) || detailEvent;
                  handleRegister(current);
                  setDetailEvent(null);
                }}
              >
                {detailEvent.registered ? 'Cancel Registration' : 'Confirm Registration'}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

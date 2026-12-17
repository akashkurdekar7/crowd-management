import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

import { useSites } from '../hooks/useSites';
import { getEntryExit } from '../services/analytics.service';

import { getStartOfDayForDateUtc, getEndOfDayUtc, getTodayDateInTimezone } from '../utils/date';

import AppLoader from '../components/ui/Loader';

import type { EntryExitRecord, EntryExitResponse } from '../types/analytics';

const PAGE_SIZE = 10;

function formatDwellTime(minutes: number | null) {
  if (minutes === null || !Number.isFinite(minutes) || minutes < 0) {
    return '—';
  }

  if (minutes < 60) {
    return `${minutes.toFixed(1)} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);

  return `${hours}h ${remainingMinutes}m`;
}

function formatGender(gender: string | null | undefined) {
  if (!gender) return '—';

  const normalized = gender.trim().toLowerCase();

  if (normalized === 'male') return 'Male';
  if (normalized === 'female') return 'Female';

  return gender;
}

function SeverityBadge({ severity }: { severity: string }) {
  const normalized = severity?.toLowerCase() ?? '';

  const styles: Record<string, string> = {
    high: 'bg-red-50 text-red-700 ring-red-200',
    medium: 'bg-amber-50 text-amber-700 ring-amber-200',
    low: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        styles[normalized] ?? 'bg-slate-100 text-slate-700 ring-slate-200'
      }`}
    >
      {severity || 'Unknown'}
    </span>
  );
}

function EntryRow({ record }: { record: EntryExitRecord }) {
  return (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
      <td className="whitespace-nowrap px-5 py-4">
        <div className="font-medium text-slate-800">{record.personName || 'Unknown visitor'}</div>
        <div className="mt-1 text-xs text-slate-400">{record.personId}</div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">{formatGender(record.gender)}</td>

      <td className="px-5 py-4">
        <div className="text-sm text-slate-700">{record.zoneName || '—'}</div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{record.entryLocal || '—'}</td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{record.exitLocal || '—'}</td>

      <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-slate-700">
        {formatDwellTime(record.dwellMinutes)}
      </td>

      <td className="px-5 py-4">
        <SeverityBadge severity={record.severity} />
      </td>
    </tr>
  );
}

function MobileEntryCard({ record }: { record: EntryExitRecord }) {
  return (
    <article className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-slate-900">{record.personName || 'Unknown visitor'}</h3>

          <p className="mt-1 break-all text-xs text-slate-400">{record.personId}</p>
        </div>

        <SeverityBadge severity={record.severity} />
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div>
          <p className="text-xs text-slate-500">Gender</p>
          <p className="mt-1 text-sm font-medium text-slate-800">{formatGender(record.gender)}</p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Zone</p>
          <p className="mt-1 break-words text-sm font-medium text-slate-800">{record.zoneName || '—'}</p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Entry Time</p>
          <p className="mt-1 text-sm text-slate-700">{record.entryLocal || '—'}</p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Exit Time</p>
          <p className="mt-1 text-sm text-slate-700">{record.exitLocal || '—'}</p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Dwell Time</p>
          <p className="mt-1 text-sm font-medium text-slate-800">{formatDwellTime(record.dwellMinutes)}</p>
        </div>
      </div>
    </article>
  );
}

export default function CrowdEntriesPage() {
  const { selectedSite, isLoading: isSiteLoading } = useSites();

  const [records, setRecords] = useState<EntryExitRecord[]>([]);
  const [pagination, setPagination] = useState<EntryExitResponse | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedDate, setSelectedDate] = useState('');

  const requestId = useRef(0);

  const dateValue = selectedDate || (selectedSite ? getTodayDateInTimezone(selectedSite.timezone) : '');

  useEffect(() => {
    let cancelled = false;
    const currentRequest = ++requestId.current;

    if (!selectedSite) {
      return () => {
        cancelled = true;
        requestId.current += 1;
      };
    }

    void Promise.resolve().then(async () => {
      if (cancelled) return;

      setIsLoading(true);
      setError('');
      setRecords([]);
      setPagination(null);

      try {
        const response = await getEntryExit({
          siteId: selectedSite.siteId,
          fromUtc: getStartOfDayForDateUtc(dateValue, selectedSite.timezone),
          toUtc: getEndOfDayUtc(dateValue, selectedSite.timezone),
          pageSize: PAGE_SIZE,
          pageNumber,
        });

        if (cancelled || currentRequest !== requestId.current) return;

        setRecords(response.records);
        setPagination(response);
      } catch (err: unknown) {
        if (cancelled || currentRequest !== requestId.current) return;

        if (axios.isAxiosError(err)) {
          setError(
            err.response?.status === 401
              ? 'Your session has expired. Please sign in again.'
              : 'Unable to load visitor records. Please try again.',
          );
        } else {
          setError('An unexpected error occurred.');
        }

        setRecords([]);
        setPagination(null);
      } finally {
        if (!cancelled && currentRequest === requestId.current) {
          setIsLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
      requestId.current += 1;
    };
  }, [selectedSite, pageNumber, refreshKey, dateValue]);

  const totalRecords = pagination?.totalRecords ?? 0;
  const totalPages = pagination?.totalPages ?? 0;

  const startRecord = totalRecords === 0 ? 0 : (pageNumber - 1) * PAGE_SIZE + 1;

  const endRecord = Math.min(pageNumber * PAGE_SIZE, totalRecords);

  if (isSiteLoading) {
    return <AppLoader label="Loading site information..." fullScreen />;
  }

  if (!selectedSite) {
    return (
      <section className="p-6">
        <h1 className="text-2xl font-bold text-slate-800">Crowd Entries</h1>
        <p className="mt-2 text-sm text-slate-500">Select a site to view visitor records.</p>
      </section>
    );
  }

  return (
    <main className="min-w-0 space-y-6 p-3 sm:p-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Crowd Entries</h1>
          <p className="mt-1 text-sm text-slate-500">View visitor entry and exit records for {selectedSite.name}.</p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 sm:flex-none">
            <label htmlFor="entries-date" className="mb-1 block text-xs font-medium text-slate-500">
              Activity date
            </label>

            <input
              id="entries-date"
              type="date"
              value={dateValue}
              max={getTodayDateInTimezone(selectedSite.timezone)}
              onChange={(event) => {
                setSelectedDate(event.target.value);
                setPageNumber(1);
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 sm:w-auto"
            />
          </div>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Visitor records */}
      <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold text-slate-900">Visitor Records</h2>
            <p className="mt-1 text-xs text-slate-500">Entry and exit activity for {dateValue}</p>
          </div>

          <span className="text-sm text-slate-500">{totalRecords.toLocaleString('en-IN')} records</span>
        </div>

        {/* Mobile cards */}
        <div className="space-y-3 p-3 md:hidden">
          {isLoading ? (
            <AppLoader label="Loading visitor records..." />
          ) : error ? (
            <p className="py-8 text-center text-sm text-slate-500">Visitor records could not be loaded.</p>
          ) : records.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No visitor records found for this period.</p>
          ) : (
            records.map((record) => <MobileEntryCard key={`${record.personId}-${record.entryUtc}`} record={record} />)
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-5 py-3">
                  Visitor
                </th>
                <th scope="col" className="px-5 py-3">
                  Gender
                </th>
                <th scope="col" className="px-5 py-3">
                  Zone
                </th>
                <th scope="col" className="px-5 py-3">
                  Entry Time
                </th>
                <th scope="col" className="px-5 py-3">
                  Exit Time
                </th>
                <th scope="col" className="px-5 py-3">
                  Dwell Time
                </th>
                <th scope="col" className="px-5 py-3">
                  Severity
                </th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10">
                    <AppLoader label="Loading visitor records..." />
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-slate-500">
                    Visitor records could not be loaded.
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-slate-500">
                    No visitor records found for this period.
                  </td>
                </tr>
              ) : (
                records.map((record) => <EntryRow key={`${record.personId}-${record.entryUtc}`} record={record} />)
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-sm text-slate-500">
            Showing {startRecord}–{endRecord} of {totalRecords.toLocaleString('en-IN')}
          </p>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-sm text-slate-500">
              Page {pageNumber} of {Math.max(totalPages, 1)}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={isLoading || pageNumber <= 1}
                onClick={() => setPageNumber((current) => current - 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                aria-label="Next page"
                disabled={isLoading || totalPages === 0 || pageNumber >= totalPages}
                onClick={() => setPageNumber((current) => current + 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

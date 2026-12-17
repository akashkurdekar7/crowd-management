import { Activity, Clock3, Users, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import Loader from '../components/ui/Loader';

import { useSites } from '../hooks/useSites';
import { useDashboardAnalytics } from '../hooks/useDashboardAnalytics';
import { useCrowdSocketContext } from '../hooks/useCrowdSocketContext';

import MetricCard from '../components/dashboard/MetricCard';

import { lazy, Suspense } from 'react';

const OccupancyChart = lazy(() => import('../components/dashboard/OccupancyChart'));

const DemographicsPanel = lazy(() => import('../components/dashboard/DemographicsPanel'));

function formatNumber(value: number | undefined) {
  return value === undefined ? '—' : value.toLocaleString('en-IN');
}

function calculatePercentageChange(
  current: number | null | undefined,
  previous: number | null | undefined,
): number | null {
  if (
    current == null ||
    previous == null ||
    !Number.isFinite(current) ||
    !Number.isFinite(previous) ||
    previous === 0
  ) {
    return null;
  }

  return ((current - previous) / previous) * 100;
}
function formatDwellTime(minutes: number | undefined) {
  if (minutes === undefined) return '—';

  if (minutes < 60) {
    return `${minutes.toFixed(1)} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);

  return `${hours}h ${remainingMinutes}m`;
}

export default function OverviewPage() {
  const { selectedSite, isLoading: isSiteLoading } = useSites();

  const {
    footfall,
    dwell,
    occupancy,
    demographics,
    yesterdayFootfall,
    yesterdayDwell,
    isLoading,
    error,
    comparisonError,
    refresh,
  } = useDashboardAnalytics(selectedSite?.siteId ?? '', selectedSite?.timezone ?? '');

  const footfallChange = calculatePercentageChange(footfall?.footfall, yesterdayFootfall?.footfall);

  const dwellChange = calculatePercentageChange(dwell?.avgDwellMinutes, yesterdayDwell?.avgDwellMinutes);
  const { status: socketStatus, occupancy: liveOccupancy } = useCrowdSocketContext();

  const latestOccupancy = occupancy?.buckets.at(-1)?.avg;

  if (isSiteLoading) {
    return (
      <section className="p-6">
        <p className="text-sm text-slate-500">Loading site information...</p>
      </section>
    );
  }

  if (!selectedSite) {
    return (
      <section className="p-6">
        <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
        <p className="mt-2 text-sm text-slate-500">Select an available site to view its analytics.</p>
      </section>
    );
  }

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
          <p className="mt-1 text-sm text-slate-500">Crowd analytics for {selectedSite.name}</p>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* API error */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{error}</span>

          <button type="button" onClick={() => void refresh()} className="font-semibold underline">
            Try again
          </button>
        </div>
      )}

      {comparisonError && (
        <p className="text-sm text-amber-700" role="status">
          {comparisonError}
        </p>
      )}
      {/* Analytics metrics */}
      <section aria-label="Crowd analytics metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Today's Footfall"
          value={formatNumber(footfall?.footfall)}
          description="Total entry events today"
          icon={Users}
          iconColor="text-blue-600"
          iconBackground="bg-blue-50"
          comparison={{
            percentage: footfallChange,
            label: 'vs yesterday',
          }}
        />

        <MetricCard
          title="Average Dwell Time"
          value={formatDwellTime(dwell?.avgDwellMinutes)}
          description={dwell ? `${formatNumber(dwell.dwellRecords)} dwell records` : 'Average visitor duration'}
          icon={Clock3}
          iconColor="text-violet-600"
          comparison={{
            percentage: dwellChange,
            label: 'vs yesterday',
          }}
          iconBackground="bg-violet-50"
        />

        <MetricCard
          title="Hourly Average Occupancy"
          value={latestOccupancy === undefined ? '—' : formatNumber(Math.round(latestOccupancy))}
          description="Latest available hourly average"
          icon={Activity}
          iconColor="text-teal-600"
          iconBackground="bg-teal-50"
        />

        <MetricCard
          title="Live Occupancy (Local Demo)"
          value={liveOccupancy ? formatNumber(liveOccupancy.totalOccupancy) : '—'}
          description={socketStatus === 'connected' ? 'Updated through Socket.IO' : 'Waiting for simulator connection'}
          icon={Activity}
          iconColor="text-emerald-600"
          iconBackground="bg-emerald-50"
        />
      </section>

      {/* Analytics loading state */}
      {isLoading && <Loader label="Loading dashboard analytics..." />}

      {/* Local simulator connection and zone occupancy */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Live Zone Occupancy</h2>
            <p className="mt-1 text-sm text-slate-500">Real-time occupancy from the local Socket.IO simulator</p>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
              socketStatus === 'connected'
                ? 'bg-emerald-50 text-emerald-700'
                : socketStatus === 'connecting'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-red-50 text-red-700'
            }`}
          >
            {socketStatus === 'connected' ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}

            {socketStatus.charAt(0).toUpperCase() + socketStatus.slice(1)}
          </div>
        </div>

        {liveOccupancy && liveOccupancy.zones.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {liveOccupancy.zones.map((zone) => (
              <div key={zone.zoneId} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-600">{zone.zoneName}</p>

                <p className="mt-2 text-2xl font-bold text-slate-900">{formatNumber(zone.occupancy)}</p>

                <p className="mt-1 text-xs text-slate-500">People currently present</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-32 items-center justify-center text-center text-sm text-slate-500">
            {socketStatus === 'connected'
              ? 'Waiting for live occupancy data...'
              : 'Connect the local simulator to view live zone occupancy.'}
          </div>
        )}

        <p className="mt-4 text-xs text-slate-400">
          Demonstration data only. This local simulator is separate from the official Kloudspot analytics API.
        </p>
      </section>

      {/* Occupancy timeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">Occupancy Timeline</h2>
          <p className="mt-1 text-sm text-slate-500">Average people present per hour</p>
        </div>

        {occupancy ? (
          <Suspense fallback={<Loader label="Loading occupancy chart..." />}>
            <OccupancyChart data={occupancy.buckets} timezone={occupancy.timezone} />
          </Suspense>
        ) : (
          <div className="flex h-72 items-center justify-center text-sm text-slate-500">
            {isLoading ? 'Loading occupancy data...' : 'Occupancy data is not available.'}
          </div>
        )}
      </section>

      {/* Visitor demographics */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">Visitor Demographics</h2>
          <p className="mt-1 text-sm text-slate-500">Gender distribution and hourly trends</p>
        </div>

        {demographics ? (
          <Suspense fallback={<Loader label="Loading demographics chart..." />}>
            <DemographicsPanel data={demographics.buckets} timezone={demographics.timezone} />
          </Suspense>
        ) : (
          <div className="flex h-64 items-center justify-center text-sm text-slate-500">
            {isLoading ? 'Loading demographics...' : 'Demographics data is not available.'}
          </div>
        )}
      </section>
    </main>
  );
}

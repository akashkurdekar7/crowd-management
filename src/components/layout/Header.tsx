import { useEffect, useState } from 'react';
import { Bell, ChevronDown, Globe2, X, BellOff, ArrowDownLeft, ArrowUpRight, Trash2 } from 'lucide-react';

import { useSites } from '../../hooks/useSites';
import { useCrowdSocketContext } from '../../hooks/useCrowdSocketContext';

export default function Header() {
  const { sites, selectedSiteId, setSelectedSiteId, isLoading, error } = useSites();

  const { status, alerts, clearAlerts } = useCrowdSocketContext();

  const [isAlertsOpen, setIsAlertsOpen] = useState(false);

  useEffect(() => {
    if (!isAlertsOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAlertsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAlertsOpen]);

  const connectionLabel = {
    connected: 'Simulator connected',
    connecting: 'Connecting...',
    disconnected: 'Disconnected',
    error: 'Connection error',
  }[status];

  return (
    <>
      <header className="relative z-20 flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Crowd Solutions</h2>
          <p className="text-xs text-slate-500">Crowd Management System</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <label>
            <span className="sr-only">Select site</span>
            <select
              value={selectedSiteId}
              onChange={(event) => setSelectedSiteId(event.target.value)}
              disabled={isLoading || sites.length === 0}
              className="max-w-44 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-600 disabled:opacity-60"
            >
              {isLoading && <option value="">Loading sites...</option>}
              {!isLoading && sites.length === 0 && <option value="">No sites available</option>}
              {sites.map((site) => (
                <option key={site.siteId} value={site.siteId}>
                  {site.name}
                </option>
              ))}
            </select>
          </label>

          <div className="hidden items-center gap-2 text-sm text-slate-600 sm:flex">
            <Globe2 size={17} />
            <span>English</span>
            <ChevronDown size={15} />
          </div>

          <button
            type="button"
            aria-label={`Open notifications, ${alerts.length} recent alerts`}
            aria-expanded={isAlertsOpen}
            onClick={() => setIsAlertsOpen(true)}
            className="relative rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-teal-700"
          >
            <Bell size={20} />
            {alerts.length > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {alerts.length > 99 ? '99+' : alerts.length}
              </span>
            )}
          </button>

          <div className="flex items-center gap-3 border-l border-slate-200 pl-3 sm:pl-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-800">
              U
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">User</p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="w-full text-xs text-red-600">
            {error}
          </p>
        )}
      </header>

      {/* Alerts drawer */}
      <div
        aria-hidden={!isAlertsOpen}
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          isAlertsOpen ? 'visible opacity-100' : 'invisible pointer-events-none opacity-0'
        }`}
      >
        <button
          type="button"
          aria-label="Close notifications"
          tabIndex={isAlertsOpen ? 0 : -1}
          onClick={() => setIsAlertsOpen(false)}
          className="absolute inset-0 h-full w-full bg-slate-950/40 backdrop-blur-[2px]"
        />

        <aside
          id="alerts-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="alerts-title"
          className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isAlertsOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5">
            <div>
              <h2 id="alerts-title" className="text-lg font-semibold text-slate-800">
                Notifications
              </h2>
              <p className="mt-1 text-xs text-slate-500">{alerts.length} recent visitor alerts</p>
            </div>

            <button
              type="button"
              aria-label="Close notifications"
              onClick={() => setIsAlertsOpen(false)}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <span className="flex items-center gap-2 text-xs text-slate-500">
              <span
                className={`h-2 w-2 rounded-full ${
                  status === 'connected' ? 'bg-emerald-500' : status === 'connecting' ? 'bg-amber-500' : 'bg-red-500'
                }`}
              />
              {connectionLabel}
            </span>

            <button
              type="button"
              onClick={clearAlerts}
              disabled={alerts.length === 0}
              className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 disabled:opacity-40"
            >
              <Trash2 size={14} />
              Clear all
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {alerts.length === 0 ? (
              <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                  <BellOff size={28} className="text-slate-400" />
                </div>
                <h3 className="font-semibold text-slate-800">No alerts yet</h3>
                <p className="mt-2 max-w-xs text-sm text-slate-500">
                  Visitor entry and exit alerts will appear here when the local simulator generates events.
                </p>
              </div>
            ) : (
              alerts.map((alert) => (
                <article key={alert.eventId} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg p-2 ${
                          alert.action === 'entry' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-700'
                        }`}
                      >
                        {alert.action === 'entry' ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                      </span>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">Visitor {alert.action}</p>
                        <p className="text-xs text-slate-500">{alert.visitorName}</p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase ${
                        alert.severity === 'high'
                          ? 'bg-red-100 text-red-700'
                          : alert.severity === 'medium'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {alert.severity}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                    <span>{alert.zoneName}</span>
                    <time dateTime={alert.timestamp}>{new Date(alert.timestamp).toLocaleTimeString()}</time>
                  </div>
                </article>
              ))
            )}
          </div>

          <div className="border-t border-slate-200 px-5 py-4">
            <p className="text-center text-xs text-slate-400">Local simulator · Demonstration data</p>
          </div>
        </aside>
      </div>
    </>
  );
}

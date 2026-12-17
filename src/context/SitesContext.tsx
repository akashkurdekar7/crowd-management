import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import axios from 'axios';
import { getSites } from '../services/site.service';
import { useAuth } from '../hooks/useAuth';
import { SitesContext } from './SitesContext';
import type { Site } from '../types/site';

export function SitesProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();

  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshSites = useCallback(async () => {
    if (!isAuthenticated) return;

    setIsLoading(true);
    setError('');

    try {
      const data = await getSites();

      setSites(data);
      setSelectedSiteId((current) =>
        data.some((site) => site.siteId === current) ? current : (data[0]?.siteId ?? ''),
      );
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError('Your session is unauthorized. Please sign in again.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to load sites.');
      }

      setSites([]);
      setSelectedSiteId('');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let cancelled = false;

    // Defer the operation so the effect itself does not synchronously
    // trigger React state updates.
    void Promise.resolve().then(() => {
      if (cancelled) return;

      if (isAuthenticated) {
        void refreshSites();
      } else {
        setSites([]);
        setSelectedSiteId('');
        setError('');
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, refreshSites]);

  const selectedSite = useMemo(
    () => sites.find((site) => site.siteId === selectedSiteId) ?? null,
    [sites, selectedSiteId],
  );

  const value = useMemo(
    () => ({
      sites,
      selectedSite,
      selectedSiteId,
      setSelectedSiteId,
      isLoading,
      error,
      refreshSites,
    }),
    [sites, selectedSite, selectedSiteId, isLoading, error, refreshSites],
  );

  return <SitesContext.Provider value={value}>{children}</SitesContext.Provider>;
}

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

import { getFootfall, getDwell, getOccupancy, getDemographics } from '../services/analytics.service';

import type { FootfallResponse, DwellResponse, OccupancyResponse, DemographicsResponse } from '../types/analytics';

interface DashboardAnalytics {
  footfall: FootfallResponse | null;
  dwell: DwellResponse | null;
  occupancy: OccupancyResponse | null;
  demographics: DemographicsResponse | null;
}

const initialAnalytics: DashboardAnalytics = {
  footfall: null,
  dwell: null,
  occupancy: null,
  demographics: null,
};

export function useDashboardAnalytics(siteId: string) {
  const [analytics, setAnalytics] = useState<DashboardAnalytics>(initialAnalytics);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async () => {
    if (!siteId) {
      setAnalytics(initialAnalytics);
      setError('');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');

    const now = Date.now();
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const params = {
      siteId,
      fromUtc: startOfDay.getTime(),
      toUtc: now,
    };

    try {
      const [footfall, dwell, occupancy, demographics] = await Promise.all([
        getFootfall(params),
        getDwell(params),
        getOccupancy(params),
        getDemographics(params),
      ]);

      setAnalytics({
        footfall,
        dwell,
        occupancy,
        demographics,
      });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.status === 401
            ? 'Your session has expired. Please sign in again.'
            : 'Unable to load dashboard analytics.',
        );
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    let cancelled = false;

    void Promise.resolve().then(() => {
      if (!cancelled) {
        void fetchAnalytics();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [fetchAnalytics]);

  return {
    ...analytics,
    isLoading,
    error,
    refresh: fetchAnalytics,
  };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';

import { getFootfall, getDwell, getOccupancy, getDemographics } from '../services/analytics.service';

import { getStartOfDayUtc } from '../utils/date';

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

function measureRequest<T>(name: string, request: () => Promise<T>): Promise<T> {
  const startedAt = performance.now();

  return request().finally(() => {
    if (import.meta.env.DEV) {
      const duration = performance.now() - startedAt;

      console.info(`[Dashboard API] ${name}: ${duration.toFixed(2)} ms`);
    }
  });
}

export function useDashboardAnalytics(siteId: string, timeZone: string) {
  const [analytics, setAnalytics] = useState<DashboardAnalytics>(initialAnalytics);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const requestId = useRef(0);

  const fetchAnalytics = useCallback(async () => {
    const currentRequest = ++requestId.current;

    if (!siteId || !timeZone) {
      setAnalytics(initialAnalytics);
      setIsLoading(false);
      setError('');
      return;
    }

    setIsLoading(true);
    setError('');
    setAnalytics(initialAnalytics);

    const params = {
      siteId,
      fromUtc: getStartOfDayUtc(timeZone),
      toUtc: Date.now(),
    };

    const startedAt = performance.now();

    try {
      const [footfall, dwell, occupancy, demographics] = await Promise.all([
        measureRequest('Footfall', () => getFootfall(params)),
        measureRequest('Dwell', () => getDwell(params)),
        measureRequest('Occupancy', () => getOccupancy(params)),
        measureRequest('Demographics', () => getDemographics(params)),
      ]);

      if (currentRequest !== requestId.current) return;

      setAnalytics({
        footfall,
        dwell,
        occupancy,
        demographics,
      });
    } catch (err: unknown) {
      if (currentRequest !== requestId.current) return;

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
      const totalDuration = performance.now() - startedAt;

      if (import.meta.env.DEV) {
        console.info(`[Dashboard API] All analytics completed: ${totalDuration.toFixed(2)} ms`);
      }

      if (currentRequest === requestId.current) {
        setIsLoading(false);
      }
    }
  }, [siteId, timeZone]);

  useEffect(() => {
    let cancelled = false;

    void Promise.resolve().then(() => {
      if (!cancelled) {
        void fetchAnalytics();
      }
    });

    return () => {
      cancelled = true;
      requestId.current += 1;
    };
  }, [fetchAnalytics]);

  return {
    ...analytics,
    isLoading,
    error,
    refresh: fetchAnalytics,
  };
}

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
      console.info(`[Dashboard API] ${name}: ${(performance.now() - startedAt).toFixed(2)} ms`);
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

    const isCurrentRequest = () => currentRequest === requestId.current;

    const requests = [
      measureRequest('Footfall', () => getFootfall(params)).then((data) => {
        if (isCurrentRequest()) {
          setAnalytics((current) => ({
            ...current,
            footfall: data,
          }));
        }
      }),

      measureRequest('Dwell', () => getDwell(params)).then((data) => {
        if (isCurrentRequest()) {
          setAnalytics((current) => ({
            ...current,
            dwell: data,
          }));
        }
      }),

      measureRequest('Occupancy', () => getOccupancy(params)).then((data) => {
        if (isCurrentRequest()) {
          setAnalytics((current) => ({
            ...current,
            occupancy: data,
          }));
        }
      }),

      measureRequest('Demographics', () => getDemographics(params)).then((data) => {
        if (isCurrentRequest()) {
          setAnalytics((current) => ({
            ...current,
            demographics: data,
          }));
        }
      }),
    ];

    try {
      const results = await Promise.allSettled(requests);

      if (!isCurrentRequest()) return;

      const failedRequests = results.filter((result) => result.status === 'rejected');

      if (failedRequests.length > 0) {
        const hasUnauthorizedError = failedRequests.some(
          (result) =>
            result.status === 'rejected' && axios.isAxiosError(result.reason) && result.reason.response?.status === 401,
        );

        setError(
          hasUnauthorizedError
            ? 'Your session has expired. Please sign in again.'
            : 'Some dashboard analytics could not be loaded.',
        );
      }
    } catch {
      if (isCurrentRequest()) {
        setError('An unexpected error occurred.');
      }
    } finally {
      if (import.meta.env.DEV) {
        console.info(`[Dashboard API] All analytics completed: ${(performance.now() - startedAt).toFixed(2)} ms`);
      }

      if (isCurrentRequest()) {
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

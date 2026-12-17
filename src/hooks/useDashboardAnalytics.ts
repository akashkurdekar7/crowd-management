import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';

import { getFootfall, getDwell, getOccupancy, getDemographics } from '../services/analytics.service';

import {
  getStartOfDayUtc,
  getStartOfDayForDateUtc,
  getEndOfDayUtc,
  getTodayDateInTimezone,
  getYesterdayDateInTimezone,
} from '../utils/date';

import type { FootfallResponse, DwellResponse, OccupancyResponse, DemographicsResponse } from '../types/analytics';

interface DashboardAnalytics {
  footfall: FootfallResponse | null;
  dwell: DwellResponse | null;
  occupancy: OccupancyResponse | null;
  demographics: DemographicsResponse | null;
}

interface DashboardComparisons {
  yesterdayFootfall: FootfallResponse | null;
  yesterdayDwell: DwellResponse | null;
}

const initialAnalytics: DashboardAnalytics = {
  footfall: null,
  dwell: null,
  occupancy: null,
  demographics: null,
};

const initialComparisons: DashboardComparisons = {
  yesterdayFootfall: null,
  yesterdayDwell: null,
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

  const [comparisons, setComparisons] = useState<DashboardComparisons>(initialComparisons);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [comparisonError, setComparisonError] = useState('');

  const requestId = useRef(0);

  const fetchAnalytics = useCallback(async () => {
    const currentRequest = ++requestId.current;

    if (!siteId || !timeZone) {
      setAnalytics(initialAnalytics);
      setComparisons(initialComparisons);
      setIsLoading(false);
      setError('');
      setComparisonError('');
      return;
    }

    setIsLoading(true);
    setError('');
    setComparisonError('');
    setAnalytics(initialAnalytics);
    setComparisons(initialComparisons);

    const now = new Date();
    const today = getTodayDateInTimezone(timeZone);
    const yesterday = getYesterdayDateInTimezone(timeZone);

    const todayParams = {
      siteId,
      fromUtc: getStartOfDayUtc(timeZone, now),
      toUtc: now.getTime(),
    };

    const yesterdayParams = {
      siteId,
      fromUtc: getStartOfDayForDateUtc(yesterday, timeZone),
      toUtc: getEndOfDayUtc(yesterday, timeZone),
    };

    const startedAt = performance.now();

    const isCurrentRequest = () => currentRequest === requestId.current;

    const requests = [
      measureRequest('Footfall (today)', () => getFootfall(todayParams)).then((data) => {
        if (isCurrentRequest()) {
          setAnalytics((current) => ({
            ...current,
            footfall: data,
          }));
        }
      }),

      measureRequest('Dwell (today)', () => getDwell(todayParams)).then((data) => {
        if (isCurrentRequest()) {
          setAnalytics((current) => ({
            ...current,
            dwell: data,
          }));
        }
      }),

      measureRequest('Occupancy (today)', () => getOccupancy(todayParams)).then((data) => {
        if (isCurrentRequest()) {
          setAnalytics((current) => ({
            ...current,
            occupancy: data,
          }));
        }
      }),

      measureRequest('Demographics (today)', () => getDemographics(todayParams)).then((data) => {
        if (isCurrentRequest()) {
          setAnalytics((current) => ({
            ...current,
            demographics: data,
          }));
        }
      }),

      measureRequest('Footfall (yesterday)', () => getFootfall(yesterdayParams)).then((data) => {
        if (isCurrentRequest()) {
          setComparisons((current) => ({
            ...current,
            yesterdayFootfall: data,
          }));
        }
      }),

      measureRequest('Dwell (yesterday)', () => getDwell(yesterdayParams)).then((data) => {
        if (isCurrentRequest()) {
          setComparisons((current) => ({
            ...current,
            yesterdayDwell: data,
          }));
        }
      }),
    ];

    try {
      const results = await Promise.allSettled(requests);

      if (!isCurrentRequest()) return;

      const mainFailures = results.slice(0, 4).filter((result) => result.status === 'rejected');

      const comparisonFailures = results.slice(4).filter((result) => result.status === 'rejected');

      if (mainFailures.length > 0) {
        const hasUnauthorizedError = mainFailures.some(
          (result) =>
            result.status === 'rejected' && axios.isAxiosError(result.reason) && result.reason.response?.status === 401,
        );

        setError(
          hasUnauthorizedError
            ? 'Your session has expired. Please sign in again.'
            : 'Some dashboard analytics could not be loaded.',
        );
      }

      if (comparisonFailures.length > 0) {
        const hasUnauthorizedError = comparisonFailures.some(
          (result) =>
            result.status === 'rejected' && axios.isAxiosError(result.reason) && result.reason.response?.status === 401,
        );

        setComparisonError(
          hasUnauthorizedError
            ? 'Your session has expired. Please sign in again.'
            : 'Yesterday comparison data is unavailable.',
        );
      }

      if (import.meta.env.DEV) {
        console.info(`[Dashboard API] Comparison date: ${yesterday}`);
        console.info(`[Dashboard API] Current date: ${today}`);
      }
    } finally {
      if (import.meta.env.DEV) {
        console.info(`[Dashboard API] All six requests completed: ${(performance.now() - startedAt).toFixed(2)} ms`);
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
    ...comparisons,
    isLoading,
    error,
    comparisonError,
    refresh: fetchAnalytics,
  };
}

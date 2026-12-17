import api from './api';
import type {
  AnalyticsRequest,
  FootfallResponse,
  DwellResponse,
  OccupancyResponse,
  DemographicsResponse,
  EntryExitRequest,
  EntryExitResponse,
} from '../types/analytics';

export async function getFootfall(params: AnalyticsRequest): Promise<FootfallResponse> {
  const { data } = await api.post<FootfallResponse>('/api/analytics/footfall', params);

  return data;
}

export async function getDwell(params: AnalyticsRequest): Promise<DwellResponse> {
  const { data } = await api.post<DwellResponse>('/api/analytics/dwell', params);

  return data;
}

export async function getOccupancy(params: AnalyticsRequest): Promise<OccupancyResponse> {
  const { data } = await api.post<OccupancyResponse>('/api/analytics/occupancy', params);

  return data;
}

export async function getDemographics(params: AnalyticsRequest): Promise<DemographicsResponse> {
  const { data } = await api.post<DemographicsResponse>('/api/analytics/demographics', params);

  return data;
}

export async function getEntryExit(params: EntryExitRequest): Promise<EntryExitResponse> {
  const { data } = await api.post<EntryExitResponse>('/api/analytics/entry-exit', params);

  return data;
}

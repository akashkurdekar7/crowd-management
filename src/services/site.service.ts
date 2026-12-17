import api from './api';
import type { Site } from '../types/site';

export async function getSites(): Promise<Site[]> {
  const response = await api.get<Site[]>('/api/sites');

  if (!Array.isArray(response.data)) {
    throw new Error('Invalid sites response received from server.');
  }

  return response.data;
}

export async function getSiteById(siteId: string): Promise<Site> {
  const response = await api.get<Site[] | Site>(`/api/sites/${encodeURIComponent(siteId)}`);

  return response.data as Site;
}

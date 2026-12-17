import { createContext } from 'react';
import type { Site } from '../types/site';

export interface SitesContextValue {
  sites: Site[];
  selectedSite: Site | null;
  selectedSiteId: string;
  setSelectedSiteId: (siteId: string) => void;
  isLoading: boolean;
  error: string;
  refreshSites: () => Promise<void>;
}

export const SitesContext = createContext<SitesContextValue | null>(null);

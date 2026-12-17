import { createContext } from 'react';
import type { AlertEvent, LiveOccupancyEvent } from '../types/socket';

export type CrowdSocketStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface CrowdSocketContextValue {
  status: CrowdSocketStatus;
  alerts: AlertEvent[];
  occupancy: LiveOccupancyEvent | null;
  clearAlerts: () => void;
}

export const CrowdSocketContext = createContext<CrowdSocketContextValue | null>(null);

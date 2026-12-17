import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

import type { AlertEvent, LiveOccupancyEvent } from '../types/socket';

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export function useCrowdSocket(enabled = true) {
  const socketUrl = import.meta.env.VITE_SOCKET_URL;

  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');

  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [occupancy, setOccupancy] = useState<LiveOccupancyEvent | null>(null);

  useEffect(() => {
    if (!enabled || !socketUrl) {
      return;
    }

    let active = true;

    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 10000,
    });

    socket.on('connect', () => {
      if (active) {
        setConnectionStatus('connected');
      }
    });

    socket.on('disconnect', () => {
      if (active) {
        setConnectionStatus('disconnected');
      }
    });

    socket.on('connect_error', (error) => {
      if (active) {
        setConnectionStatus('error');
        console.error('[Local simulator]', error.message);
      }
    });
    socket.on('alert', (payload: AlertEvent) => {
      if (active) {
        setAlerts((current) => [payload, ...current].slice(0, 50));
      }
    });

    socket.on('live_occupancy', (payload: LiveOccupancyEvent) => {
      if (active) {
        setOccupancy(payload);
      }
    });

    return () => {
      active = false;
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [enabled, socketUrl]);

  const status: ConnectionStatus = !enabled || !socketUrl ? 'disconnected' : connectionStatus;

  return {
    status,
    alerts,
    occupancy,
    clearAlerts: () => setAlerts([]),
  };
}

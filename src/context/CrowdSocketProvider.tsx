import type { ReactNode } from 'react';
import { useCrowdSocket } from '../hooks/useCrowdSocket';
import { CrowdSocketContext } from './CrowdSocketContext';

interface Props {
  children: ReactNode;
}

export function CrowdSocketProvider({ children }: Props) {
  const socket = useCrowdSocket(import.meta.env.VITE_SOCKET_URL !== undefined);

  return <CrowdSocketContext.Provider value={socket}>{children}</CrowdSocketContext.Provider>;
}

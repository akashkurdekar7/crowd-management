import { useContext } from 'react';
import { CrowdSocketContext } from '../context/CrowdSocketContext';

export function useCrowdSocketContext() {
  const context = useContext(CrowdSocketContext);

  if (!context) {
    throw new Error('useCrowdSocketContext must be used inside CrowdSocketProvider');
  }

  return context;
}

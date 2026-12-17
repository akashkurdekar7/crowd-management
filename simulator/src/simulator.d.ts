import type { Server } from 'socket.io';
import type { ClientToServerEvents, InterServerEvents, ServerToClientEvents, SocketData } from './types.js';
type SimulatorSocketServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
export declare function configureSimulator(io: SimulatorSocketServer): void;
export declare function startSimulation(): boolean;
export declare function stopSimulation(): boolean;
export declare function resetSimulation(): void;
export declare function getSimulationStatus(): {
    running: boolean;
    totalOccupancy: number;
    zones: import("./types.js").ZoneOccupancy[];
};
export {};
//# sourceMappingURL=simulator.d.ts.map
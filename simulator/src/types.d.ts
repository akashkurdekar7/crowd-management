export type VisitorGender = 'male' | 'female';
export type VisitorAction = 'entry' | 'exit';
export type AlertSeverity = 'low' | 'medium' | 'high';
export interface Visitor {
    visitorId: string;
    visitorName: string;
    gender: VisitorGender;
    siteId: string;
    zoneId: string;
    zoneName: string;
    entryTime: string;
}
export interface AlertEvent {
    eventId: string;
    action: VisitorAction;
    visitorId: string;
    visitorName: string;
    siteId: string;
    zoneId: string;
    zoneName: string;
    severity: AlertSeverity;
    timestamp: string;
}
export interface ZoneOccupancy {
    zoneId: string;
    zoneName: string;
    occupancy: number;
}
export interface LiveOccupancyEvent {
    siteId: string;
    totalOccupancy: number;
    zones: ZoneOccupancy[];
    timestamp: string;
}
export interface ServerToClientEvents {
    alert: (payload: AlertEvent) => void;
    live_occupancy: (payload: LiveOccupancyEvent) => void;
}
export type ClientToServerEvents = Record<never, never>;
export type InterServerEvents = Record<never, never>;
export interface SocketData {
    connectedAt: string;
}
//# sourceMappingURL=types.d.ts.map
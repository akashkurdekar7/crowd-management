import type { Visitor, ZoneOccupancy, AlertSeverity } from './types.js';
export declare const SITE_ID = "LOCAL-DEMO-SITE";
export declare function getZones(): ZoneOccupancy[];
export declare function getTotalOccupancy(): number;
export declare function getRandomZone(): {
    zoneId: string;
    zoneName: string;
    capacity: number;
} | null;
export declare function createVisitor(): Visitor | null;
export declare function removeRandomVisitor(): Visitor | null;
export declare function getRandomVisitor(): Visitor | null;
export declare function getSeverity(zoneId: string): AlertSeverity;
export declare function getVisitorCount(): number;
export declare function resetOccupancy(): void;
//# sourceMappingURL=occupancy.d.ts.map
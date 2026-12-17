import type { Visitor, ZoneOccupancy, AlertSeverity } from './types.js';

export const SITE_ID = 'LOCAL-DEMO-SITE';

const zoneDefinitions = [
  { zoneId: 'ZONE-001', zoneName: 'Main Entrance', capacity: 100 },
  { zoneId: 'ZONE-002', zoneName: 'Retail Wing', capacity: 150 },
  { zoneId: 'ZONE-003', zoneName: 'Food Court', capacity: 120 },
  { zoneId: 'ZONE-004', zoneName: 'Entertainment Zone', capacity: 100 },
  { zoneId: 'ZONE-005', zoneName: 'Exit Area', capacity: 80 },
];

const firstNames = ['Aarav', 'Ishaan', 'Rohan', 'Arjun', 'Vihaan', 'Ananya', 'Diya', 'Meera', 'Aadhya', 'Sara'];

const lastNames = ['Sharma', 'Patel', 'Kumar', 'Reddy', 'Verma', 'Mehta', 'Rao', 'Gupta', 'Nair', 'Singh'];

const visitors = new Map<string, Visitor>();

function randomItem<T>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error('Cannot select a random item from an empty array.');
  }

  const index = Math.floor(Math.random() * items.length);
  return items[index]!;
}

export function getZones(): ZoneOccupancy[] {
  return zoneDefinitions.map((zone) => ({
    zoneId: zone.zoneId,
    zoneName: zone.zoneName,
    occupancy: [...visitors.values()].filter((visitor) => visitor.zoneId === zone.zoneId).length,
  }));
}

export function getTotalOccupancy(): number {
  return visitors.size;
}

export function getRandomZone() {
  const zones = getZones();

  const availableZones = zoneDefinitions.filter((zone) => {
    const current = zones.find((item) => item.zoneId === zone.zoneId);

    return current ? current.occupancy < zone.capacity : false;
  });

  if (availableZones.length === 0) {
    return null;
  }

  return randomItem(availableZones);
}

export function createVisitor(): Visitor | null {
  const zone = getRandomZone();

  if (!zone) {
    return null;
  }

  const visitorId = `VIS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  const visitor: Visitor = {
    visitorId,
    visitorName: `${randomItem(firstNames)} ${randomItem(lastNames)}`,
    gender: Math.random() < 0.5 ? 'male' : 'female',
    siteId: SITE_ID,
    zoneId: zone.zoneId,
    zoneName: zone.zoneName,
    entryTime: new Date().toISOString(),
  };

  visitors.set(visitorId, visitor);

  return visitor;
}

export function removeRandomVisitor(): Visitor | null {
  const activeVisitors = [...visitors.values()];

  if (activeVisitors.length === 0) {
    return null;
  }

  const visitor = randomItem(activeVisitors);

  visitors.delete(visitor.visitorId);

  return visitor;
}

export function getRandomVisitor(): Visitor | null {
  const activeVisitors = [...visitors.values()];

  return activeVisitors.length > 0 ? randomItem(activeVisitors) : null;
}

export function getSeverity(zoneId: string): AlertSeverity {
  const zone = zoneDefinitions.find((item) => item.zoneId === zoneId);

  if (!zone) {
    return 'low';
  }

  const currentOccupancy = getZones().find((item) => item.zoneId === zoneId)?.occupancy ?? 0;

  const percentage = (currentOccupancy / zone.capacity) * 100;

  if (percentage >= 80) return 'high';
  if (percentage >= 60) return 'medium';

  return 'low';
}

export function getVisitorCount(): number {
  return visitors.size;
}

export function resetOccupancy(): void {
  visitors.clear();
}

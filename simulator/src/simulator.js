import { createVisitor, getSeverity, getTotalOccupancy, getZones, removeRandomVisitor, resetOccupancy, SITE_ID, } from './occupancy.js';
const INTERVAL_MS = 2000;
const INITIAL_VISITORS = 25;
let simulationTimer = null;
let ioInstance = null;
function emitOccupancy() {
    if (!ioInstance)
        return;
    const payload = {
        siteId: SITE_ID,
        totalOccupancy: getTotalOccupancy(),
        zones: getZones(),
        timestamp: new Date().toISOString(),
    };
    ioInstance.emit('live_occupancy', payload);
}
function emitAlert(action, visitor) {
    if (!ioInstance || !visitor)
        return;
    const alert = {
        eventId: crypto.randomUUID(),
        action,
        visitorId: visitor.visitorId,
        visitorName: visitor.visitorName,
        siteId: visitor.siteId,
        zoneId: visitor.zoneId,
        zoneName: visitor.zoneName,
        severity: getSeverity(visitor.zoneId),
        timestamp: new Date().toISOString(),
    };
    ioInstance.emit('alert', alert);
}
function simulateMovement() {
    // Entries are slightly more frequent than exits.
    const shouldEnter = Math.random() < 0.6;
    if (shouldEnter) {
        const visitor = createVisitor();
        if (visitor) {
            emitAlert('entry', visitor);
            emitOccupancy();
            return;
        }
    }
    const visitor = removeRandomVisitor();
    if (visitor) {
        emitAlert('exit', visitor);
        emitOccupancy();
        return;
    }
    // If there are no visitors, try an entry.
    const newVisitor = createVisitor();
    if (newVisitor) {
        emitAlert('entry', newVisitor);
        emitOccupancy();
    }
}
export function configureSimulator(io) {
    ioInstance = io;
}
export function startSimulation() {
    if (simulationTimer) {
        return false;
    }
    // Seed an initial crowd without generating artificial entry alerts.
    for (let i = 0; i < INITIAL_VISITORS; i += 1) {
        createVisitor();
    }
    emitOccupancy();
    simulationTimer = setInterval(simulateMovement, INTERVAL_MS);
    console.log('Crowd simulation started.');
    return true;
}
export function stopSimulation() {
    if (!simulationTimer) {
        return false;
    }
    clearInterval(simulationTimer);
    simulationTimer = null;
    console.log('Crowd simulation stopped.');
    return true;
}
export function resetSimulation() {
    stopSimulation();
    resetOccupancy();
    emitOccupancy();
    console.log('Crowd simulation reset.');
}
export function getSimulationStatus() {
    return {
        running: simulationTimer !== null,
        totalOccupancy: getTotalOccupancy(),
        zones: getZones(),
    };
}
//# sourceMappingURL=simulator.js.map
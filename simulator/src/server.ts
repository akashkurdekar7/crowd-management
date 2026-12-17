import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { Server } from 'socket.io';

import type { ClientToServerEvents, InterServerEvents, ServerToClientEvents, SocketData } from './types.js';

import {
  configureSimulator,
  getSimulationStatus,
  resetSimulation,
  startSimulation,
  stopSimulation,
} from './simulator.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  }),
);

app.use(express.json());

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

configureSimulator(io);

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'crowd-management-simulator',
    timestamp: new Date().toISOString(),
  });
});

app.get('/simulation/status', (_req, res) => {
  res.json(getSimulationStatus());
});

app.post('/simulation/start', (_req, res) => {
  const started = startSimulation();

  if (!started) {
    res.status(409).json({
      message: 'Simulation is already running',
    });
    return;
  }

  res.status(200).json({
    message: 'Simulation started',
    ...getSimulationStatus(),
  });
});

app.post('/simulation/stop', (_req, res) => {
  const stopped = stopSimulation();

  if (!stopped) {
    res.status(409).json({
      message: 'Simulation is not running',
    });
    return;
  }

  res.status(200).json({
    message: 'Simulation stopped',
    ...getSimulationStatus(),
  });
});

app.post('/simulation/reset', (_req, res) => {
  resetSimulation();

  res.status(200).json({
    message: 'Simulation reset',
    ...getSimulationStatus(),
  });
});

io.on('connection', (socket) => {
  socket.data.connectedAt = new Date().toISOString();

  console.log(`Socket connected: ${socket.id}`);

  socket.emit('live_occupancy', {
    siteId: 'LOCAL-DEMO-SITE',
    totalOccupancy: getSimulationStatus().totalOccupancy,
    zones: getSimulationStatus().zones,
    timestamp: new Date().toISOString(),
  });

  socket.on('disconnect', (reason) => {
    console.log(`Socket disconnected: ${socket.id}`, reason);
  });
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log('-----------------------------------');
  console.log(' Crowd Management Simulator');
  console.log('-----------------------------------');
  console.log(`HTTP:      http://localhost:${PORT}`);
  console.log(`Health:    http://localhost:${PORT}/health`);
  console.log(`Socket.IO: ws://localhost:${PORT}`);
  console.log('-----------------------------------');
});

# Kloudspot – Crowd Management System

A responsive, real-time Crowd Management Dashboard built with React, TypeScript and modern frontend technologies as part of the Kloudspot Frontend Software Engineer technical assessment.

## Overview

The Crowd Management System provides a unified interface for monitoring crowd occupancy, visitor footfall, average dwell time, demographics and individual entry/exit records.

The application consumes backend-provided APIs and uses Socket.IO for real-time occupancy updates and alerts.

## Core Features

- Secure user authentication.
- Protected application routes.
- Live occupancy monitoring.
- Today's footfall analytics.
- Average visitor dwell time.
- Occupancy time-series visualization.
- Male vs Female demographic analytics.
- Paginated visitor entry/exit records.
- Real-time Socket.IO alerts.
- Responsive dashboard interface.
- Loading, empty and error states.

## Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Socket.IO Client
- Lucide React
- date-fns
- Vitest
- React Testing Library

## Project Structure

```text
crowd-management/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   ├── test/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js LTS
- npm
- Git

### Installation

```bash
git clone YOUR_REPOSITORY_URL
cd crowd-management
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=YOUR_API_BASE_URL
```

Never commit private credentials, tokens or secrets.

### Run Development Server

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Run Tests

```bash
npm run test:run
```

## Backend Integration

The application integrates with the Kloudspot-provided backend APIs for authentication, occupancy, footfall, dwell time, demographics and visitor entry/exit records.

Real-time updates are handled through Socket.IO.

Refer to the official Swagger documentation for request parameters, response structures and event contracts.

## Performance

Performance is considered throughout development.

Optimization priorities include:

- Route-based code splitting.
- Lazy loading.
- Optimized React rendering.
- Efficient API requests.
- Responsive and optimized visual assets.
- Efficient chart rendering.
- Lighthouse performance testing.

## Deployment

The frontend will be deployed using Vercel or another suitable static hosting platform.

**Live Demo:** To be added.

**GitHub Repository:** To be added.

## Assessment

Developed as part of the Kloudspot Frontend Software Engineer technical assessment.

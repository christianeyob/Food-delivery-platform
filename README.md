# Food Delivery Platform

A full-stack food delivery monorepo built with NestJS, Next.js, PostgreSQL, and Docker. The platform supports customers, restaurants, drivers, and admins through role-based dashboards.

## Tech Stack

- **Backend:** NestJS, TypeScript, Prisma, PostgreSQL
- **Frontend:** Next.js (App Router), TypeScript, TailwindCSS, shadcn/ui, TanStack Query, Zustand
- **Database:** PostgreSQL
- **Infrastructure:** Docker, Docker Compose, Turborepo
- **Authentication:** Better Auth (session-based auth for Next.js), integrated with NestJS API

## Monorepo Structure
.
├── apps/
│ ├── backend/ # NestJS REST API
│ └── web/ # Next.js frontend
├── docker-compose.yml
└── README.md

## Features

- Authentication and role-based access (customer, restaurant, driver, admin)
- Restaurant browsing, search, and menus
- Cart and order management
- Order tracking and delivery status updates
- Admin dashboard: analytics, orders, restaurants, users, settings
- Restaurant dashboard: menu management, orders, settings

## Authentication

Authentication is handled with Better Auth, providing secure session-based auth across the Next.js frontend. Role-based access control is enforced on both the frontend and the NestJS API.

Protected routes:
- `/admin/*` — admin only
- `/restaurant/*` — restaurant owners
- `/driver/*` — drivers
- `/profile`, `/orders`, `/cart` — authenticated customers

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm or npm
- Docker and Docker Compose

### Environment Setup


- cp apps/backend/.env.example apps/backend/.env
- cp apps/web/.env.example apps/web/.env.local

# Run the Database

- docker compose up -d db

# Run the Backend (NestJS)
- cd apps/backend
- npm install
- npx prisma migrate dev
- npm run start:dev
  Backend runs at http://localhost:3001
# Run the Frontend (Next.js)
- cd apps/web
- npm install
- npm run dev
 Frontend runs at http://localhost:3000

# API Overview

POST /api/auth/* — authentication handlers (signup, signin, session, signout)

GET /restaurants — list restaurants

GET /restaurants/:id — restaurant details and menu

POST /orders — create an order

GET /orders — list orders for the current user

PATCH /orders/:id/status — update order status (restaurant/driver)

GET /admin/analytics — admin analytics



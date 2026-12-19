# DevConnect — Developer Networking & Portfolio Platform

A full-stack developer networking platform built as a TypeScript monorepo (`client`, `server`, `shared`).

## Workspace Structure

- [`client/`](./client) — React 18 + Vite + Tailwind CSS + TanStack Query + Zustand + Socket.io Client
- [`server/`](./server) — Node.js + Express + TypeScript + Prisma (Neon PostgreSQL) + Socket.io + Cloudinary
- [`shared/`](./shared) — Shared TypeScript DTOs, API response envelopes, and validation constants
- [`docs/`](./docs) — [Architecture, Schema & API Docs](./docs/ARCHITECTURE_AND_API.md) and [Deployment & Demo Guide](./docs/DEMO_GUIDE.md)

## Core Features

- **Authentication:** Email/password registration & login (`httpOnly` JWT cookies) + GitHub OAuth 2.0
- **Developer Profiles & Showcase:** Editable bio/links/skills, Cloudinary avatar & project cover uploads (max 2MB), project CRUD
- **Technical Blog:** Markdown editor with live split-pane preview, syntax highlighting (`highlight.js`), tags, reading time, and drafts
- **Developer Discovery:** Search & filter by skills and location with paginated results
- **Connections & Endorsements:** Send/accept/reject/remove connection requests, mutual connections, and peer skill endorsements
- **Real-Time Notifications:** Socket.io live alerts, unread notification bell, and activity feed
- **Dashboard & Testing:** User stats, connection suggestions, trending posts, Jest backend tests, and Vitest frontend tests

## Quick Start

1. **Install dependencies** from the root:
   ```bash
   npm install
   ```
2. **Build the shared package & generate Prisma Client**:
   ```bash
   npm run build -w @devconnect/shared
   npm run db:generate -w @devconnect/server
   ```
3. **Configure environment variables**:
   - Copy `server/.env.example` to `server/.env` (and populate Neon `DATABASE_URL`, `JWT_SECRET`, GitHub OAuth, and Cloudinary keys)
   - Copy `client/.env.example` to `client/.env`
4. **Push migrations & seed demo data**:
   ```bash
   npm run db:migrate -w @devconnect/server
   npm run db:seed -w @devconnect/server
   ```
5. **Run both client & server in development mode**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/health`
6. **Run automated tests & production build**:
   ```bash
   npm test
   npm run typecheck
   npm run build
   ```

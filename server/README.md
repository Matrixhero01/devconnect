# `@devconnect/server`

Express + TypeScript REST API, Prisma ORM (Neon PostgreSQL), Cloudinary upload pipeline, and Socket.io server for DevConnect.

## Scripts

- `npm run dev -w @devconnect/server` — Start development server with hot reload (`tsx watch`)
- `npm run build -w @devconnect/server` — Compile TypeScript to `dist/`
- `npm run typecheck -w @devconnect/server` — Typecheck without emitting files
- `npm run test -w @devconnect/server` — Run Jest + Supertest suite
- `npm run db:generate -w @devconnect/server` — Generate Prisma Client
- `npm run db:migrate -w @devconnect/server` — Run Prisma database migrations
- `npm run db:seed -w @devconnect/server` — Seed sample developers, projects, and blog posts
- `npm run db:studio -w @devconnect/server` — Open Prisma Studio database viewer

## API Reference

See [`docs/ARCHITECTURE_AND_API.md`](../docs/ARCHITECTURE_AND_API.md) for the complete endpoint specification and database ER diagram.

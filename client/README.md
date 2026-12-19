# `@devconnect/client`

React 18 + Vite + Tailwind CSS + TanStack Query + Zustand + Socket.io Client frontend for DevConnect.

## Scripts

- `npm run dev -w @devconnect/client` — Start Vite dev server at `http://localhost:5173`
- `npm run build -w @devconnect/client` — Typecheck and bundle for production
- `npm run typecheck -w @devconnect/client` — Typecheck without emitting files
- `npm run test -w @devconnect/client` — Run Vitest + React Testing Library suite

## Key Routes

- `/` — Landing showcase & live API inspector
- `/login`, `/register` — Email/password + GitHub OAuth authentication
- `/discover` — Paginated developer search by skill & location
- `/blog`, `/blog/new`, `/blog/:slug` — Markdown technical blog with syntax highlighting
- `/connections` — Accepted connections, incoming & outgoing requests
- `/dashboard` — Developer stats, activity feed, suggestions & trending posts
- `/u/:username` — Public portfolio, skills endorsement grid & project showcase

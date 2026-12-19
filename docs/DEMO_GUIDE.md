# DevConnect — Deployment & 7-Minute Demo Guide

## 1. Free-Tier Production Deployment Checklist

### A. Database — Neon PostgreSQL (Free Tier)
Already provisioned (`green-boat-35774817`). For production migrations, run:
```bash
npx prisma migrate deploy --schema=server/prisma/schema.prisma
```

### B. Backend — Railway (Free Tier)
1. Push this monorepo to a GitHub repository.
2. Create a new Railway project from your GitHub repo (`railway.json` at the repo root configures the build & start commands automatically).
3. Add these environment variables in Railway:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
   - `DATABASE_URL=<neon-pooled-url>`
   - `DATABASE_URL_UNPOOLED=<neon-unpooled-url>`
   - `JWT_SECRET=<strong-random-64-char-secret>`
   - `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL=https://<your-railway-domain>/api/auth/github/callback`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### C. Frontend — Vercel (Free Tier)
1. Import the same GitHub repository at **https://vercel.com/new**.
2. Keep **Root Directory** as `./` (the repo root — the root `vercel.json` automatically installs workspace dependencies, builds `@devconnect/shared` + `@devconnect/client`, and outputs `client/dist`).
3. Add environment variable in Vercel Project Settings:
   - `VITE_API_URL=https://<your-backend-domain>` (for example your Railway or Render backend URL, no trailing `/`)
4. Click **Deploy** — `vercel.json` handles SPA routing rewrites automatically.
5. Copy your live `https://<your-app>.vercel.app` URL and set it as `CLIENT_URL` on your backend host (and update your GitHub OAuth app Homepage URL / Callback URL if using GitHub login in production).

---

## 2. Product Walkthrough Script

1. **0:00 – 1:00 | Problem & Architecture**: Show the landing page (`/`) + Dark/Light toggle + click **Inspect Live API** to show `{ success, data, message }` and Neon DB connectivity. Briefly explain the `shared` / `server` / `client` monorepo.
2. **1:00 – 2:00 | Authentication**: Register a new account (or sign in via GitHub OAuth / demo account), explain `httpOnly` JWT cookie protection against XSS.
3. **2:00 – 3:30 | Profile & Project Showcase**: Open `/u/<username>`, upload an avatar (demonstrating 2MB check + Cloudinary optimization), edit bio/skills, and add a project with tech stack tags.
4. **3:30 – 4:45 | Markdown Tech Blog**: Open `/blog`, create a post in `/blog/new` using Split View with a TypeScript code snippet, publish it, and view the syntax-highlighted article page.
5. **4:45 – 6:15 | Discovery, Connections & Real-Time Endorsements**: Search `/discover` by skill/location, send a connection request (show live Socket.io toast + Notification Bell in a second browser window), accept it, and endorse a skill.
6. **6:15 – 7:00 | Dashboard, Tests & Q&A**: Show `/dashboard` KPIs, activity feed, and share `npm test` (Jest + Vitest) results.

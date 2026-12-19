# DevConnect — Architecture, Database Schema & API Documentation

## 1. System Architecture

DevConnect is structured as a TypeScript npm-workspaces monorepo:

- **`shared/` (`@devconnect/shared`)** — Single source of truth for DTO interfaces (`ApiResponse<T>`, `AuthUserDTO`, `DeveloperProfileDTO`, `ProjectDTO`, `BlogPostDTO`, `ConnectionDTO`, `NotificationDTO`, `DashboardOverviewDTO`).
- **`server/` (`@devconnect/server`)** — Express + TypeScript REST API, Prisma ORM (Neon PostgreSQL), JWT `httpOnly` cookie + GitHub OAuth 2.0 auth, Multer + Cloudinary image optimization, and Socket.io real-time notifications.
- **`client/` (`@devconnect/client`)** — React 18 + Vite + Tailwind CSS SPA with TanStack Query server-state caching, Zustand theme persistence, React Markdown + Highlight.js, and Socket.io client alerts.

---

## 2. Database Schema Diagram (Neon PostgreSQL + Prisma)

```mermaid
erDiagram
    User ||--o{ Project : authors
    User ||--o{ BlogPost : writes
    User ||--o{ Skill : has
    User ||--o{ Endorsement : gives
    Skill ||--o{ Endorsement : receives
    User ||--o{ Connection : requests
    User ||--o{ Connection : receives
    User ||--o{ Notification : receives
    User ||--o{ Notification : triggers

    User {
        string id PK
        string email UK
        string username UK
        string name
        string passwordHash
        string githubId UK
        string avatarUrl
        string headline
        string bio
        string location
    }

    Project {
        string id PK
        string authorId FK
        string title
        string description
        string[] techStack
        string liveUrl
        string repoUrl
        string imageUrl
    }

    BlogPost {
        string id PK
        string authorId FK
        string title
        string slug UK
        string excerpt
        string content
        string[] tags
        boolean published
        int readingTimeMinutes
    }

    Skill {
        string id PK
        string userId FK
        string name
    }

    Endorsement {
        string id PK
        string skillId FK
        string endorserId FK
    }

    Connection {
        string id PK
        string requesterId FK
        string recipientId FK
        enum status
    }

    Notification {
        string id PK
        string recipientId FK
        string actorId FK
        enum type
        string message
        boolean read
    }
```

---

## 3. Core User Flow Diagram (`Register → Profile → Connect → Endorse`)

```mermaid
flowchart LR
    A[Register / GitHub OAuth] -->|httpOnly JWT Cookie| B[Edit Profile & Skills]
    B --> C[Upload Avatar via Cloudinary <=2MB]
    C --> D[Publish Project & Markdown Blog]
    D --> E[Discover Developers by Skill & Location]
    E --> F[Send Connection Request]
    F -->|Socket.io Real-time Alert| G[Peer Accepts Request]
    G --> H[Endorse Connected Peer's Skills]
    H -->|Socket.io Real-time Alert| I[Activity Feed & Stats Update]
```

---

## 4. API Endpoint Reference

All endpoints follow the consistent response envelope:

```json
{
  "success": true,
  "data": {},
  "message": "Human-readable status",
  "meta": { "page": 1, "limit": 9, "total": 12, "totalPages": 2 }
}
```

### Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API & Neon PostgreSQL health check |

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register with email/password, sets JWT `httpOnly` cookie |
| `POST` | `/api/auth/login` | Public | Sign in with email/password, sets JWT `httpOnly` cookie |
| `POST` | `/api/auth/logout` | Public | Clears JWT `httpOnly` cookie |
| `GET` | `/api/auth/me` | Required | Returns current signed-in `AuthUserDTO` |
| `GET` | `/api/auth/github` | Public | Redirects to GitHub OAuth 2.0 consent screen |
| `GET` | `/api/auth/github/callback` | Public | Exchanges OAuth code, links/creates user, sets JWT cookie |

### Profiles & Discovery (`/api/users`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | Optional | Paginated developer search (`?q=&skill=&location=&page=&limit=`) |
| `GET` | `/api/users/:username` | Optional | Public profile with skills, projects, connections count |
| `PATCH` | `/api/users/me` | Required | Update profile fields & skills (preserves endorsements) |

### Projects (`/api/projects`) & Uploads (`/api/upload`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/projects` | Public | List projects (`?username=` or `?authorId=`) |
| `GET` | `/api/projects/:id` | Public | Single project details |
| `POST` | `/api/projects` | Required | Create a project |
| `PATCH` | `/api/projects/:id` | Owner | Update project |
| `DELETE` | `/api/projects/:id` | Owner | Delete project |
| `POST` | `/api/upload/avatar` | Required | Upload optimized avatar to Cloudinary (max 2MB) |
| `POST` | `/api/upload/project-image` | Required | Upload optimized project screenshot (max 2MB) |

### Markdown Blog (`/api/blogs`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/blogs` | Public | Paginated published articles (`?search=&tag=&page=&limit=`) |
| `GET` | `/api/blogs/mine` | Required | Author's published posts & drafts |
| `GET` | `/api/blogs/:slug` | Optional | Read single article by slug |
| `POST` | `/api/blogs` | Required | Create Markdown article (auto-calculates slug, excerpt, reading time) |
| `PATCH` | `/api/blogs/:id` | Author | Edit article or toggle publish status |
| `DELETE` | `/api/blogs/:id` | Author | Delete article |

### Connections, Endorsements, Notifications & Dashboard
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/connections` | Required | Accepted, incoming, and outgoing connections |
| `GET` | `/api/connections/mutual/:userId` | Required | Mutual accepted connections with target developer |
| `POST` | `/api/connections/request/:recipientId` | Required | Send connection request + emit Socket.io notification |
| `PATCH` | `/api/connections/:id/respond` | Recipient | Accept or reject (`{ action: "accept" \| "reject" }`) |
| `DELETE` | `/api/connections/:id` | Participant | Cancel request or remove connection |
| `POST` | `/api/skills/:skillId/endorse` | Connected | Toggle endorsement on a connected developer's skill |
| `GET` | `/api/notifications` | Required | Latest 30 notifications + unread count |
| `PATCH` | `/api/notifications/:id/read` | Required | Mark notification read |
| `PATCH` | `/api/notifications/read-all` | Required | Mark all notifications read |
| `GET` | `/api/dashboard` | Required | User stats, connection suggestions, trending posts, activity feed |

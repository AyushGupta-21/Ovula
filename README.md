# Ovula by Sheknowmics — Full-Stack MVP

**Stack:** React + Vite | Node.js + Express | PostgreSQL (Neon) + Prisma | JWT Auth | Vercel + Render

---

## Quick Start

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# Backend
cp .env.example .env
# Fill in: DATABASE_URL, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, OPENAI_API_KEY, ALLOWED_ORIGIN

# Frontend
cp .env.example .env
# Fill in: VITE_API_URL=http://localhost:5000
```

### 3. Database Setup (Neon)

```bash
cd backend

# Run migrations (creates all tables)
npx prisma migrate dev --name init

# Seed articles
npx prisma db seed

# Open Prisma Studio (optional)
npx prisma studio
```

### 4. Run Locally

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

---

## Deployment

### Backend → Render

| Setting | Value |
|---------|-------|
| Build Command | `npm install && npx prisma generate && npx prisma migrate deploy` |
| Start Command | `node src/server.js` |
| Health Check | `/health` |

Set all env vars from `.env.example` in the Render dashboard.

### Frontend → Vercel

```bash
cd frontend
npm run build
# Connect GitHub repo to Vercel
# Set VITE_API_URL=https://your-render-backend.onrender.com
# vercel.json already handles SPA routing
```

### Run production migrations

```bash
# On Render post-deploy or via CLI with prod DATABASE_URL
npx prisma migrate deploy
npx prisma db seed
```

---

## Project Structure

```
ovula_project/
├── frontend/
│   ├── src/
│   │   ├── pages/          Home, Cycle, Shop, Explore, Profile, Login, Register
│   │   ├── components/
│   │   │   ├── common/     BottomNav, Modal, Spinner
│   │   │   ├── cycle/      CycleOverview, CycleCalendar, CycleHistory, LogModal
│   │   │   ├── shop/       CheckoutFlow
│   │   │   ├── consult/    BookingModal
│   │   │   ├── articles/   ArticleModal
│   │   │   └── ai/         AiChatModal
│   │   ├── hooks/          useCycle.js
│   │   ├── context/        AuthContext.jsx
│   │   ├── utils/          cycleEngine.js, constants.js
│   │   ├── services/       api.js (axios + interceptors)
│   │   └── routes/         ProtectedRoute.jsx
│   ├── vercel.json         SPA rewrite config
│   └── vite.config.js
│
└── backend/
    ├── prisma/
    │   ├── schema.prisma   Full DB schema
    │   └── seed.js         10 articles seeded
    └── src/
        ├── app.js          Express + all middleware
        ├── server.js       HTTP listener
        ├── config/env.js   Validated env vars
        ├── middleware/     auth, rateLimiter, errorHandler
        ├── utils/          asyncWrapper, apiResponse, jwt
        ├── routes/         auth, cycles, logs, ai, shop, consult, articles, profile
        └── controllers/    All 8 controllers
```

---

## API Summary (25 endpoints)

| Method | Route | Auth |
|--------|-------|------|
| POST | /api/auth/register | ✗ |
| POST | /api/auth/login | ✗ |
| POST | /api/auth/refresh | cookie |
| POST | /api/auth/logout | ✓ |
| GET | /api/auth/me | ✓ |
| GET | /api/cycles | ✓ |
| POST | /api/cycles | ✓ |
| PUT | /api/cycles/:id | ✓ |
| DELETE | /api/cycles/:id | ✓ |
| GET | /api/logs | ✓ |
| POST | /api/logs | ✓ |
| DELETE | /api/logs/:date | ✓ |
| POST | /api/ai/chat | ✓ + rate limited |
| GET | /api/shop/kits | ✗ |
| POST | /api/shop/orders | ✓ |
| GET | /api/shop/orders | ✓ |
| GET | /api/shop/orders/:id | ✓ |
| PATCH | /api/shop/orders/:id/cancel | ✓ |
| GET | /api/consult/doctors | ✗ |
| GET | /api/consult/doctors/:id/slots | ✗ |
| POST | /api/consult/appointments | ✓ |
| GET | /api/consult/appointments | ✓ |
| PATCH | /api/consult/appointments/:id/cancel | ✓ |
| GET | /api/articles | ✗ |
| GET | /api/articles/:slug | ✗ |
| PATCH | /api/profile/settings | ✓ |
| GET | /api/profile/addresses | ✓ |
| POST | /api/profile/addresses | ✓ |
| PUT | /api/profile/addresses/:id | ✓ |
| DELETE | /api/profile/addresses/:id | ✓ |

---

## Security Notes

- Access tokens expire in 15 minutes
- Refresh tokens rotate on every use (stored in HTTP-only cookies)
- Auth routes: 15 req/15min per IP
- AI route: 30 req/hour per user (keyed by user ID)
- CORS locked to `ALLOWED_ORIGIN` env var
- OpenAI key never exposed to frontend
- All DB queries via Prisma (SQL injection safe by default)

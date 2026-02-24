# 🌸 Ovula™ Backend API

**The digital intelligence layer of Sheknowmics.**

Production-ready Node.js + PostgreSQL femtech API with cycle prediction, pattern-based insights, diagnostics integration, and privacy-by-design architecture.

---

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ (ESM) |
| Framework | Express 4 |
| Database | PostgreSQL 15+ |
| ORM | Prisma 5 |
| Auth | JWT (access + refresh) + argon2 |
| Validation | Zod |
| Logging | Pino |
| Scheduler | node-cron |

---

## Quick Start

### 1. Prerequisites

- Node.js 18+
- PostgreSQL 15+ running locally
- (Optional) AWS S3 bucket for diagnostic report storage

### 2. Install

```bash
git clone https://github.com/sheknowmics/ovula-backend
cd ovula-backend
npm install
```

### 3. Configure

```bash
cp .env.example .env
# Fill in DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET at minimum
```

Generate secure JWT secrets:
```bash
openssl rand -base64 64
```

### 4. Database

```bash
npx prisma migrate dev --name init
npm run db:seed          # Dev data only
```

### 5. Run

```bash
npm run dev              # Development with nodemon
npm start                # Production
```

API available at: `http://localhost:4000`
Health check: `GET /health`

---

## API Reference

All endpoints are prefixed with `/api/v1`.
Protected endpoints require `Authorization: Bearer <accessToken>` header.

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | — | Create account |
| POST | `/auth/login` | — | Login, get tokens |
| POST | `/auth/refresh` | Cookie or body | Rotate refresh token |
| POST | `/auth/logout` | ✅ | Revoke refresh token |

**Signup body:**
```json
{
  "name": "Priya",
  "email": "priya@example.com",
  "password": "SecurePass1",
  "avgCycleLength": 28,
  "avgPeriodLength": 5,
  "lastPeriodDate": "2026-02-03T00:00:00Z",
  "timezone": "Asia/Kolkata"
}
```

---

### Cycles

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/cycles/current` | ✅ | Full cycle state + predictions |
| GET | `/cycles` | ✅ | All recorded cycles |
| POST | `/cycles/start` | ✅ | Log period start date |
| PATCH | `/cycles/:id` | ✅ | Update cycle (end date, notes) |

**`GET /cycles/current` response shape:**
```json
{
  "data": {
    "currentCycle": {
      "startDate": "2026-02-18",
      "dayOfCycle": 6,
      "phase": "follicular",
      "phaseName": "Follicular Phase",
      "cycleLength": 28
    },
    "prediction": {
      "nextPeriod": {
        "estimated": "2026-03-18",
        "earliest": "2026-03-16",
        "latest": "2026-03-20",
        "confidence": 0.78,
        "rangeDays": 2
      },
      "ovulation": { "estimated": "2026-03-04", "confidence": 0.72 },
      "fertileWindow": {
        "start": "2026-02-27",
        "end": "2026-03-05",
        "note": "Approximate. Not a contraceptive tool."
      }
    },
    "stats": {
      "cyclesAnalyzed": 3,
      "avgCycleLength": 28,
      "stdDev": 1.2,
      "regularity": "regular"
    },
    "disclaimer": "Predictions are based on your logged data..."
  }
}
```

---

### Daily Logs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/logs` | ✅ | Recent logs (last 90d) |
| GET | `/logs/:date` | ✅ | Single day log (YYYY-MM-DD) |
| POST | `/logs` | ✅ | Create/update today's log |
| PATCH | `/logs/:date` | ✅ | Partial update |
| DELETE | `/logs/:date` | ✅ | Delete a log |

One log per user per day (upsert). Triggers async insight regeneration.

**Log body:**
```json
{
  "date": "2026-02-24",
  "energy": 3,
  "pain": 2,
  "flow": "LIGHT",
  "emotions": ["calm", "focused"],
  "physicalSymptoms": ["bloating"],
  "notes": "Feeling a bit heavy today."
}
```

---

### Insights

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/insights` | ✅ | Active insights + phase education card |
| POST | `/insights/refresh` | ✅ | Manually re-run insight engine |
| POST | `/insights/:id/dismiss` | ✅ | Dismiss an insight |

---

### Diagnostics

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/diagnostics` | ✅ | All tests for user |
| GET | `/diagnostics/:id` | ✅ | Single test (with signed URL if ready) |
| POST | `/diagnostics/order` | ✅ | Place new test order |
| POST | `/webhooks/lab-result` | HMAC | Lab partner result webhook |

---

### User

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/user/me` | ✅ | Full profile |
| PATCH | `/user/me` | ✅ | Update name/locale/timezone |
| PATCH | `/user/cycle-profile` | ✅ | Update cycle preferences |
| PATCH | `/user/password` | ✅ | Change password |
| POST | `/user/export` | ✅ | Request full data export |
| DELETE | `/user/me` | ✅ | Delete account + all data |

---

## Architecture

```
src/
├── server.js              # Express app, middleware, route mounting
├── middleware/
│   ├── auth.js            # JWT authenticate middleware, token generators
│   └── errorHandler.js    # Global error handler, AppError class
├── routes/
│   ├── auth.js            # Signup, login, refresh, logout
│   ├── user.js            # Profile, password, export, deletion
│   ├── cycles.js          # Cycle tracking + prediction triggers
│   ├── logs.js            # Daily log CRUD
│   ├── insights.js        # Insight retrieval + refresh
│   ├── diagnostics.js     # Test orders + lab webhook
│   └── settings.js        # User preferences
├── engines/
│   ├── cycleEngine.js     # Deterministic cycle prediction algorithm
│   └── insightEngine.js   # Pattern detection + educational content
├── jobs/
│   └── dailyInsights.js   # Nightly cron job
└── utils/
    └── prisma.js          # Prisma singleton
prisma/
├── schema.prisma          # Full data model
└── seed.js                # Dev seed data
```

---

## Cycle Prediction Algorithm

The cycle engine (`src/engines/cycleEngine.js`) is deterministic and fully explainable:

1. **Collect** past confirmed cycle start dates (up to 12)
2. **Calculate** inter-cycle intervals, filtering outliers (< 15d or > 60d)
3. **Weight** recent cycles higher (weight = index + 1)
4. **Compute** weighted average cycle length and standard deviation
5. **Predict** next period as a **date range** (±stdDev, min ±2 days)
6. **Score** confidence: 0.35 (0 cycles) → 0.92 (8+ regular cycles)
7. **Derive** ovulation (~14d before predicted period) and fertile window (5d before ovulation)

Confidence is always shown to the user. Absolute date predictions are never presented.

---

## Insight Engine

Runs nightly via cron and on each log submission. Detects:

- **Symptom patterns**: symptoms appearing in ≥60% of logs within a specific cycle phase
- **Energy correlation**: measurable energy difference between luteal and ovulatory phases
- **Cycle regularity**: based on variance in cycle lengths

All insights include:
- Observation in plain language
- Number of cycles analyzed
- Confidence level (LOW / MODERATE / HIGH)
- Phase-based physiological explanation
- Medical disclaimer

---

## Security

- Passwords hashed with **argon2id** (memory-hard, GPU-resistant)
- **JWT rotation**: refresh tokens are revoked and reissued on every use
- **Rate limiting**: 15 auth attempts per 15 minutes; 300 global requests
- **Helmet** for secure HTTP headers
- **Input validation** with Zod on all endpoints
- **Soft deletion**: user data is purged in a transaction on account deletion
- **HMAC verification** on lab webhooks

---

## Privacy Principles

- No silent analytics on health data
- Explicit consent tracked at signup with version
- Users can export all data (`POST /user/export`)
- Users can delete account and all health records in one transaction
- Email is anonymized on deletion

---

## Deployment

### Environment Variables (production minimum)

```
NODE_ENV=production
DATABASE_URL=...
JWT_SECRET=<64-char random>
JWT_REFRESH_SECRET=<64-char random>
ALLOWED_ORIGINS=https://ovula.health
```

### Database Migration

```bash
npx prisma migrate deploy   # Production: runs pending migrations
```

### Background Job

Starts automatically in production mode. For scale, replace `node-cron` with:
- **BullMQ** + Redis for distributed job queuing
- **AWS SQS** + Lambda for serverless scale

---

## Known Limitations (v1)

1. **Cycle engine is rule-based** — no ML. Accuracy improves linearly with data.
2. **No push notifications** — placeholders exist, needs Firebase/APNs integration.
3. **Report storage** — S3 integration stubbed; needs real bucket + presigned URLs.
4. **No email transport** — export notification emails need SMTP/SendGrid setup.
5. **Single-region** — no read replicas or multi-region DB yet.

---

## Upgrade Paths (v2)

| Feature | Implementation |
|---|---|
| ML cycle prediction | Replace rule engine with trained LSTM or Prophet model |
| Wearable integration | Webhooks from Fitbit/Apple Health APIs |
| Doctor dashboard | Separate role-based portal with read-only user data access |
| Perimenopause module | New cycle profile type + FSH/AMH insight rules |
| AI health assistant | LLM layer on top of insight engine (retrieval-augmented) |
| Multi-language | i18n framework + translated insight templates |

---

## Compliance Notes

This codebase follows principles aligned with:
- **DPDP Act (India)** — consent tracking, data portability, erasure
- **GDPR** — right to access, right to be forgotten, data minimization
- **HIPAA-adjacent** — encryption in transit (TLS), no unencrypted PII logging

Not a substitute for formal compliance certification. Engage a compliance advisor before launch.

---

*Built for Sheknowmics · Ovula™ v1.0*

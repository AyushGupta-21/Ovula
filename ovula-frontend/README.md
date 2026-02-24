# 🌸 Ovula™ Frontend

**The digital intelligence layer of Sheknowmics — UI.**

Production-grade React + Vite frontend. Mobile-first, dark, premium femtech UI with full API integration.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Build | Vite 5 |
| Routing | React Router v6 |
| State | React Context + local component state |
| API | Axios with interceptors + JWT auto-refresh |
| Dates | date-fns |
| Fonts | Playfair Display + DM Sans (Google Fonts) |
| Styling | Inline styles + CSS custom properties |

---

## Quick Start

### 1. Install

```bash
git clone https://github.com/sheknowmics/ovula-frontend
cd ovula-frontend
npm install
```

### 2. Configure

```bash
cp .env.example .env
# If running the backend locally, the Vite proxy handles /api requests.
# No config needed for local dev.
```

### 3. Run

```bash
npm run dev        # http://localhost:3000
npm run build      # production build → dist/
npm run preview    # preview production build
```

> Backend must be running on port 4000 for API calls to work (proxied via Vite).

---

## Project Structure

```
src/
├── main.jsx                    # App entry point
├── App.jsx                     # Router setup + route guards
├── styles/
│   └── globals.css             # Design tokens, resets, animations, utilities
├── context/
│   ├── AuthContext.jsx         # JWT auth state, login/signup/logout
│   └── ToastContext.jsx        # App-wide toast notifications
├── api/
│   ├── auth.js                 # Auth endpoints
│   ├── cycles.js               # Cycle tracking endpoints
│   ├── logs.js                 # Daily log CRUD
│   ├── insights.js             # Insight endpoints
│   ├── diagnostics.js          # Diagnostic test endpoints
│   └── user.js                 # User profile + settings
├── utils/
│   ├── api.js                  # Axios instance, token management, interceptors
│   └── format.js               # Date helpers, constants, labels
├── hooks/
│   ├── useCycle.js             # Cycle data + period logging
│   ├── useLogs.js              # Daily log state
│   └── useInsights.js          # Insights + diagnostics
├── components/
│   ├── ui/
│   │   ├── Icon.jsx            # All SVG icons
│   │   ├── Primitives.jsx      # Card, Button, Chip, Tag, StatCard, etc.
│   │   ├── Charts.jsx          # PhaseRing, CycleStrip, BarChart, etc.
│   │   ├── LoadingScreen.jsx   # Loading, skeleton, empty states
│   │   └── Modal.jsx           # Bottom sheet modal
│   ├── layout/
│   │   ├── Layout.jsx          # Route layout shell + ambient orbs
│   │   └── BottomNav.jsx       # Sticky bottom navigation
│   └── LogModal.jsx            # Daily check-in form
└── pages/
    ├── Login.jsx               # Login form
    ├── Signup.jsx              # Signup with password strength
    ├── Onboarding.jsx          # 5-step onboarding flow
    ├── Home.jsx                # Dashboard (phase ring, insights, stats)
    ├── Calendar.jsx            # Monthly calendar + day log view
    ├── Insights.jsx            # Pattern cards + cycle charts
    ├── Diagnostics.jsx         # Test status + order flow
    └── Profile.jsx             # Settings + account management
```

---

## Design System

### Design Tokens (CSS custom properties)

Defined in `src/styles/globals.css`:

```css
--bg:           #1C1118   /* Deep aubergine background */
--bg-card:      #251B22   /* Card surfaces */
--rose:         #E8A0A0   /* Primary accent */
--mauve:        #C47FA0   /* Interactive / CTA */
--lavender:     #B8A4C8   /* Insights / patterns */
--peach:        #E8C4A0   /* Energy states */
--sage:         #A0C4B0   /* Diagnostics / healthy */
--cream:        #F2E8E0   /* Primary text */
--muted:        #8A7080   /* Secondary text */
--phase-menstrual:  #E8A0A0
--phase-follicular: #B8C4E8
--phase-ovulation:  #A0C4B0
--phase-luteal:     #C4B0E8
```

### Typography

- **Headings**: Playfair Display (serif) — warmth, femininity, intelligence
- **Body**: DM Sans — clean, readable, modern

### Key Components

**PhaseRing** (`Charts.jsx`)
- Animated SVG donut with glow shadow
- Accepts `day`, `totalDays`, and `phase`

**CycleStrip** (`Charts.jsx`)
- Color-coded 28-day strip with phase highlighting
- Current day marker with label above

**LogModal** (`LogModal.jsx`)
- Flow selector (chips), energy + pain sliders, emotion + physical chips
- Upserts by date → idempotent
- Success animation on save

**BottomNav** (`layout/BottomNav.jsx`)
- Uses `NavLink` for active state
- Safe-area inset support for iOS

---

## Auth Flow

1. User signs up → `POST /api/v1/auth/signup`
2. Backend returns: `{ user, accessToken }` + sets httpOnly `refreshToken` cookie
3. Frontend stores `accessToken` in `sessionStorage`
4. Axios interceptor attaches token to every request
5. Every 13 minutes, proactively refreshes via `POST /api/v1/auth/refresh`
6. On 401 + `TOKEN_EXPIRED`, auto-refreshes and retries the original request
7. Logout clears token + cookie

---

## API Integration

All API calls go through `src/utils/api.js` (Axios instance):

```js
// Example: fetch current cycle
import { cyclesApi } from "@/api/cycles.js";
const { data } = await cyclesApi.getCurrent();
// data.currentCycle.phase, data.prediction.nextPeriod, etc.
```

Hooks abstract the data-fetching layer:

```jsx
import { useCycle } from "@/hooks/useCycle.js";

function MyComponent() {
  const { data, loading, startPeriod } = useCycle();
  // data.currentCycle.phase === "luteal"
}
```

---

## Pages Overview

| Page | Route | Key Features |
|---|---|---|
| Login | `/login` | Form, show/hide password |
| Signup | `/signup` | Password strength meter |
| Onboarding | `/onboarding` | 5-step flow: welcome → last period → cycle length → goals → privacy |
| Home | `/` | Phase ring, cycle strip, log CTA, insights, diagnostics CTA |
| Calendar | `/calendar` | Month grid with phase colours, day log detail, upcoming events |
| Insights | `/insights` | Cycle length trend chart, symptom frequency, pattern cards |
| Diagnostics | `/diagnostics` | Test status pipeline, order modal, result summaries |
| Profile | `/profile` | Settings, export data, delete account |

---

## Adding New Pages

1. Create `src/pages/NewPage.jsx`
2. Add route in `src/App.jsx`
3. Add nav item in `src/components/layout/BottomNav.jsx`

---

## Connecting to Real API

Replace `VITE_API_URL` in `.env`:

```
VITE_API_URL=https://api.ovula.health
```

Make sure CORS on the backend allows your frontend domain.

---

## Production Build

```bash
npm run build
# Output: dist/
```

Deploy `dist/` to:
- **Vercel**: `vercel deploy`
- **Netlify**: drag-and-drop or CLI
- **AWS S3 + CloudFront**: sync dist to bucket

Set `VITE_API_URL` in your deployment environment.

### SPA Routing

All routes are client-side. Configure your host to serve `index.html` for all paths:

**Vercel** (`vercel.json`):
```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

**Netlify** (`_redirects` in `/public`):
```
/* /index.html 200
```

---

## Known Limitations (v1)

1. **No PWA/offline support** — Add `vite-plugin-pwa` for installable app
2. **No push notifications** — Needs Firebase SDK integration
3. **No i18n** — All copy in English; Hindi/regional language support is v2
4. **Chart library** — Currently custom SVG; consider Recharts for v2
5. **No dark/light toggle** — Dark mode only (intentional design choice for v1)

## Upgrade Paths (v2)

| Feature | Implementation |
|---|---|
| PWA | `vite-plugin-pwa` + service worker |
| Push notifications | Firebase Cloud Messaging |
| Hindi / regional | `react-i18next` |
| Wearable data viz | Recharts or Victory |
| AI assistant | Chat UI component + streaming API |
| Doctor portal | Separate app / subdomain with read-only views |

---

*Built for Sheknowmics · Ovula™ v1.0*

# SwiftParcel – Courier Booking & Tracking System

A full-stack practical project using React, Vite, Express, MongoDB and Mongoose.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB running locally or a MongoDB Atlas cluster

## Setup

From the project root, install dependencies:

```sh
npm run install:all
```

Create `backend/.env` from `backend/.env.example` if it does not exist. Set `MONGO_URI` to your MongoDB address or Atlas connection string. Set `JWT_SECRET` to a private random value.

## Run

Open two terminals at the project root:

```sh
npm run dev:backend
```

```sh
npm run dev:frontend
```

Vite prints the frontend URL (usually http://localhost:5174). The API uses port 3000 by default.

## API Endpoints (Task 2)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/v1/auth/register | None | Create account |
| POST | /api/v1/auth/login | None | Sign in, returns JWT |
| GET | /api/v1/parcels/my | Bearer JWT | Customer's own parcels |
| POST | /api/v1/parcels | Bearer JWT | Book a new parcel |
| PATCH | /api/v1/parcels/:id/cancel | Bearer JWT | Cancel a booked parcel |
| GET | /api/v1/parcels | Bearer JWT (agent) | All parcels (agent only) |
| PATCH | /api/v1/parcels/:id/status | Bearer JWT (agent) | Update parcel status |

## Testing the APIs manually

```sh
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"secret123\"}"

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"secret123\"}"

# My parcels (replace TOKEN)
curl http://localhost:3000/api/v1/parcels/my \
  -H "Authorization: Bearer TOKEN"

# Book a parcel
curl -X POST http://localhost:3000/api/v1/parcels \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"originHubId\":\"MUM\",\"destinationCity\":\"Pune\",\"weightKg\":2.5,\"serviceType\":\"Express\"}"
```

## Lazy Loading – Performance Evidence

AgentPanel is loaded with `React.lazy()` and `Suspense` in `App.jsx`. It produces a **separate JavaScript chunk** at build time, meaning the code is only downloaded when a user navigates to `/agent`.

### How to capture build evidence

Run the production build:

```sh
npm run build --prefix frontend
```

The terminal output lists every chunk. Look for two entries:

- `index-[hash].js` — the main application bundle
- `AgentPanel-[hash].js` (or similar) — the separate lazy chunk

### Bundle size comparison table

| Build | Main bundle | AgentPanel chunk |
|-------|-------------|-----------------|
| Before lazy loading (Task 1) | Not available — no build was recorded before Task 2 | N/A |
| After lazy loading (Task 2) | See `npm run build` output | Separate chunk confirmed |

> The before-lazy-loading bundle size was not recorded prior to Task 2 implementation. The after build output from `npm run build` is the authoritative measurement.

### How to capture the Network tab screenshot

1. Open Chrome DevTools → **Network** tab.
2. Set throttling to **Slow 3G**.
3. Sign in as a **customer** — the AgentPanel chunk does **not** download.
4. Sign in as an **agent** and navigate to `/agent`.
5. The AgentPanel chunk (`AgentPanel-[hash].js`) appears in the Network tab **only at this point**.
6. Screenshot the Network tab showing the chunk download.

## Screenshots needed for the practical report

1. Login page (sign in form)
2. Register form (toggle to create account)
3. My Parcels page with real data loaded from MongoDB
4. Skeleton loading cards (open DevTools → Network → Slow 3G, then refresh)
5. Status filter chips in use (e.g. filter by "Delivered")
6. Empty state when no parcels match the filter
7. Book Parcel form filled in
8. Booking success confirmation screen showing tracking ID
9. Cancel booking button on a booked parcel card
10. Agent Panel with parcel list and status dropdowns
11. `npm run build` terminal output showing the separate AgentPanel chunk
12. Network tab (Slow 3G) showing AgentPanel chunk downloading only on `/agent`

Real `.env` files are ignored by Git. Keep database credentials and the JWT secret private.

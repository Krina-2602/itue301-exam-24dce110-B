# SwiftParcel Courier Booking & Tracking System

**Course:** ITUE301 · Open-Book Practical Examination (Set A)  
**Student ID:** `24DCE110` | **Batch:** `B`

---

## Project Structure

- `/frontend` — React + Vite frontend (`AuthContext`, `ParcelCard`, `NavBar`, `ProtectedRoute`, `LoginPage`, `BookParcelPage`, `MyParcelsPage`, lazy-loaded `AgentPanel`)
- `/backend` — Express.js + Mongoose REST API (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`, middleware pipeline, `node-cache`, `EventEmitter` notifications)

---

## MongoDB Setup

1. Start a local MongoDB instance on `127.0.0.1:27017` **or** obtain a MongoDB Atlas connection string.
2. Copy `backend/.env.example` to `backend/.env` and fill in:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_long_random_secret_key
   PORT=5000
   ```
3. Seed initial hubs (at least 3 hubs, including one with `isOperational: false`) and a demo delivery agent (`agent@swiftparcel.com` / `agent123`):
   ```bash
   cd backend
   npm run seed
   ```

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start        # runs: node server.js
```
The API listens on `http://localhost:5000` (or `PORT` from `backend/.env`).

### Frontend
```bash
cd frontend
npm install
# Copy .env.example to .env and verify VITE_API_URL=http://localhost:5000
npm run dev
```
For production build verification:
```bash
cd frontend
npm run build
```

---

## Task 2: Bundle Size Measurement (Lazy Loading Evidence)

Measured by running `npm run build` in `/frontend` before and after converting `AgentPanel` to `React.lazy()` + `<Suspense>`:

| Build Variant | Main JS Bundle (`dist/assets/index-*.js`) | Lazy Chunk (`AgentPanel-*.js`) |
| --- | --- | --- |
| Before lazy loading (`AgentPanel` statically imported) | `330.91 kB` (gzip: `107.22 kB`) | None (bundled in main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `332.05 kB` (gzip: `107.66 kB`)* | `0.90 kB` (gzip: `0.50 kB`) |

> *Note: Vite adds its ~1.9 kB dynamic-import modulepreload helper to the entry bundle when code-splitting is first enabled, while extracting `AgentPanel` (`0.90 kB`) into its own chunk downloaded on demand only when an authenticated `agent` opens `/agent`.*

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model.  
It exposes distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/my`, `/api/v1/parcels/:id/cancel`, `/api/v1/parcels/:id/status`) with proper HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without Level 3 HATEOAS hypermedia links in responses.

---

## Task 5: Hub Caching (`X-Cache`) Response-Time Measurements

Measured across 3 `X-Cache: MISS` and 3 `X-Cache: HIT` requests to `GET /api/v1/hubs` against MongoDB Atlas (invalidating the cache via `PATCH /api/v1/hubs/:id` between MISS runs):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `180.18` *(server: `176 ms`)* | `7.52` *(server: `2 ms`)* |
| 2 | `204.63` *(server: `200 ms`)* | `5.16` *(server: `1 ms`)* |
| 3 | `496.84` *(server: `492 ms`)* | `1.80` *(server: `1 ms`)* |
| **Average** | **`293.88 ms`** *(server: `289.33 ms`)* | **`4.83 ms`** *(server: `1.33 ms`)* |

Cache `HIT` responses are served directly from in-memory `node-cache` in ~`4.83 ms` without querying MongoDB Atlas over the network, reducing average latency by ~60× compared to `293.88 ms` on `MISS`.

---

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, in-memory `node-cache` creates cache inconsistency because each instance maintains an isolated RAM cache—an agent calling `PATCH /api/v1/hubs/:id` on Instance A invalidates only Instance A's cache while Instances B and C continue serving stale hub data until TTL expiry. Similarly, an in-process `EventEmitter` only delivers `'parcel-booked'` events inside the emitting Node process, so notification listeners or separate worker nodes cannot reliably coordinate, retry, or survive process restarts. To preserve **stateless service design** (where any instance can serve any request identically without local state), replace `node-cache` with a shared distributed cache like **Redis**, and replace the in-process `EventEmitter` with a durable message broker/queue such as **RabbitMQ**, **Redis Pub/Sub / BullMQ**, or **Kafka**.

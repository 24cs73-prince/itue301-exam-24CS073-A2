## SwiftParcel - ITUE301 Set A 

Courier booking and tracking: React (Vite) frontend, Express.js backend, MongoDB with Mongoose.

## Folder structure

```
itue301-exam-ROLL-BATCH/
  README.md
  .env.example
  .gitignore
  backend/
    package.json
    server.js
    seed.js
    models/      Customer.js, Hub.js, Parcel.js
    middleware/  requestLogger.js, authGuard.js, authorize.js, validateParcel.js
    routes/      auth.js, hubs.js, parcels.js
    events/      parcelEvents.js
    listeners/   notificationListener.js
  frontend/
    package.json, vite.config.js, index.html, .env.example
    src/
      main.jsx, App.jsx, styles.css
      context/AuthContext.jsx
      components/  NavBar.jsx, ProtectedRoute.jsx, ParcelCard.jsx
      pages/       LoginPage.jsx, BookParcelPage.jsx, MyParcelsPage.jsx, AgentPanel.jsx
```

## MongoDB setup

- Local: install MongoDB Community Server and run it (default `mongodb://127.0.0.1:27017`).
- Or Atlas: create a free cluster, copy the connection string.
- Put the string in `backend/.env` as `MONGO_URI` (copy `.env.example` to `.env` first; never commit the real `.env`).

## Run steps

Backend:

```
cd backend
cp ../.env.example .env      # then edit MONGO_URI / JWT_SECRET
npm install
npm run seed                 # 3 hubs (Ahmedabad non-operational) + agent user
npm start                    # node server.js, port 5000
```

Frontend (new terminal):

```
cd frontend
cp .env.example .env         # VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                  # http://localhost:5173
```

Seed agent login: `agent@swiftparcel.com` / `agent123`. Register a customer from the login page.

## Richardson Maturity Model: Level 2

The API uses proper HTTP verbs (GET/POST/PATCH) on resource URIs (`/parcels`, `/hubs/:id`) and returns meaningful status codes (201, 400, 401, 403, 404, 409). It does not implement HATEOAS links, so it is Level 2, not Level 3.

## Bundle size (lazy loading AgentPanel)

| Build | Size |
| --- | --- |
| Before lazy loading (all pages in one chunk, approx. main + AgentPanel) | 185.57 kB (gzip about 60.26 kB) |
| After `React.lazy` on `/agent`: main bundle (index-A2g9L3iu.js) | 182.57 kB (gzip 59.03 kB) |
| After `React.lazy` on `/agent`: AgentPanel chunk (AgentPanel-Bu6ktQfG.js) | 3.00 kB (gzip 1.23 kB) |

(Measured with `npm run build`; Vite prints chunk sizes. The "before" value is the sum of the two chunks, since without lazy loading they ship as one file.)

## Cache timing (GET /api/v1/hubs, node-cache TTL 60s)

| Request | X-Cache | Time (ms) |
| --- | --- | --- |
| 1 | MISS | 6 |
| Average MISS | | 6 |
| 2 | HIT | 4 |
| 3 | HIT | 4 |
| Average HIT | | 4 |

Interpretation: HIT responses are served from memory without a MongoDB query, so they are noticeably faster than MISS responses; this is why caching read-heavy data cuts database load.

## Scaling analysis (3-5 lines)

With 3 instances behind a load balancer, node-cache lives inside each instance, so one instance can clear or refresh its cache while the others still serve stale hub data (inconsistent responses); the fix is a shared external cache like Redis. The same problem hits the in-process EventEmitter: a `parcel-booked` event fires only in the instance that handled the request, so notifications are lost for the others; the fix is a message queue (RabbitMQ, or BullMQ on Redis). Moving cache and events out of the process keeps each app instance stateless, which is what lets a load balancer scale it horizontally.

# SwiftParcel Courier Booking & Tracking

## Run
MongoDB: start a local server (or use an Atlas URI in backend/.env).

    cd backend && cp .env.example .env && npm install && npm run seed && npm start
    cd frontend && cp .env.example .env && npm install && npm run dev

Agent account: register normally, then in Compass set `role: "agent"` on that Customer document and log in again.

## Richardson Maturity Model: Level 2
Resources have their own URIs and use proper HTTP verbs and status codes.
It is not Level 3 because responses carry no hypermedia (HATEOAS) links.

## Bundle size (fill from your own build)
| Build | Main JS size |
|---|---|
| Before lazy loading | |
| After lazy loading | |

## GET /hubs timing (fill from Postman)
| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| Average | | |

Interpretation:

## Scaling to 3 instances
Each instance has its own node-cache, so invalidating one leaves the others serving stale hubs for up to 60 s; use a shared Redis cache.
The EventEmitter lives inside one process, so pending notifications are lost on a crash and cannot be retried or shared; use a durable queue (BullMQ on Redis, or RabbitMQ).
A stateless service keeps shared state outside the instance, so any instance can serve any request (JWT already avoids server sessions).

## Features and stack
Register/login (JWT, bcrypt), booking with live estimate, parcel search/filter/cancel, agent status updates.
React + Vite, React Router, lucide-react, Express, MongoDB + Mongoose, node-cache, EventEmitter.

## Folders
frontend/src: components, pages, context. backend: models, middleware, routes, events, listeners.

## Environment
backend/.env: MONGO_URI, JWT_SECRET, PORT. frontend/.env: VITE_API_URL.

## API (prefix /api/v1)
| Method | Path | Access |
|---|---|---|
| POST | /auth/register, /auth/login | Public |
| GET | /hubs | Public |
| PATCH | /hubs/:id | Agent |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner |
| PATCH | /parcels/:id/status | Agent |

## Background notification
POST /parcels sends 201, then emits parcel-booked. The listener waits 2 s on a timer, so the response never waits for it.

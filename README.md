# Sahulat — MERN Services Marketplace

A learning/starter implementation based on the uploaded Sahulat MWAD-F task paper.
Socket.IO is intentionally omitted as requested. Booking status updates use REST polling
in the client; this does not satisfy the task paper's Socket.IO rubric item.

## Features
- Customer / Provider / Admin roles; JWT auth and bcrypt password hashing
- Admin registration protected by `ADMIN_INVITE_CODE`
- Provider application with document upload (Cloudinary)
- Admin provider verification/rejection
- Services catalogue and booking lifecycle with immutable status history
- Booking tracking IDs (`SH-2026-0001` style)
- Simulated wallet payment with idempotency key
- Booking receipt and limited public tracking
- Admin overview dashboard
- Notifications persisted in MongoDB
- Separate `frontend/` and `backend/` directories

## Requirements
Node.js 20+, MongoDB Atlas account, optional Cloudinary account for provider documents.

## Run locally
1. Create a MongoDB Atlas cluster and copy its connection string.
2. Copy `backend/.env.example` to `backend/.env` and fill values.
3. In one terminal:
   ```bash
   cd backend
   npm install
   npm run seed
   npm run dev
   ```
4. In another terminal:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```
5. Open the Vite URL shown in the terminal.

Seeded demo accounts (change passwords before deployment):
- Admin: `admin@sahulat.local` / `Admin123!`
- Provider: `provider@sahulat.local` / `Provider123!`
- Customer: `customer@sahulat.local` / `Customer123!`

The seed script only creates these users if they do not already exist.

## MongoDB Atlas + Compass
Use the same `MONGODB_URI` in the backend `.env` that you use in MongoDB Compass.
Compass connects directly to Atlas; the app writes to Atlas, and Compass displays those same records.
Do not expose the MongoDB URI in frontend environment variables.

## Vercel deployment (two projects)
This repo intentionally keeps frontend and backend separate. Create two Vercel projects from the same Git repository:

### Backend project
- Root Directory: `backend`
- Environment variables: `MONGODB_URI`, `JWT_SECRET`, `ADMIN_INVITE_CODE`,
  `CLIENT_URL` (your deployed frontend URL), and Cloudinary variables if using uploads.
- Deploy. Copy the backend deployment URL.

### Frontend project
- Root Directory: `frontend`
- Environment variable: `VITE_API_URL` = backend deployment URL + `/api`
- Deploy. Add the frontend deployment URL to backend `CLIENT_URL`, then redeploy backend.

Vercel serverless functions are stateless. This backend uses a cached MongoDB connection.
Provider uploads require Cloudinary credentials; local disk storage is not used.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/services`
- `POST /api/providers/apply`
- `GET /api/providers/me`
- `GET /api/admin/providers`
- `PATCH /api/admin/providers/:id/review`
- `POST /api/bookings`
- `GET /api/bookings`
- `GET /api/bookings/:id`
- `PATCH /api/bookings/:id/status`
- `POST /api/payments/:bookingId`
- `GET /api/payments/:bookingId`
- `GET /api/tracking/:trackingNumber`
- `GET /api/notifications`
- `PATCH /api/notifications/:id/read`
- `GET /api/admin/stats`

## Important notes
- Wallet payments are simulated. No real money is charged.
- This is an educational project, not a production-hardened payment platform.
- Use HTTPS, rotate secrets, configure MongoDB network access, add rate limiting,
  virus scanning for uploads, logging, backups and tests before production use.
- The task paper says work must be written during the event and explainable by the participant.
  Use this project as a study scaffold, understand it, and follow your event's rules.
- AI assistance should be declared in your README/submission as required by the task paper.

# Eventify — Event Ticket Booking System

A full-stack Event Ticket Booking System engineered with a **Controller → Service → Repository** (SOLID) architecture, **Prisma ORM + SQLite**, **Jest + Supertest** (94.78% coverage), and a **React + TypeScript + React Router + Axios + Tailwind CSS** SPA tested with **Vitest + React Testing Library**.

---

## Features

- **Authentication & Role-Based Access**: JWT-based authentication (`POST /api/auth/register`, `POST /api/auth/login`) with `bcryptjs` password hashing and `USER` / `ADMIN` roles.
- **Events Management (Admin)**: Create, update, delete events, and add seats (`POST /api/events/:id/add-seats`), enforcing unique event `code` values (`409 Conflict` on duplicates).
- **Upcoming Events & Search**: Multi-criteria search combining `name`, `venue`, `category`, `startDate`/`endDate`, and `minPrice`/`maxPrice`.
- **Transactional Ticket Booking**: Conditional atomic update (`seatsAvailable >= tickets`) inside `prisma.$transaction` to prevent overbooking under concurrent requests, plus price snapshot (`totalPrice = price * tickets`) and past-event validation.
- **My Bookings & Cancellation**: Users can view their bookings and cancel `CONFIRMED` bookings before the event starts (returning seats atomically; double-cancel returns `409 Conflict`).

---

## Setup & Run Locally

### Quick Start (Recommended)

```bash
./start.sh
```

This syncs Prisma, starts the backend (`http://localhost:4000`), and starts the frontend (`http://localhost:5173`).

Default seeded admin credentials:
- **Email**: `admin@eventify.com`
- **Password**: `Admin@123`

### Manual Setup

#### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run dev
```

*(Optional PostgreSQL via Docker: run `docker compose up -d` from root and update `DATABASE_URL` + Prisma `provider = "postgresql"`.)*

#### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a new user (with Email OTP verification) |
| `POST` | `/api/auth/login` | Public | Log in and receive JWT |
| `POST` | `/api/auth/send-otp` | Public | Send 6-digit Email OTP verification code |
| `POST` | `/api/auth/verify-otp` | Public | Verify 6-digit Email OTP |
| `POST` | `/api/auth/forgot-password` | Public | Request password reset OTP via email |
| `POST` | `/api/auth/reset-password` | Public | Reset password using verified Email OTP |
| `GET` | `/api/auth/me` | Authenticated | View user profile and booking statistics |
| `PUT` | `/api/auth/me` | Authenticated | Update profile name or change password |
| `GET` | `/api/events` | Authenticated | List upcoming events |
| `GET` | `/api/events/search` | Authenticated | Filter events by name, venue, category, date, price |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update an event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats to an event |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets for an event |
| `GET` | `/api/bookings/me` | Authenticated | Get logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Authenticated (Owner) | Cancel booking before event starts |

---

## Test Report & Coverage

### Backend (`cd backend && npm run test:coverage`)
- **Test Suites**: 9 passed, 9 total (`auth`, `otp`, `events`, `bookings`, `health`, `edge-cases`, plus unit tests for `AuthService`, `EventsService`, `BookingsService`)
- **Tests**: 48 passed, 48 total
- **Coverage**:
  - **Statements**: **90.71%**
  - **Branches**: **71.28%**
  - **Functions**: **98.88%**
  - **Lines**: **91.03%**

### Frontend (`cd frontend && npm test`)
- **Test Suites**: 7 passed, 7 total (`Landing.test.tsx`, `Register.test.tsx`, `ForgotPassword.test.tsx`, `Profile.test.tsx`, `SearchBar.test.tsx`, `EventCard.test.tsx`, `BookModal.test.tsx`)
- **Tests**: 9 passed, 9 total

---

## Production VPS Deployment (PostgreSQL + Docker + Nginx)

See [DEPLOY.md](./DEPLOY.md) for the complete VPS setup using `docker-compose.prod.yml`, PostgreSQL 16, and Nginx reverse proxy (port-isolated for sharing a VPS with other projects).

---

## My AI Usage

- **AI Tools Used**: Antigravity (Google Deepmind AI coding assistant).
- **How They Were Used**:
  - Designed the Controller → Service → Repository layered architecture with Prisma ORM and injectable `Clock` utilities for deterministic date testing.
  - Followed strict **Red-Green-Refactor** TDD: wrote failing unit and integration tests first, committed them (`RED`), and then implemented the services, repositories, controllers, and routes (`GREEN`).
  - Scaffolded the React Router, Axios client, AuthContext, Tailwind components, and Vitest + React Testing Library tests.
- **Reflection**:
  - Structuring business logic in dedicated service classes and writing tests before implementation ensured every edge case (concurrent booking protection, duplicate event codes, price snapshots, and double-cancellation guards) was verified continuously.

---

## Screenshots

*(Add screenshots of the Login, Events Dashboard, Book Modal, My Bookings, and Admin Dashboard here before final submission.)*


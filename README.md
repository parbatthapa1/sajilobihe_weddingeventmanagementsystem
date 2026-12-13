# Sajilobihe — Wedding Event & Venue Management System

Sajilobihe is a full-stack web application for discovering, comparing, and reserving wedding venues and banquet halls across Nepal.

## Project Structure

```text
web project wedding/
├── backend/                  # Express 5 + PostgreSQL + JWT Cookie Auth API
│   ├── server.js
│   ├── .env
│   └── src/
│       ├── config/           # PostgreSQL connection & automatic DB/table seeding
│       ├── controllers/      # Auth, Venues, Bookings, Terms handlers
│       ├── data/             # Initial Nepali wedding venue seed data
│       ├── middleware/       # JWT protect, RBAC restrictTo, logger, errorHandler
│       ├── models/           # SQL queries for users, venues, bookings
│       ├── routes/           # /api/auth, /api/venues, /api/bookings, /api/terms
│       ├── scripts/          # DB utility scripts (showUsers, resetUsers)
│       └── utils/            # AppError, JWT token helpers, validators
└── frontend/                 # React 19 + Vite + Tailwind CSS v4 + React Router
    ├── index.html
    ├── vite.config.js        # Dev proxy /api -> http://localhost:8000
    └── src/
        ├── context/          # AuthContext (session persistence via /api/auth/me)
        ├── components/       # UI primitives, layout, auth, and landing components
        ├── pages/            # Home, Venues, Login, Register, Terms, Dashboard, NotFound
        └── utils/            # API fetch wrapper and form validators
```

## Getting Started

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
The backend initializes PostgreSQL database `sajilobihe_db` automatically on startup and seeds sample venues and demo accounts.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

# Sajilobihe — Wedding Event & Venue Management System

Sajilobihe is a full-stack web application for discovering, comparing, and reserving wedding banquet halls across Nepal with Role-Based Access Control (RBAC), full Venue CRUD, real-time Muhurat calendar availability, and itemized NPR escrow quotes.

## Project Structure

```text
web project wedding/
├── 0.0-Notes/                # Project & commit convention notes
├── postman/                  # Sprint-1 & Sprint-4 Postman API collections
├── SUBMISSION.md             # Repository & submission checklist
├── backend/                  # Express 5 + PostgreSQL + JWT Cookie + RBAC API
│   ├── server.js
│   ├── .env.example
│   └── src/
│       ├── config/           # PostgreSQL pool & automatic DB/table/RBAC seeding
│       ├── controllers/      # auth, venue (CRUD), booking, terms, admin (RBAC)
│       ├── data/             # Fictional Nepali wedding venue seed data
│       ├── middleware/       # protect (JWT), restrictTo (RBAC), logger, errorHandler
│       ├── models/           # SQL queries for users, venues, bookings
│       ├── routes/           # /api/auth, /api/venues, /api/bookings, /api/terms, /api/admin
│       ├── scripts/          # DB utility scripts (showUsers, resetUsers)
│       └── utils/            # AppError, JWT token helpers, strict validators
└── frontend/                 # React 19 + Vite + Tailwind CSS v4 + React Router
    ├── index.html
    ├── vite.config.js        # Dev proxy /api -> http://localhost:8000
    └── src/
        ├── context/          # AuthContext & useAuth
        ├── components/       # ui/, layout/, auth/, landing/, dashboard/
        ├── pages/            # Home, Venues, VenueDetail, Catering, About, Login, Register, Terms, Dashboard, NotFound
        └── utils/            # apiRequest, formatNpr, login/register validators
```

## Role-Based Access Control (RBAC) Matrix

| Role | Seeded Demo Account | Permissions |
| --- | --- | --- |
| **Client** | `pooja@sajilobihe.com` / `Client@1234` | Browse venues, view slots, create/cancel own bookings (`403` on Venue CRUD) |
| **Venue Owner** | `owner@sajilobihe.com` / `Owner@1234` | Full CRUD on own venues (`403` on other owners' venues), approve/reject own venue bookings |
| **Admin** | `admin@sajilobihe.com` / `Admin@1234` | Full CRUD across all venues & bookings, manage user roles via `/api/admin/users` |

## Getting Started

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
The backend initializes PostgreSQL database `sajilobihe_db` automatically on startup and seeds fictional venues plus Client, Owner, and Admin accounts.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

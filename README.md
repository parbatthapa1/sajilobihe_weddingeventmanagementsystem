# Sajilobihe : Wedding Event & Venue Management System

Sajilobihe is a full-stack web application for discovering, comparing, and reserving wedding banquet halls across Nepal with Role-Based Access Control (RBAC), full Venue/Booking/Review/User CRUDs, multipart file uploads, mandatory user profile pictures (optional for admins), and responsive large-screen layouts.

## Project Structure

```text
web project wedding/
├── 0.0-Notes/                # Project & commit convention notes
├── postman/                  # Sprint-1, Sprint-4 & Sprint-5 Postman collections
├── SUBMISSION.md             # Repository & submission checklist
├── backend/                  # Express 5 + PostgreSQL + JWT + Multer + RBAC API
│   ├── server.js
│   ├── .env.example
│   ├── uploads/              # Uploaded avatars, venue banners, and review photos
│   └── src/
│       ├── config/           # PostgreSQL pool & automatic DB/table/RBAC seeding
│       ├── controllers/      # auth, profile, upload, venue, booking, review, terms, admin, vendor, weddingExtras
│       ├── data/             # Nepali wedding venues, photographers, makeup artists, packages, dresses, Saait 2083
│       ├── middleware/       # protect (JWT), optionalAuth, restrictTo (RBAC), multer upload, logger, errorHandler
│       ├── models/           # SQL queries for users, venues, bookings, reviews, vendors, packages/dresses/services
│       ├── routes/           # /api/auth, /api/profile, /api/upload, /api/venues, /api/bookings, /api/reviews, /api/terms, /api/admin, /api/vendors, /api/extras
│       ├── scripts/          # DB utility scripts (showUsers, resetUsers)
│       └── utils/            # AppError, JWT token helpers, strict validators
└── frontend/                 # React 19 + Vite + Tailwind CSS v4 + React Router
    ├── index.html
    ├── public/images/        # Custom brand logo PNG, favicon & visual assets
    ├── vite.config.js        # Dev proxy /api & /uploads -> http://localhost:8000
    └── src/
        ├── context/          # AuthContext & useAuth
        ├── components/       # ui/, layout/, auth/, landing/, dashboard/
        ├── pages/            # Home, Venues, VenueDetail, Services, Packages, DressRental, Vendors, SaaitCalendar, WeddingPlanner, PartnerJoin, Catering, Reviews, About, Profile, Login, Register, Terms, Dashboard, NotFound
        └── utils/            # apiRequest, apiUpload, formatNpr, validators
```

## Role-Based Access Control (RBAC) & Profile Picture Rules

| Role | Seeded Demo Account | Permissions & Profile Picture Rule |
| --- | --- | --- |
| **Client** | `pooja@sajilobihe.com` / `Client@1234` | Profile picture **mandatory**. Browse venues, full Booking CRUD (`POST/GET/PUT/DELETE` own pending), Review CRUD (`POST/GET/PUT/DELETE` own) |
| **Venue Owner** | `owner@sajilobihe.com` / `Owner@1234` | Profile picture **mandatory**. Full CRUD on own venues + venue image upload, approve/reject own venue bookings |
| **Admin** | `admin@sajilobihe.com` / `Admin@1234` | Profile picture **optional**. Full CRUD across all venues, bookings, reviews, and User CRUD (`/api/admin/users`) |

## Getting Started

### 1. Backend
```bash
cd backend
npm install
npm run dev
```
The backend initializes PostgreSQL database `sajilobihe_db` automatically on startup and seeds fictional venues, bookings, reviews, and RBAC accounts.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

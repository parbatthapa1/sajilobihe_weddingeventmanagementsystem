## Sajilobihe Project Notes

### Commit Conventions
1. `feat`: Adding a new feature (e.g., `feat(auth): added terms acceptance validation on register`)
2. `fix`: Fixing a bug (e.g., `fix(booking): prevented double-booking on same date and shift`)
3. `test`: Adding or running verification tests (e.g., `test(api): verified auth, venues, and bookings`)

### JWT Secret Generation
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Tech Stack Setup
- Backend: Node.js, Express 5, PostgreSQL (`pg`), `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `dotenv`
- Frontend: React 19, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), `react-router-dom`

# Manufacturing BDA Management System

Full-stack MERN application for manufacturing-focused business development teams. The app ships with:

- JWT authentication with `admin` and `bda` roles
- Lead CRUD with assignment, notes, filters, and professional table views
- Admin/BDA dashboards with Recharts analytics
- Drag-and-drop Kanban pipeline
- Activity timeline and performance reporting
- Responsive premium glassmorphism UI with light/dark theme

## Structure

```text
frontend/
backend/
```

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, shadcn-style UI primitives, Recharts, React Router, Axios
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt

## Getting Started

1. Install dependencies from the repo root:

```bash
npm install
```

2. Create env files:

- Copy `backend/.env.example` to `backend/.env`
- Copy `frontend/.env.example` to `frontend/.env`

3. Ensure MongoDB is running locally on:

```text
mongodb://127.0.0.1:27017/manufacturing-bda
```

4. Start both apps:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Seeded Credentials

- Admin: `admin@manufacturingbda.com` / `Admin@123`
- BDA: `riya@manufacturingbda.com` / `Bda@1234`

The backend seeds sample manufacturing users, leads, and activities automatically when the database is empty.

## Important Routes

- `/login`
- `/dashboard`
- `/leads`
- `/pipeline`
- `/performance`
- `/activities`
- `/profile`
- `/settings`

## API Overview

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `GET /api/leads`
- `POST /api/leads`
- `PUT /api/leads/:id`
- `DELETE /api/leads/:id`
- `GET /api/dashboard`
- `GET /api/performance`
- `GET /api/activities`
- `GET /api/users`
- `PUT /api/users/profile`
- `PUT /api/users/:id`

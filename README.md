# Auth App — The Walking Skeleton (Sprint 14)

A complete user authentication system built as a full-stack application.

- **Frontend:** Next.js 14 (App Router) + React 18 + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express.js
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT tokens, passwords hashed with bcryptjs

## Features

- User registration with frontend validation (valid email, password of at
  least 8 characters with one number and one special character, confirm
  password must match)
- Login that returns a JWT token, stored in localStorage
- Protected dashboard and profile pages (redirect to login without a token)
- Profile page showing name, email and account creation date, with the
  option to update the name
- Logout that clears the token

## Project structure

```
auth-app/
├── frontend/     Next.js app (login, register, dashboard, profile pages)
├── backend/      Express API (routes, middleware, models)
└── README.md
```

## API endpoints

| Method | Endpoint           | Description                    |
| ------ | ------------------ | ------------------------------ |
| POST   | /api/auth/register | Create a new account           |
| POST   | /api/auth/login    | Log in and get a JWT token     |
| GET    | /api/auth/me       | Get the logged-in user (token) |
| PUT    | /api/auth/profile  | Update the user's name (token) |

## Run locally

Backend:

```bash
cd backend
npm install
cp .env.example .env   # fill in JWT_SECRET and MONGODB_URI
npm start              # runs on http://localhost:5000
```

Frontend (in a second terminal):

```bash
cd frontend
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev                  # runs on http://localhost:3000
```

## Deployment

- Frontend is deployed on Vercel (root directory: `frontend`), with
  `NEXT_PUBLIC_API_URL` set to the backend URL.
- Backend is deployed on Vercel as a serverless function (root directory:
  `backend`), with `JWT_SECRET` and `MONGODB_URI` set in the environment.
- The database is a free MongoDB Atlas cluster.

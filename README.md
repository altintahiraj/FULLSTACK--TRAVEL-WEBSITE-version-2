# Travel Website

Full stack travel app with a React/Vite frontend and a NestJS backend using MySQL.

## Requirements

- Node.js 20 or newer and npm
- MySQL, with a database created for the app

## Install

```powershell
cd backend
npm ci
Copy-Item .env.example .env
cd ..\frontend
npm ci
Copy-Item .env.example .env
```

Edit `backend/.env` with your MySQL settings, a dedicated non-root database user, and a private database password of at least 12 characters. Set a private random `JWT_SECRET` of at least 32 characters. The backend startup check rejects missing or example credentials. The backend `.env.example` lists the supported settings. `OPENROUTER_API_KEY` is optional; without it the AI planner uses its demo reply. Set `ADMIN_EMAIL` and a private `ADMIN_PASSWORD` of at least 12 characters together to create an admin account on backend startup; without them, no admin account is seeded. Stripe and SMTP settings are only needed for payments and email features.

`frontend/.env.example` contains `VITE_API_URL`, the backend origin (default `http://localhost:3000`). Do not put private keys in frontend environment variables: Vite embeds `VITE_` values in browser code.

## Run

Start the backend and frontend in separate terminals:

```powershell
cd backend
npm run start:dev
```

```powershell
cd frontend
npm run dev
```

The backend serves API routes under `/api`; the frontend defaults to `http://localhost:5173`.

## Build

```powershell
cd backend
npm run build
cd ..\frontend
npm run build
```

There are no lint or test scripts configured in the package manifests.

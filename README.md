# Finance Tracker

A lightweight personal finance app for managing expenses, categories, monthly budgets, reports, and a dashboard.

## Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- MongoDB + Mongoose
- Better Auth
- Tailwind CSS + UI components
- Recharts

## Features

- Sign in and sign up
- Route protection for unauthenticated users (redirect to `/sign-in`)
- Expenses: create, filter, delete
- Categories: create and monthly summary
- Monthly budgets: overall and per category
- Reports: trends, distribution, spending insights
- Success and error toasts
- API request validation with Zod

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Add `.env.local`:

```env
MONGODB_URI=mongodb://localhost:27017/finance-tracker
BETTER_AUTH_SECRET=your-random-32-plus-char-secret
BETTER_AUTH_URL=http://localhost:3000
```

`NEXT_PUBLIC_BETTER_AUTH_URL` is optional and should only be set when you intentionally call auth from another origin.

3. Start the app:

```bash
npm run dev
```

4. Open: `http://localhost:3000`

## Vercel Env

Set these in Vercel Project Settings for `Production` and `Preview`:

```env
MONGODB_URI=...
BETTER_AUTH_SECRET=...
BETTER_AUTH_URL=https://personal-finance-lite.vercel.app
```

## Commands

- `npm run dev` - development server
- `npm run build` - production build
- `npm run start` - run production build
- `npm run lint` - lint
- `npx tsc --noEmit` - type check

## API

- `GET/POST /api/categories`
- `GET/POST /api/expenses`
- `DELETE /api/expenses/[id]`
- `GET/PUT/DELETE /api/budgets`
- `GET /api/reports`
- `ALL /api/auth/[...all]`

## Routes

- `/` - dashboard
- `/expanses` - expenses
- `/categories` - categories
- `/reports` - reports
- `/sign-in` - sign in
- `/sign-up` - sign up

Note: the `/expanses` path intentionally matches the current codebase naming.

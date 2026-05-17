# Smart Leads Dashboard — Frontend

React client for the Smart Leads assignment. Handles login, lead list with filters, pagination, CSV export, and role-based UI (admin vs sales).

## Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router, Axios, React Hook Form + Zod

## Before you start

You need **Node.js 18+** and the **backend API running** (see `/server` in the repo root).

The API should be on **port 5001**. Port 5000 is often taken by macOS AirPlay — the backend defaults to 5001 for that reason.

Local dev does not require a `client/.env` file. Vite proxies `/api` to `http://localhost:5001`.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

In another terminal, from the repo root:

```bash
cd server
npm run dev
```

If the database is empty, seed test users once:

```bash
cd server
npm run seed
```

| Account | Email | Password |
|---------|-------|----------|
| Admin | admin@smartleads.com | admin123 |
| Sales | sales@smartleads.com | sales123 |

## Scripts

| Command | What it does |
|---------|----------------|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Typecheck + production build → `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

## Environment variables

Copy `.env.example` to `.env` only when you need to override defaults.

| Variable | When to set |
|----------|-------------|
| `VITE_API_URL` | Production (Vercel) or if the API is not on `localhost:5001` |

**Local:** leave unset. Requests go to `/api`, and Vite forwards them to the backend.

**Production:** set to your deployed API base URL, including `/api`:

```env
VITE_API_URL=https://your-api.example.com/api
```

On the backend, set `CLIENT_URL` to your frontend origin so CORS works (e.g. `https://your-app.vercel.app`).

## Project layout

```
src/
├── components/     UI pieces (buttons, modals) + leads table/filters
├── context/        Auth + theme
├── hooks/          useDebounce for search
├── pages/          Login, register, dashboard, lead detail
├── services/       API calls (axios)
├── types/          Shared TS types
└── utils/          Helpers, status/source colors
```

`vercel.json` rewrites all routes to `index.html` so React Router works after refresh.

## Deploy on Vercel

1. Push the repo to GitHub.
2. New project → import repo → **Root Directory:** `client`
3. Framework preset: Vite (auto-detected)
4. Environment variable:
   - `VITE_API_URL` = your live API URL (must end with `/api`)
5. Deploy

Build command: `npm run build`  
Output directory: `dist`

After deploy, update the backend `CLIENT_URL` to your Vercel URL.

## Troubleshooting

**Login returns 403 or network error**  
The request may be hitting port 5000 instead of your API. Confirm the server logs show port **5001** and that `npm run dev` is running in `server/`.

**Leads page errors right after login**  
Check the browser Network tab. If `/api/leads` fails, the backend is down or `VITE_API_URL` is wrong in production.

**CORS errors on Vercel**  
`CLIENT_URL` on the server must match your Vercel domain exactly (no trailing slash).

**Blank page on refresh**  
`vercel.json` should be in the `client` folder. Redeploy if you added it after the first deploy.

## Related

API setup, MongoDB Atlas, and Docker for the server only: see the [root README](../README.md).

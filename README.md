# Smart Leads Dashboard

A full-stack Lead Management Dashboard built with the MERN stack (MongoDB, Express, React, Node.js) and TypeScript.

## Features

- **JWT Authentication** — Register, login, protected routes, bcrypt password hashing
- **Leads CRUD** — Create, read, update, delete leads with status & source tracking
- **Advanced Filtering** — Filter by status, source, search by name/email, sort latest/oldest (combined filters)
- **Backend Pagination** — 10 records per page with metadata
- **Debounced Search** — 400ms debounce on frontend
- **CSV Export** — Export filtered leads to CSV
- **Role-Based Access Control** — Admin (full access + delete) vs Sales User (no delete)
- **Dark Mode** — Toggle light/dark theme
- **Vercel-ready frontend** — SPA routing via `vercel.json`

## Tech Stack

| Layer    | Technologies                          |
|----------|---------------------------------------|
| Frontend | React, TypeScript, TailwindCSS, Vite  |
| Backend  | Node.js, Express, TypeScript          |
| Database | MongoDB, Mongoose                     |
| Auth     | JWT, bcryptjs                         |

## Project Structure

```
smart-leads-dashboard/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth & Theme providers
│   │   ├── hooks/          # useDebounce, etc.
│   │   ├── pages/          # Route pages
│   │   ├── services/       # API layer
│   │   └── types/          # TypeScript interfaces
│   └── vercel.json         # Vercel SPA rewrites
├── server/                 # Express API
│   ├── src/
│   │   ├── config/         # DB & env
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, errors
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   ├── validators/     # Zod schemas
│   │   └── utils/          # Helpers
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (connection string required)

### 1. Clone & Install

```bash
# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

### 2. Environment Variables

Copy `server/.env.example` to `server/.env` and paste your **MongoDB Atlas** connection string:

```bash
cp server/.env.example server/.env
```

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/smart-leads
JWT_SECRET=your-secret-key
PORT=5001
CLIENT_URL=http://localhost:5173
```

For frontend (optional, uses proxy by default):

```bash
cp .env.example client/.env
```

### 3. Seed Database (Optional)

```bash
cd server && npm run seed
```

**Test credentials after seeding:**

| Role  | Email                  | Password  |
|-------|------------------------|-----------|
| Admin | admin@smartleads.com   | admin123  |
| Sales | sales@smartleads.com   | sales123  |

### 4. Run Development

```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5001/api

### 5. Deploy frontend on Vercel

1. Push the repo to GitHub.
2. Import the project in [Vercel](https://vercel.com) and set **Root Directory** to `client`.
3. Add environment variable:
   ```
   VITE_API_URL=https://your-backend-url.com/api
   ```
4. Deploy. `vercel.json` handles React Router client-side routes.

**Important:** Set `CLIENT_URL` on your backend to your Vercel URL (e.g. `https://your-app.vercel.app`) so CORS allows requests.

### 6. Docker for API only (optional)

To run only the Express API in Docker (frontend stays on Vercel):

```bash
docker-compose up --build
```

API: http://localhost:5001/api — uses MongoDB Atlas from `server/.env`

## API Documentation

Base URL: `http://localhost:5001/api`

### Authentication

| Method | Endpoint           | Auth | Description        |
|--------|--------------------|------|--------------------|
| POST   | `/auth/register`   | No   | Register new user  |
| POST   | `/auth/login`      | No   | Login & get token  |
| GET    | `/auth/me`         | Yes  | Get current user   |

**Register / Login body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "sales"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "role": "admin" },
    "token": "jwt-token-here"
  }
}
```

### Leads

All lead routes require `Authorization: Bearer <token>` header.

| Method | Endpoint              | Role   | Description              |
|--------|-----------------------|--------|--------------------------|
| GET    | `/leads`              | Any    | List leads (paginated)   |
| GET    | `/leads/:id`          | Any    | Get single lead          |
| POST   | `/leads`              | Any    | Create lead              |
| PUT    | `/leads/:id`          | Any    | Update lead              |
| DELETE | `/leads/:id`          | Admin  | Delete lead              |
| GET    | `/leads/export/csv`   | Any    | Export leads as CSV      |

**Query parameters for GET `/leads` and export:**

| Param    | Type   | Description                              |
|----------|--------|------------------------------------------|
| status   | string | New, Contacted, Qualified, Lost          |
| source   | string | Website, Instagram, Referral             |
| search   | string | Search name or email                     |
| sort     | string | `latest` (default) or `oldest`           |
| page     | number | Page number (default: 1)                 |
| limit    | number | Per page (default: 10, max: 100)         |

**Example:** `GET /leads?status=Qualified&source=Instagram&search=Rahul&sort=latest&page=1`

**Create lead body:**
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "status": "New",
  "source": "Website"
}
```

**List response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Health Check

`GET /api/health` — Returns API status

## RBAC Permissions

| Action       | Admin | Sales User |
|--------------|-------|------------|
| View leads   | ✅    | ✅         |
| Create lead  | ✅    | ✅         |
| Update lead  | ✅    | ✅         |
| Delete lead  | ✅    | ❌         |
| Export CSV   | ✅    | ✅         |

## Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "email": ["Invalid email address"]
  }
}
```

## License

MIT

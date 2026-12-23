# BukuBagi — Full Stack MVC Refactor

A complete refactor of the BukuBagi book-sharing platform from a client-only frontend to a professional Full Stack MVC (Model-View-Controller) architecture.

## Project Structure

```
project/
├── client/                    # Frontend (Vue/Vanilla JS + Bootstrap)
│   ├── index.html
│   ├── pages/                # All existing pages preserved
│   │   ├── books.html
│   │   ├── donate.html
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── profile.html
│   │   └── admin/            # Admin dashboard pages
│   │       ├── dashboard.html
│   │       ├── books.html
│   │       ├── donations.html
│   │       └── user.html
│   └── assets/
│       ├── css/              # Styling (unchanged)
│       ├── images/           # Assets (unchanged)
│       └── js/
│           ├── api.js        # NEW: API client for all backend calls
│           ├── auth.js       # Auth logic (refactored for API)
│           ├── books.js      # Books module (refactored for API)
│           ├── donations.js  # Donations module (refactored for API)
│           ├── dashboard.js  # Admin dashboard
│           ├── main.js       # NEW: Global initialization
│           └── config.js     # Config + fallback data
│
├── backend/                   # Backend (Express.js)
│   ├── app.js                # Express app entry point
│   ├── package.json
│   ├── .env                  # Environment variables
│   │
│   ├── config/
│   │   └── supabase.js       # Supabase client initialization
│   │
│   ├── routes/               # Express route handlers
│   │   ├── auth.routes.js    # POST /api/auth/register, login; GET /api/auth/me
│   │   ├── books.routes.js   # GET /api/books, /api/books/:id
│   │   ├── donations.routes.js # GET/POST /api/donations
│   │   ├── users.routes.js   # GET/PUT/DELETE /api/users (admin)
│   │   ├── dashboard.routes.js # GET /api/dashboard/stats
│   │   └── admin.routes.js   # Admin-only endpoints
│   │
│   ├── controllers/          # Business logic handlers
│   │   ├── auth.controller.js
│   │   ├── books.controller.js
│   │   ├── donations.controller.js
│   │   ├── users.controller.js
│   │   └── dashboard.controller.js
│   │
│   ├── services/             # Database layer (Supabase queries)
│   │   ├── auth.service.js
│   │   ├── books.service.js
│   │   ├── donations.service.js
│   │   ├── users.service.js
│   │   └── dashboard.service.js
│   │
│   ├── middleware/           # Express middleware
│   │   ├── auth.middleware.js      # JWT verification
│   │   ├── role.middleware.js      # Role-based access control
│   │   ├── upload.middleware.js    # Multer file uploads
│   │   ├── error.middleware.js     # Error handling
│   │   └── validation.middleware.js (planned)
│   │
│   ├── utils/
│   │   ├── response.js       # Success/error response helpers
│   │   ├── validator.js      (planned)
│   │   └── constants.js      (planned)
│   │
│   ├── logs/                 (planned)
│   └── uploads/              (planned)
│
├── .gitignore
└── README.md
```

## Architecture Overview

### Before Refactor

```
Browser
  ↓
Vanilla JS (direct Supabase queries)
  ↓
Supabase PostgreSQL
```

### After Refactor

```
Browser (Client)
  ↓
REST API (/api/*)
  ↓
Express.js Server (MVC)
  ├─ Routes
  ├─ Controllers
  ├─ Services
  └─ Middleware
  ↓
Supabase PostgreSQL
```

## Getting Started

### Prerequisites

- Node.js v16+
- npm or yarn
- Supabase account with credentials configured in `.env`

### 🗄️ Wajib: Migrasi Database (sekali saja)

Jika tabel `books` / `donations` di Supabase belum punya kolom
(`book_author`, `book_category`, `donor_university`, `cover_color`, dst.),
jalankan migrasi ini satu kali:

1. Buka **Supabase Dashboard → SQL Editor**
2. Salin seluruh isi [`backend/migrations/001_sinkronisasi_skema.sql`](backend/migrations/001_sinkronisasi_skema.sql)
3. Klik **Run**

Skrip ini idempotent (aman dijalankan berulang): menambah kolom yang kurang,
menyamakan nilai status (`pending` → `Pending`, `available` → `Available`),
dan memperbarui CHECK constraint.

### 🔑 Login Admin

| Peran  | Email               | Password           |
| ------ | ------------------- | ------------------ |
| Admin  | `admin@bukubagi.com` | `AdminBukuBagi2026` |

Buka `http://localhost:3001/login` lalu masuk dengan kredensial di atas.
Ganti password melalui Supabase Dashboard → Authentication → Users bila perlu.

### Installation

#### Backend Setup

```bash
cd backend
npm install
cp .env.example .env  # Configure with your Supabase credentials
npm start             # Runs on http://localhost:3000
```

#### Frontend

The Next.js frontend is served separately on port 3001. Open [http://localhost:3001](http://localhost:3001).
It proxies API calls from `/api/*` to the Express backend on port 3000.

### Environment Variables (.env)

### Backend environment variables (`backend/.env`)

```env
PORT=3000
NODE_ENV=development
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=your-secret-key
CLIENT_URL=http://localhost:3001
```

### Frontend environment variables (`frontend/.env.local`)

```env
API_BACKEND_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

### Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repository into Vercel with **Root Directory = `frontend`**.
3. Add the frontend environment variables:
   - `API_BACKEND_URL` = the public URL of your Express backend, for example `https://bukubagi-api.onrender.com`
   - `NEXT_PUBLIC_SITE_URL` = the final Vercel frontend URL
4. Deploy the frontend.
5. Deploy the backend separately on a Node.js host such as Render or Railway:
   - Start command: `npm start`
   - Set `PORT=3000`, `NODE_ENV=production`, Supabase keys, `JWT_SECRET`, and `CLIENT_URL=https://your-frontend.vercel.app`
6. If the backend URL changes later, update `API_BACKEND_URL` and redeploy the frontend.

Vercel cannot keep the Express API running inside the Next.js project as a persistent server, so frontend and backend are deployed as two services.

## Key Features Implemented

### ✅ Authentication

- Register: `POST /api/auth/register`
- Login: `POST /api/auth/login`
- Get current user: `GET /api/auth/me` (protected)
- JWT token-based sessions stored in sessionStorage

### ✅ Books Management

- List books with filters: `GET /api/books?category=&condition=&search=`
- Get single book: `GET /api/books/:id`
- Search, filter, and pagination (client-side)

### ✅ Donations

- Submit donation: `POST /api/donations` (protected, with file upload)
- List donations: `GET /api/donations`
- Admin approval/rejection (planned)

### ✅ Users

- List users: `GET /api/users` (admin only)
- Update user: `PUT /api/users/:id` (admin only)
- Delete user: `DELETE /api/users/:id` (admin only)

### ✅ Dashboard

- Statistics: `GET /api/dashboard/stats` (admin only)
- Charts and data visualization

### ✅ Security

- Helmet.js for security headers
- CORS configured
- Rate limiting (15 min, 200 req/window)
- JWT authentication
- Role-based access control (RBAC)

## API Endpoints

### Auth

| Method | Endpoint             | Description              |
| ------ | -------------------- | ------------------------ |
| POST   | `/api/auth/register` | Register new user        |
| POST   | `/api/auth/login`    | Login user               |
| GET    | `/api/auth/me`       | Get current user profile |

### Books

| Method | Endpoint         | Description                 |
| ------ | ---------------- | --------------------------- |
| GET    | `/api/books`     | List all books (filterable) |
| GET    | `/api/books/:id` | Get single book details     |

### Donations

| Method | Endpoint         | Description                             |
| ------ | ---------------- | --------------------------------------- |
| GET    | `/api/donations` | List donations                          |
| POST   | `/api/donations` | Submit new donation (with image upload) |

### Users (Admin)

| Method | Endpoint         | Description    |
| ------ | ---------------- | -------------- |
| GET    | `/api/users`     | List all users |
| PUT    | `/api/users/:id` | Update user    |
| DELETE | `/api/users/:id` | Delete user    |

### Dashboard (Admin)

| Method | Endpoint               | Description              |
| ------ | ---------------------- | ------------------------ |
| GET    | `/api/dashboard/stats` | Get dashboard statistics |

## Frontend to API Integration

All frontend modules now call the API via `api.js`:

```javascript
// Auth
api.auth.register({ email, password, fullName, university });
api.auth.login({ email, password });
api.auth.me();

// Books
api.books.list({ search, category, condition });
api.books.get(id);

// Donations
api.donations.create(formData); // Supports file uploads
api.donations.list();

// Users
api.users.list();
api.users.update(id, data);
api.users.remove(id);

// Dashboard
api.dashboard.stats();
```

## Database Schema

All existing Supabase tables are preserved:

- `profiles` - User profiles with role and status
- `books` - Book catalog
- `donations` - Donation submissions
- (Additional tables as configured in your Supabase instance)

## Development

### Start Development Server

```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### File Organization Principles

1. **Routes** - Define URL endpoints
2. **Controllers** - Handle HTTP requests, call services
3. **Services** - Handle database operations via Supabase
4. **Middleware** - Authentication, validation, error handling
5. **Utils** - Helper functions and response formatting

## Important Notes

### UI/UX Preservation

✅ **All pages look exactly the same** — No redesign  
✅ **No HTML changes** (except script tags)  
✅ **No CSS changes**  
✅ **No navigation changes**  
✅ **No business logic changes**

### What Changed

- Direct Supabase calls → REST API calls
- Frontend JavaScript refactored to use `api.js`
- Server handles all database operations
- Authentication now JWT-based

## Next Steps

### Planned Enhancements

- [ ] Add input validation middleware
- [ ] Implement donation approval/rejection endpoints
- [ ] Add pagination to donations
- [ ] Add user avatar upload support
- [ ] Implement search with full-text indexing
- [ ] Add admin activity logging
- [ ] Email notifications on donation status change
- [ ] Rate limiting per user
- [ ] Request/response compression
- [ ] Database connection pooling

## Troubleshooting

### Port 3000 already in use

```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Supabase connection errors

- Verify `.env` variables
- Check Supabase URL and key validity
- Ensure project is active in Supabase dashboard

### npm install failures

- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Check Node version (v16+ required)

## License

BukuBagi © 2026 — All Rights Reserved

---

**Refactored from**: Single-page static site with client-only Supabase integration  
**Refactored to**: Full-stack MVC Express application with RESTful API

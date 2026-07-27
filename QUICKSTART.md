# Quick Start Guide — BukuBagi Full Stack MVC

## 📋 Overview

BukuBagi has been successfully refactored from a client-only website into a professional Full Stack MVC (Model-View-Controller) architecture:

### Architecture Change

```
OLD:  Browser → Direct Supabase Queries
NEW:  Browser → REST API → Express Server → Supabase
```

## 🚀 Running the Application

### 1. Start the Backend Server

```bash
cd server
npm start
```

Server will run on: **http://localhost:3000**

### 2. Access the Frontend

The frontend is automatically served by the Express server. Open your browser and navigate to:

```
http://localhost:3000
```

All existing pages work exactly the same:

- ✅ Home page
- ✅ Books catalog with filters and search
- ✅ Donation form (with image upload)
- ✅ User profile
- ✅ Admin dashboard

## 🏗️ Project Structure

### Client `/client`

- All HTML pages **exactly as they were**
- CSS **unchanged**
- Bootstrap components **intact**
- JavaScript **refactored to use API**

```
client/
├── index.html
├── pages/
│   ├── books.html
│   ├── donate.html
│   ├── login.html
│   ├── register.html
│   ├── profile.html
│   └── admin/
│       ├── dashboard.html
│       ├── books.html
│       ├── donations.html
│       └── user.html
└── assets/
    ├── css/ (unchanged)
    ├── images/ (unchanged)
    └── js/
        ├── api.js (NEW - API client)
        ├── auth.js (refactored)
        ├── books.js (refactored)
        ├── donations.js (refactored)
        ├── dashboard.js
        ├── main.js (NEW - initializer)
        └── config.js
```

### Server `/server`

Full Express.js MVC implementation:

```
server/
├── app.js (Entry point)
├── package.json
├── .env (Configuration)
│
├── config/
│   └── supabase.js (Database client)
│
├── routes/ (URL endpoints)
│   ├── auth.routes.js
│   ├── books.routes.js
│   ├── donations.routes.js
│   ├── users.routes.js
│   ├── dashboard.routes.js
│   └── admin.routes.js
│
├── controllers/ (Request handlers)
│   ├── auth.controller.js
│   ├── books.controller.js
│   ├── donations.controller.js
│   ├── users.controller.js
│   └── dashboard.controller.js
│
├── services/ (Database operations)
│   ├── auth.service.js
│   ├── books.service.js
│   ├── donations.service.js
│   ├── users.service.js
│   └── dashboard.service.js
│
├── middleware/ (Authentication & validation)
│   ├── auth.middleware.js (JWT verification)
│   ├── role.middleware.js (Access control)
│   ├── upload.middleware.js (File uploads)
│   └── error.middleware.js (Error handling)
│
└── utils/
    └── response.js (Success/error formatting)
```

## 🔌 How It Works

### Data Flow Example: Login

1. **User submits login form** (frontend)

   ```javascript
   api.auth.login({ email, password });
   ```

2. **Frontend calls API endpoint**

   ```
   POST /api/auth/login
   ```

3. **Express Route** receives request

   ```javascript
   // routes/auth.routes.js
   router.post("/login", authController.login);
   ```

4. **Controller** handles it

   ```javascript
   // controllers/auth.controller.js
   const result = await authService.login(req.body);
   return sendSuccess(res, result, 200);
   ```

5. **Service** performs database operation

   ```javascript
   // services/auth.service.js
   const { data } = await supabase
     .from("profiles")
     .select("*")
     .eq("email", email)
     .single();
   ```

6. **Database returns data** → Server sends JSON response → Frontend receives token → User logged in

### Data Flow: Books Catalog

1. Frontend loads page → calls `api.books.list()`
2. Backend fetches from Supabase → returns JSON
3. Frontend renders with existing JavaScript logic
4. All filtering/search happens client-side (or can be moved to backend)

## 🔐 Authentication

Session token is stored in `sessionStorage`:

```javascript
// After login
sessionStorage.setItem("bb_token", result.data?.token);
sessionStorage.setItem("bb_user", JSON.stringify(result.data?.user));

// For protected API calls
api.auth.me(); // Automatically includes token in Authorization header
```

## 📡 Available API Endpoints

### Authentication

- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user _(protected)_

### Books

- `GET /api/books` - List books (with filters)
- `GET /api/books/:id` - Get book details

### Donations

- `GET /api/donations` - List donations
- `POST /api/donations` - Submit donation _(protected, with image)_

### Users _(Admin Only)_

- `GET /api/users` - List users
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Dashboard _(Admin Only)_

- `GET /api/dashboard/stats` - Dashboard statistics

## 🎯 What Stayed the Same

✅ All HTML pages look identical  
✅ All CSS styling preserved  
✅ All Bootstrap components working  
✅ All icons and images intact  
✅ Navigation unchanged  
✅ User experience unchanged  
✅ All features still working

## 🔄 What Changed

✅ Frontend now calls REST API instead of Supabase directly  
✅ Backend handles all database operations  
✅ Authentication token-based via JWT  
✅ Server validates all inputs  
✅ Better error handling  
✅ Scalable architecture  
✅ Secure credentials in backend only

## 🛠️ Development

### Running with auto-reload

```bash
cd server
npm run dev  # Uses nodemon
```

### Checking logs

The Express server logs all requests and errors to console.

### Testing API endpoints

Use Postman or similar tool to test:

```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

## 📝 Environment Configuration

Create/update `server/.env`:

```env
PORT=3000
NODE_ENV=development
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
JWT_SECRET=your-secret-key
CLIENT_URL=http://localhost:3000
```

## ✅ Refactor Checklist

- ✅ Server structure created (MVC pattern)
- ✅ Routes implemented (auth, books, donations, users, dashboard)
- ✅ Controllers created (request handlers)
- ✅ Services created (database layer)
- ✅ Middleware added (auth, roles, error handling)
- ✅ Frontend API client created (`api.js`)
- ✅ Frontend pages refactored to use API
- ✅ All existing functionality preserved
- ✅ No UI/UX changes
- ✅ No HTML structure changes
- ✅ Dependencies installed
- ✅ Documentation created

## 🚨 Troubleshooting

### Server won't start

```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000

# Kill the process if needed
taskkill /PID <PID> /F

# Try again
npm start
```

### API calls fail with 401

- Check token in sessionStorage
- Try logging in again
- Verify Supabase credentials in `.env`

### Books page shows empty

- Ensure Supabase has book records
- Check browser console for errors
- Verify API endpoint `/api/books` works

### Donations not uploading

- Check image file size (max 5MB)
- Verify Supabase Storage bucket exists
- Check file format (JPG, PNG, WEBP)

---

**Status**: ✅ Full Stack MVC Refactor Complete  
**Preserves**: All original UI, navigation, and user experience  
**Improves**: Architecture, security, scalability, maintainability

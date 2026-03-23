# Movie Plus

Full-stack movie discovery platform using TMDB + custom backend for auth, favorites, watch history, and admin management.

## Stack

- Frontend: React, Redux Toolkit, React Router, Axios, Framer Motion, responsive CSS
- Backend: Node.js, Express, MongoDB (Mongoose), JWT auth, role-based authorization
- API: TMDB for movies/TV/people + custom admin-curated catalog

## Features Implemented

- Dynamic home sections from TMDB: Trending, Popular Movies, Popular TV, Popular People
- Real-time debounced search for movies/TV/actors
- Infinite scrolling for discover + search pages
- Movie/TV detail page with rating, genres, cast, trailer modal
- Hover trailer preview on cards (YouTube embed)
- JWT auth: signup, login, logout, protected routes
- Favorites (add/remove, user-specific)
- Watch history + Continue Watching bar
- Genre-based filtering in discover pages
- Admin dashboard:
  - Add, update, delete curated movies
  - View users
  - Ban/unban users
  - Delete users
- Dark/light mode, skeleton loading, loaders, and error states

## Project Structure

- `backend/` Express API, Mongo models/controllers/routes/middleware
- `frontend/` React app with Redux state management and TMDB integration

## Environment Setup

### Backend (`backend/.env`)

Copy from `backend/.env.example`:

```bash
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/movieplas
JWT_SECRET=replace_with_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@movieplas.dev
ADMIN_PASSWORD=Admin@123456
```

### Frontend (`frontend/.env`)

Copy from `frontend/.env.example`:

```bash
VITE_TMDB_API_KEY=your_tmdb_api_key
VITE_TMDB_BASE_URL=https://api.themoviedb.org/3
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/w500
VITE_BACKEND_URL=http://localhost:5000/api
```

## Run Locally

1. Install backend dependencies:

```bash
cd backend
npm install
npm run dev
```

2. Install frontend dependencies (new terminal):

```bash
cd frontend
npm install
npm run dev
```

3. Open frontend:

- `http://localhost:5173`

## Deploy on Render

This repo includes a ready Blueprint file: `render.yaml`

It creates:
- `movieplas-api` (Node web service for backend)
- `movieplas-web` (Static web service for frontend)

### Required Secrets on Render

- `MONGO_URI` (MongoDB Atlas connection string)
- `VITE_TMDB_API_KEY` (TMDB API key)
- `ADMIN_EMAIL` (initial admin account email)
- `ADMIN_PASSWORD` (initial admin account password)

### Prerequisites

Render Blueprint deploy requires this code to be in a Git remote repository (GitHub/GitLab/Bitbucket).

### Deployment Steps

1. Initialize git and push this code to your remote repository.
2. In Render dashboard, open Blueprint deploy:
   - `https://dashboard.render.com/blueprint/new?repo=<YOUR_HTTPS_REPO_URL>`
3. Review services from `render.yaml`.
4. Fill all secret values marked with `sync: false`.
5. Click **Apply**.
6. After deploy, open:
   - Frontend service URL (`movieplas-web`)
   - Backend health check (`movieplas-api/api/health`)

## API Summary

- Auth:
  - `POST /api/auth/signup`
  - `POST /api/auth/login`
  - `GET /api/auth/me`
- User:
  - `GET /api/user/favorites`
  - `POST /api/user/favorites`
  - `DELETE /api/user/favorites/:tmdbId?mediaType=movie|tv`
  - `GET /api/user/history`
  - `POST /api/user/history`
  - `DELETE /api/user/history`
- Admin:
  - `GET /api/admin/users`
  - `PATCH /api/admin/users/:userId/ban`
  - `DELETE /api/admin/users/:userId`
  - `GET /api/admin/movies`
  - `POST /api/admin/movies`
  - `PATCH /api/admin/movies/:id`
  - `DELETE /api/admin/movies/:id`
- Public content:
  - `GET /api/content/curated-movies`

## Advanced Features You Can Add Next

1. Personalized recommendation engine (collaborative + content-based hybrid)
2. Social watchlists and public profiles
3. "Party watch" synchronized playback rooms
4. Push notifications for new episodes/trending picks
5. PWA offline mode for saved lists and cached metadata
6. A/B tested ranking model for homepage shelf ordering
7. Rate-limited API gateway + Redis caching for TMDB-heavy endpoints
8. Audit log + analytics dashboard for admin actions

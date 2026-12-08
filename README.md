# MovieFlix - AI-Powered Movie Discovery Platform

A modern, full-stack movie discovery and recommendation platform built with React, TypeScript, Node.js, Express, MongoDB, and the TMDB API. It combines real-time movie browsing with an AI-powered recommendation engine and smart fallback mechanisms.

## Features

- **AI Movie Recommender**: Personalized movie suggestions powered by AI with an automatic fallback recommendation engine and API quota management.
- **Region-Specific Discovery**: Browse **All Movies**, **Indian Movies** (Bollywood, Tollywood, Kollywood, and regional cinema), or **Foreign Movies**.
- **Real-Time Trending & Popular**: Dynamically updated trending and popular movies fetched from TMDB.
- **Advanced Search & Filtering**: Instant search, genre-based discovery, and customizable recommendation filters.
- **Detailed Movie Pages**: Cast, ratings, overviews, trailers, and related recommendations.
- **Responsive UI**: Built with Tailwind CSS and shadcn/ui for desktop, tablet, and mobile devices.

## Tech Stack

### Frontend
- **React 18** + **TypeScript**
- **Vite** for fast development and production builds
- **Tailwind CSS** + **shadcn/ui** + **Framer Motion**
- **React Router** & **TanStack React Query**

### Backend
- **Node.js** + **Express**
- **MongoDB** + **Mongoose**
- **TMDB API** for real-time movie metadata
- **AI Recommendation Service** with quota tracking and local fallback

## Project Structure

```text
Movie Recommend/
├── backend/
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routes (movies, filters, AI recommender)
│   ├── services/        # TMDB & AI recommendation services
│   ├── utils/           # Quota manager, fallback & recommendation utilities
│   ├── manage-quota.js  # CLI utility for managing API quota
│   └── server.js        # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI & movie components
│   │   ├── config/      # API configuration
│   │   ├── hooks/       # Custom React hooks
│   │   ├── pages/       # Home, AIRecommender, MovieDetail, Search, etc.
│   │   └── services/    # Frontend API & Grok clients
│   └── vite.config.ts
└── .env                 # Root environment variables (not committed)
```

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas)
- **TMDB API Key** ([themoviedb.org](https://www.themoviedb.org/))

### 1. Configure Environment Variables
Create a `.env` file in the root directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
TMDB_API_KEY=your_tmdb_api_key
GEMINI_API_KEY=your_gemini_api_key
```

### 2. Start the Backend
```bash
cd backend
npm install
npm start
```
The backend server runs on `http://localhost:5000` (health check at `/health`).

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server runs on `http://localhost:5173` (or the port shown in your terminal).

## Scripts & Utilities

- **Frontend production build**: `cd frontend && npm run build`
- **Frontend lint**: `cd frontend && npm run lint`
- **Backend quota CLI**: `cd backend && node manage-quota.js`
- **Backend endpoint tests**: `cd backend && node test-ai-recommender.js` and `node test-new-endpoints.js`

## License
MIT

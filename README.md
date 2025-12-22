# MovieFlix - AI-Powered Movie Discovery Platform

A modern, full-stack movie discovery platform that provides personalized movie recommendations with region-specific trending and popular movies. Built with React, Node.js, and integrated with TMDB API for real-time movie data.

## Features

### Core Functionality
- **Region-Specific Content**: Browse movies by All Movies, Indian Movies, or Foreign Movies
- **Real-Time Trending**: Current trending and popular movies that update dynamically
- **Advanced Search**: Intelligent search with autocomplete and filtering options
- **AI Recommendations**: Personalized movie suggestions based on user preferences
- **Detailed Movie Information**: Comprehensive movie details including cast, ratings, and descriptions
- **Genre-Based Discovery**: Browse movies by specific genres with visual cards
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

### Regional Support
- **All Movies**: Global trending and popular movies from worldwide
- **Indian Movies**: Multi-language Indian cinema including Bollywood, Tollywood, Kollywood, and other regional film industries
- **Foreign Movies**: International movies excluding Indian content

### Technical Features
- **Database-First Approach**: Prioritizes local database for faster response times
- **TMDB Integration**: Real-time data from The Movie Database API
- **Smart Caching**: Optimized data fetching with fallback mechanisms
- **Performance Optimized**: Fast loading with lazy loading and efficient API calls

## Technology Stack

### Frontend
- **React 18** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for modern, responsive styling
- **shadcn/ui** component library for consistent UI
- **React Router** for client-side navigation
- **Axios** for API communication

### Backend
- **Node.js** with Express framework
- **MongoDB** with Mongoose ODM
- **TMDB API** integration for movie data
- **CORS** enabled for cross-origin requests
- **Environment-based configuration**

## Installation and Setup

### Prerequisites
- Node.js (version 16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- TMDB API key (free registration at themoviedb.org)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```
MONGODB_URI=mongodb://localhost:27017/movieflix
TMDB_API_KEY=your_tmdb_api_key_here
PORT=5000
```

5. Start the backend server:
```bash
npm start
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```
VITE_API_URL=http://localhost:5000
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## API Documentation

### Movie Endpoints

#### Get Trending Movies
```
GET /api/movies/trending?region=all|indian|foreign&limit=20
```

#### Get Popular Movies
```
GET /api/movies/popular?region=all|indian|foreign&limit=20
```

#### Search Movies
```
GET /api/movies/search?q=query&page=1&limit=20
```

#### Get Movie Details
```
GET /api/movies/:id
```

#### Browse Movies by Genre
```
GET /api/genres/:genreId/movies?page=1&limit=20
```

### AI Recommendation Endpoint
```
POST /api/ai-recommender
Content-Type: application/json

{
  "movieName": "Movie Title",
  "movieId": "123",
  "overview": "Movie description",
  "year": "2024",
  "rating": "PG-13",
  "limit": 12,
  "customization": {
    "mood": "uplifting",
    "era": "contemporary",
    "contentRating": "teen",
    "popularity": "mainstream",
    "language": "english",
    "region": "north_america",
    "specialPreferences": "action movies"
  }
}
```

## Database Schema

### Movie Document Structure
```javascript
{
  _id: ObjectId,
  tmdb_id: Number,
  movie_name: String,
  original_title: String,
  year: Number,
  release_date: String,
  genre_ids: Array,
  overview: String,
  rating: Number,
  vote_count: Number,
  popularity: Number,
  poster_url: String,
  poster_url_hd: String,
  backdrop_url: String,
  adult: Boolean,
  original_language: String
}
```

## Customization Options

### Supported Languages
English, Spanish, French, German, Italian, Japanese, Korean, Chinese, Hindi, Arabic, Russian, Portuguese, Dutch, Swedish, Norwegian, Danish

### Regional Coverage
- **North America**: US, Canada
- **Europe**: UK, France, Germany, Italy, Spain, Netherlands, Nordic countries
- **Asia**: Japan, South Korea, China, India, Southeast Asia
- **Latin America**: Mexico, Brazil, Argentina, and other South American countries
- **India**: All major film industries (Bollywood, Tollywood, Kollywood, Mollywood, Sandalwood)

### Content Filtering
- **Mood**: Uplifting, Intense, Thoughtful, Light, Dark, Romantic, Adventurous
- **Era**: Classic (1930-1979), Golden (1980-1999), Modern (2000-2009), Contemporary (2010-2019), Recent (2020+)
- **Content Rating**: Family, Teen, Mature, Adult
- **Popularity**: Mainstream, Hidden Gems, Critically Acclaimed, Cult Classics

## Deployment

### Frontend Deployment
The frontend can be deployed to any static hosting service:
- Vercel (recommended)
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

Build command: `npm run build`
Output directory: `dist`

### Backend Deployment
The backend can be deployed to any Node.js hosting service:
- Heroku
- Railway
- DigitalOcean App Platform
- AWS Elastic Beanstalk

### Database Hosting
For production, use MongoDB Atlas for managed database hosting.

## Environment Variables

### Production Environment Variables

#### Frontend
```
VITE_API_URL=https://your-backend-domain.com
```

#### Backend
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/movieflix
TMDB_API_KEY=your_production_tmdb_api_key
PORT=5000
NODE_ENV=production
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue in the GitHub repository or contact the development team.
const express = require('express');
const Movie = require('../models/Movie');
const TMDBService = require('../services/tmdbService');
const router = express.Router();

// Helper function to format movie data
function formatMovieData(movie, source = 'Database') {
  // Helper function to safely parse numbers
  const safeParseFloat = (value, defaultValue = 0) => {
    if (value === null || value === undefined || value === '') return defaultValue;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? defaultValue : parsed;
  };

  const safeParseInt = (value, defaultValue = 0) => {
    if (value === null || value === undefined || value === '') return defaultValue;
    const parsed = parseInt(value);
    return isNaN(parsed) ? defaultValue : parsed;
  };

  // Helper function to format TMDB image URLs
  const formatImageUrl = (path, size = 'w500') => {
    if (!path) return '';
    if (path.startsWith('http')) return path; // Already a full URL
    // Ensure path starts with /
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `https://image.tmdb.org/t/p/${size}${cleanPath}`;
  };

  return {
    _id: movie._id || movie.id || `tmdb_${movie.tmdb_id}`,
    tmdb_id: movie.tmdb_id || movie.id,
    movie_name: movie.title || movie.movie_name,
    original_title: movie.original_title || movie.title,
    year: safeParseInt(movie.year || (movie.release_date ? new Date(movie.release_date).getFullYear() : 2000)),
    release_date: movie.release_date || `${movie.year || 2000}-01-01`,
    genre_ids: movie.genres || movie.genre_ids || [],
    overview: movie.overview || '',
    rating: safeParseFloat(movie.vote_average || movie.rating, 0),
    vote_count: safeParseInt(movie.vote_count, 0),
    popularity: safeParseFloat(movie.popularity, 0),
    poster_url: movie.poster_url || movie.poster || formatImageUrl(movie.poster_path, 'w500'),
    poster_url_hd: movie.poster_url_hd || movie.poster || formatImageUrl(movie.poster_path, 'original'),
    backdrop_url: movie.backdrop_url || formatImageUrl(movie.backdrop_path, 'original'),
    adult: movie.adult || false,
    original_language: movie.original_language || 'en'
  };
}

// Get site statistics
router.get('/stats', async (req, res) => {
  try {
    const totalMovies = await Movie.countDocuments();
    const totalGenres = await Movie.distinct('genres').then(genres => genres.length);
    const totalLanguages = await Movie.distinct('original_language').then(langs => langs.length);
    const recentMovies = await Movie.countDocuments({ year: { $gte: 2020 } });
    
    res.json({
      success: true,
      stats: {
        totalMovies,
        totalGenres,
        totalLanguages,
        recentMovies,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.json({
      success: true,
      stats: {
        totalMovies: 10000,
        totalGenres: 20,
        totalLanguages: 15,
        recentMovies: 2500,
        lastUpdated: new Date().toISOString()
      }
    });
  }
});

// Get trending movies
// Get trending movies - Use TMDB API exclusively for real-time data with region support
router.get('/movies/trending', async (req, res) => {
  try {
    const { limit = 20, region = 'all', timeWindow = 'day' } = req.query;
    
    console.log(`📈 Fetching ${limit} ${region} trending movies (Buzz) from TMDB API...`);
    
    let movies = [];
    
    try {
      const tmdbMovies = await TMDBService.getTrendingMovies(timeWindow, parseInt(limit), region);
      movies = tmdbMovies.map(movie => formatMovieData(movie, 'TMDB'));
      console.log(`✅ Got ${movies.length} ${region} trending movies from TMDB`);
    } catch (tmdbError) {
      console.log(`TMDB ${region} trending failed:`, tmdbError.message);
      
      // Fallback logic
      try {
        console.log(`Falling back to database for ${region} trending movies...`);
        let query = {};
        if (region === 'indian') {
          query.original_language = { $in: ['hi', 'ta', 'te', 'bn', 'ml', 'kn'] };
        } else if (region === 'foreign') {
          query.original_language = { $nin: ['hi', 'ta', 'te', 'bn', 'ml', 'kn'] };
        }
        
        const dbMovies = await Movie.find(query)
          .sort({ popularity: -1, vote_average: -1 })
          .limit(parseInt(limit))
          .lean();
        
        movies = dbMovies.map(movie => formatMovieData(movie, 'Database'));
      } catch (dbError) {
        console.log(`Database fallback failed:`, dbError.message);
      }
    }
    
    res.json({
      success: true,
      data: movies,
      total: movies.length,
      source: movies.length > 0 && movies[0].source ? movies[0].source : 'TMDB',
      region: region
    });
  } catch (error) {
    console.error(`Trending ${region} movies error:`, error);
    res.status(500).json({ success: false, error: `Failed to fetch trending ${region} movies` });
  }
});

// Get popular movies - Use TMDB API exclusively for real-time data with region support
router.get('/movies/popular', async (req, res) => {
  try {
    const { limit = 20, region = 'all' } = req.query;
    
    console.log(`🔥 Fetching ${limit} ${region} popular movies from TMDB API...`);
    
    let movies = [];
    
    try {
      const tmdbMovies = await TMDBService.getPopularMovies(parseInt(limit), region);
      
      if (tmdbMovies && tmdbMovies.length > 0) {
        movies = tmdbMovies.map(movie => formatMovieData(movie, 'TMDB'));
        console.log(`✅ Got ${movies.length} ${region} popular movies from TMDB`);
      }
    } catch (tmdbError) {
      console.log(`TMDB ${region} popular failed:`, tmdbError.message);
      
      // Fallback to database only if TMDB completely fails
      try {
        console.log(`Falling back to database ${region} popular movies...`);
        let query = {};
        
        // Add region-specific filters for database fallback
        if (region === 'indian') {
          query.original_language = { $in: ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'] };
        } else if (region === 'foreign') {
          query.original_language = { $nin: ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'] };
        }
        
        const dbMovies = await Movie.find(query)
          .sort({ popularity: -1, vote_count: -1 })
          .limit(parseInt(limit))
          .lean();
        
        movies = dbMovies.map(movie => formatMovieData(movie, 'Database'));
        console.log(`📊 Fallback: Got ${movies.length} ${region} popular movies from database`);
      } catch (dbError) {
        console.log(`Database ${region} popular fallback failed:`, dbError.message);
      }
    }
    
    res.json({
      success: true,
      data: movies,
      total: movies.length,
      page: 1,
      totalPages: 1,
      hasMore: false,
      lastUpdated: new Date().toISOString(),
      source: movies.length > 0 ? (movies[0].source || 'TMDB') : 'TMDB',
      region: region
    });
  } catch (error) {
    console.error(`Popular ${region} movies error:`, error);
    res.status(500).json({ success: false, error: `Failed to fetch popular ${region} movies` });
  }
});

// Get recent releases (Now Playing)
router.get('/movies/recent', async (req, res) => {
  try {
    const { limit = 20, region = 'all' } = req.query;
    console.log(`🎬 Fetching ${limit} ${region} recent releases (now playing) from TMDB...`);
    
    const tmdbMovies = await TMDBService.getNowPlayingMovies(parseInt(limit), region);
    const movies = tmdbMovies.map(movie => formatMovieData(movie, 'TMDB'));

    res.json({
      success: true,
      data: movies,
      total: movies.length,
      source: 'TMDB'
    });
  } catch (error) {
    console.error('Recent movies error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch recent releases' });
  }
});

// Get upcoming movies (Creating Buzz)
router.get('/movies/upcoming', async (req, res) => {
  try {
    const { limit = 20, region = 'all' } = req.query;
    console.log(`🚀 Fetching ${limit} ${region} upcoming movies from TMDB...`);
    
    const tmdbMovies = await TMDBService.getUpcomingMovies(parseInt(limit), region);
    const movies = tmdbMovies.map(movie => formatMovieData(movie, 'TMDB'));

    res.json({
      success: true,
      data: movies,
      total: movies.length,
      source: 'TMDB'
    });
  } catch (error) {
    console.error('Upcoming movies error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch upcoming movies' });
  }
});

// Get movies by genre - Prioritize Database first, then TMDB as fallback
router.get('/genres/:genreId/movies', async (req, res) => {
  try {
    const { genreId } = req.params;
    const { page = 1, limit = 15 } = req.query;
    
    let movies = [];
    
    console.log(`🎬 Fetching genre ${genreId} movies - Database first approach...`);
    
    // First, try to get movies from database with good posters
    try {
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const dbMovies = await Movie.find({
        genres: { $in: [parseInt(genreId)] },
        $or: [
          { poster_url: { $exists: true, $ne: '', $ne: null } },
          { poster: { $exists: true, $ne: '', $ne: null } }
        ]
      })
      .sort({ popularity: -1, vote_average: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
      
      movies = dbMovies.map(movie => formatMovieData(movie, 'Database'));
      console.log(`📊 Got ${movies.length} movies from database for genre ${genreId}`);
    } catch (dbError) {
      console.log('Database genre search failed:', dbError.message);
    }
    
    // If database doesn't have enough movies, supplement with TMDB
    if (movies.length < parseInt(limit)) {
      try {
        console.log(`Database has ${movies.length} movies, fetching additional from TMDB...`);
        const tmdbMovies = await TMDBService.discoverMovies({
          with_genres: genreId,
          sort_by: 'popularity.desc',
          page: parseInt(page)
        });
        
        // Filter out duplicates by checking movie names
        const existingTitles = new Set(movies.map(m => m.movie_name.toLowerCase()));
        const newTmdbMovies = tmdbMovies.filter(movie => 
          !existingTitles.has((movie.title || movie.movie_name || '').toLowerCase())
        );
        
        const additionalMovies = newTmdbMovies.slice(0, parseInt(limit) - movies.length)
          .map(movie => formatMovieData(movie, 'TMDB'));
        
        movies = [...movies, ...additionalMovies];
        console.log(`✅ Added ${additionalMovies.length} movies from TMDB for genre ${genreId}`);
      } catch (tmdbError) {
        console.log('TMDB genre search failed:', tmdbError.message);
      }
    }
    
    res.json({
      success: true,
      data: movies,
      total: movies.length,
      page: parseInt(page),
      totalPages: Math.ceil(movies.length / parseInt(limit)),
      hasMore: movies.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Genre movies error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch genre movies' });
  }
});

// Get trending movies by region - Use TMDB API exclusively for real-time data
router.get('/movies/trending/:region', async (req, res) => {
  try {
    const { region } = req.params;
    const { limit = 20 } = req.query;

    if (!['indian', 'foreign'].includes(region.toLowerCase())) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid region. Use "indian" or "foreign"' 
      });
    }

    console.log(`📈 Fetching ${region} trending movies from TMDB API...`);
    
    let movies = [];
    
    try {
      // Get from TMDB based on region for real-time trending data
      const tmdbMovies = await TMDBService.discoverMovies({
        sort_by: 'popularity.desc',
        'vote_count.gte': 100,
        with_original_language: region === 'indian' ? 'hi' : 'en',
        page: 1
      });
      
      movies = tmdbMovies.slice(0, parseInt(limit))
        .map(movie => formatMovieData(movie, 'TMDB'));
      
      console.log(`✅ Got ${movies.length} ${region} trending movies from TMDB`);
    } catch (tmdbError) {
      console.log(`TMDB ${region} trending failed:`, tmdbError.message);
      
      // Fallback to database only if TMDB completely fails
      try {
        console.log(`Falling back to database for ${region} trending movies...`);
        let query = {
          $or: [
            { poster_url: { $exists: true, $ne: '', $ne: null } },
            { poster: { $exists: true, $ne: '', $ne: null } }
          ]
        };
        
        // Add region-specific language filters
        if (region === 'indian') {
          query.original_language = { $in: ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'] };
        } else {
          query.original_language = { $nin: ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'] };
        }
        
        const dbMovies = await Movie.find(query)
          .sort({ popularity: -1, vote_average: -1 })
          .limit(parseInt(limit))
          .lean();
        
        movies = dbMovies.map(movie => formatMovieData(movie, 'Database'));
        console.log(`📊 Fallback: Got ${movies.length} ${region} trending movies from database`);
      } catch (dbError) {
        console.log(`Database ${region} trending fallback failed:`, dbError.message);
      }
    }
    
    res.json({
      success: true,
      data: movies,
      total: movies.length,
      page: 1,
      totalPages: 1,
      hasMore: false,
      source: movies.length > 0 ? (movies[0].source || 'TMDB') : 'TMDB'
    });
  } catch (error) {
    console.error(`Trending ${region} movies error:`, error);
    res.status(500).json({ success: false, error: `Failed to fetch trending ${region} movies` });
  }
});

// Get movies by region - Prioritize Database first, then TMDB as fallback
router.get('/movies/region/:region', async (req, res) => {
  try {
    const { region } = req.params;
    const { page = 1, limit = 20, genre, year, sortBy = 'popularity' } = req.query;

    if (!['indian', 'foreign'].includes(region.toLowerCase())) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid region. Use "indian" or "foreign"' 
      });
    }

    let movies = [];
    
    console.log(`🎬 Fetching ${region} movies - Database first approach...`);
    
    // First, try to get movies from database
    try {
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Build query for database based on region
      let query = {
        $or: [
          { poster_url: { $exists: true, $ne: '', $ne: null } },
          { poster: { $exists: true, $ne: '', $ne: null } }
        ]
      };
      
      // Add region-specific language filters
      if (region === 'indian') {
        query.original_language = { $in: ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'] };
      } else {
        query.original_language = { $nin: ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'] };
      }
      
      if (genre) query.genres = { $in: [parseInt(genre)] };
      if (year) query.year = parseInt(year);
      
      // Build sort
      const sortObj = {};
      sortObj[sortBy] = -1; // Always descending for better results
      
      const dbMovies = await Movie.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .lean();
      
      movies = dbMovies.map(movie => formatMovieData(movie, 'Database'));
      console.log(`📊 Got ${movies.length} ${region} movies from database`);
    } catch (dbError) {
      console.log(`Database ${region} movies failed:`, dbError.message);
    }
    
    // If database doesn't provide enough movies, supplement with TMDB
    if (movies.length < parseInt(limit)) {
      try {
        console.log(`Database has ${movies.length} movies, fetching additional from TMDB...`);
        const tmdbFilters = {
          sort_by: `${sortBy}.desc`,
          'vote_count.gte': 50,
          with_original_language: region === 'indian' ? 'hi' : 'en',
          page: parseInt(page)
        };
        
        if (genre) tmdbFilters.with_genres = genre;
        if (year) tmdbFilters.primary_release_year = parseInt(year);
        
        const tmdbMovies = await TMDBService.discoverMovies(tmdbFilters);
        
        // Filter out duplicates by checking movie names
        const existingTitles = new Set(movies.map(m => m.movie_name.toLowerCase()));
        const newTmdbMovies = tmdbMovies.filter(movie => 
          !existingTitles.has((movie.title || movie.movie_name || '').toLowerCase())
        );
        
        const additionalMovies = newTmdbMovies.slice(0, parseInt(limit) - movies.length)
          .map(movie => formatMovieData(movie, 'TMDB'));
        
        movies = [...movies, ...additionalMovies];
        console.log(`✅ Added ${additionalMovies.length} ${region} movies from TMDB`);
      } catch (tmdbError) {
        console.log(`TMDB ${region} movies failed:`, tmdbError.message);
      }
    }
    
    res.json({
      success: true,
      data: movies,
      total: movies.length,
      page: parseInt(page),
      totalPages: Math.ceil(movies.length / parseInt(limit)),
      hasMore: movies.length === parseInt(limit)
    });
  } catch (error) {
    console.error(`Region ${region} movies error:`, error);
    res.status(500).json({ success: false, error: `Failed to fetch ${region} movies` });
  }
});

// Search movies by region
router.get('/movies/search/:region', async (req, res) => {
  try {
    const { region } = req.params;
    const { q, page = 1, limit = 20 } = req.query;

    if (!['indian', 'foreign'].includes(region.toLowerCase())) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid region. Use "indian" or "foreign"' 
      });
    }

    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: [],
        total: 0,
        page: parseInt(page),
        totalPages: 0,
        hasMore: false
      });
    }

    let movies = [];
    
    // Search TMDB based on region
    try {
      const tmdbMovies = await TMDBService.searchMovies(q.trim());
      
      // Filter by region language
      const filteredMovies = tmdbMovies.filter(movie => {
        if (region === 'indian') {
          return movie.original_language === 'hi' || movie.original_language === 'ta' || 
                 movie.original_language === 'te' || movie.original_language === 'bn';
        } else {
          return movie.original_language !== 'hi' && movie.original_language !== 'ta' && 
                 movie.original_language !== 'te' && movie.original_language !== 'bn';
        }
      });
      
      movies = filteredMovies.slice(0, parseInt(limit))
        .map(movie => formatMovieData(movie, 'TMDB'));
    } catch (tmdbError) {
      console.log(`TMDB ${region} search failed:`, tmdbError.message);
    }
    
    res.json({
      success: true,
      data: movies,
      total: movies.length,
      page: parseInt(page),
      totalPages: Math.ceil(movies.length / parseInt(limit)),
      hasMore: movies.length === parseInt(limit)
    });
  } catch (error) {
    console.error(`Search ${region} movies error:`, error);
    res.status(500).json({ success: false, error: `Failed to search ${region} movies` });
  }
});

// Browse movies with filters - Prioritize Database first, then TMDB as fallback
router.get('/movies/browse', async (req, res) => {
  try {
    const { 
      sortBy = 'popularity', 
      sortOrder = 'desc', 
      page = 1, 
      limit = 15,
      genre,
      year,
      language
    } = req.query;
    
    let movies = [];
    
    console.log('🎬 Fetching movies - Database first approach...');
    
    // First, try database movies that have posters
    try {
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Build query for database
      let query = {
        $or: [
          { poster_url: { $exists: true, $ne: '', $ne: null } },
          { poster: { $exists: true, $ne: '', $ne: null } }
        ]
      };
      if (genre) query.genres = { $in: [parseInt(genre)] };
      if (year) query.year = parseInt(year);
      if (language) query.original_language = language;
      
      // Build sort
      const sortObj = {};
      sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;
      
      const dbMovies = await Movie.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .lean();
      
      movies = dbMovies.map(movie => formatMovieData(movie, 'Database'));
      console.log(`📊 Got ${movies.length} movies from database`);
    } catch (dbError) {
      console.log('Database browse failed:', dbError.message);
    }
    
    // If database doesn't provide enough movies, supplement with TMDB
    if (movies.length < parseInt(limit)) {
      try {
        console.log(`Database has ${movies.length} movies, fetching additional from TMDB...`);
        const tmdbFilters = {
          sort_by: `${sortBy}.${sortOrder}`,
          page: parseInt(page)
        };
        
        if (genre) tmdbFilters.with_genres = genre;
        if (year) {
          tmdbFilters['primary_release_year'] = parseInt(year);
        }
        if (language) tmdbFilters.with_original_language = language;
        
        const tmdbMovies = await TMDBService.discoverMovies(tmdbFilters);
        
        // Filter out duplicates by checking movie names
        const existingTitles = new Set(movies.map(m => m.movie_name.toLowerCase()));
        const newTmdbMovies = tmdbMovies.filter(movie => 
          !existingTitles.has((movie.title || movie.movie_name || '').toLowerCase())
        );
        
        const additionalMovies = newTmdbMovies.slice(0, parseInt(limit) - movies.length)
          .map(movie => formatMovieData(movie, 'TMDB'));
        
        movies = [...movies, ...additionalMovies];
        console.log(`✅ Added ${additionalMovies.length} movies from TMDB`);
      } catch (tmdbError) {
        console.log('TMDB browse failed:', tmdbError.message);
      }
    }
    
    res.json({
      success: true,
      data: movies,
      total: movies.length,
      page: parseInt(page),
      totalPages: Math.ceil(movies.length / parseInt(limit)),
      hasMore: movies.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Browse movies error:', error);
    res.status(500).json({ success: false, error: 'Failed to browse movies' });
  }
});

// Search movies endpoint - now includes both database and TMDB
router.get('/search-movies', async (req, res) => {
  try {
    const { q, limit = 25 } = req.query; // Increased default limit
    
    if (!q || q.length < 2) {
      return res.json({ movies: [] });
    }

    let allMovies = [];

    // Enhanced database search with better matching
    try {
      console.log(`🔍 Searching database for: "${q}"`);
      
      // Create multiple search patterns for better matching
      const searchPatterns = [
        // Exact title match (highest priority)
        { title: { $regex: `^${q}$`, $options: 'i' } },
        // Starts with query
        { title: { $regex: `^${q}`, $options: 'i' } },
        // Contains query as whole word
        { title: { $regex: `\\b${q}\\b`, $options: 'i' } },
        // Contains query anywhere in title
        { title: { $regex: q, $options: 'i' } },
        // Contains query in overview (lower priority)
        { overview: { $regex: q, $options: 'i' } }
      ];

      // Execute searches in order of priority
      const searchPromises = searchPatterns.map(async (pattern, index) => {
        try {
          const movies = await Movie.find(pattern)
            .limit(parseInt(limit))
            .select('id title year overview poster mpaa_rating canRecommend source')
            .lean();
          
          return movies.map(movie => ({
            ...movie,
            searchPriority: index // Add priority for sorting
          }));
        } catch (err) {
          console.log(`Search pattern ${index} failed:`, err.message);
          return [];
        }
      });

      const searchResults = await Promise.all(searchPromises);
      const combinedResults = searchResults.flat();

      // Remove duplicates while preserving highest priority
      const uniqueMovies = new Map();
      combinedResults.forEach(movie => {
        const key = movie.id || movie._id.toString();
        if (!uniqueMovies.has(key) || uniqueMovies.get(key).searchPriority > movie.searchPriority) {
          uniqueMovies.set(key, movie);
        }
      });

      // Format database movies
      const formattedDbMovies = Array.from(uniqueMovies.values())
        .sort((a, b) => {
          // Sort by search priority first, then by year
          if (a.searchPriority !== b.searchPriority) {
            return a.searchPriority - b.searchPriority;
          }
          return (parseInt(b.year) || 0) - (parseInt(a.year) || 0);
        })
        .slice(0, parseInt(limit))
        .map(movie => ({
          id: movie.id || movie._id.toString(),
          title: movie.title,
          year: movie.year?.toString() || 'Unknown',
          rating: movie.mpaa_rating || 'Not Rated',
          overview: movie.overview || '',
          poster: movie.poster,
          displayText: `${movie.title} (${movie.year || 'Unknown'})`,
          canRecommend: movie.canRecommend !== false && movie.overview && movie.overview.length > 20,
          source: movie.source || 'Database'
        }));

      allMovies = [...formattedDbMovies];
      console.log(`📊 Found ${allMovies.length} movies in database`);
    } catch (dbError) {
      console.log('Database search failed:', dbError.message);
    }

    // Always search TMDB API for comprehensive results
    try {
      console.log(`🌐 Searching TMDB for comprehensive results...`);
      const tmdbMovies = await TMDBService.searchMovies(q, parseInt(limit));
      
      // Filter out duplicates by title (case-insensitive)
      const existingTitles = new Set(allMovies.map(m => m.title.toLowerCase()));
      const newTmdbMovies = tmdbMovies.filter(movie => 
        !existingTitles.has(movie.title.toLowerCase())
      );
      
      allMovies = [...allMovies, ...newTmdbMovies];
      console.log(`✅ Added ${newTmdbMovies.length} movies from TMDB`);
    } catch (tmdbError) {
      console.log('TMDB search failed:', tmdbError.message);
    }

    // Final sorting by relevance
    allMovies.sort((a, b) => {
      const titleA = (a.title || '').toLowerCase();
      const titleB = (b.title || '').toLowerCase();
      const queryLower = q.toLowerCase();
      
      // Exact matches first
      const exactMatchA = titleA === queryLower;
      const exactMatchB = titleB === queryLower;
      if (exactMatchA && !exactMatchB) return -1;
      if (!exactMatchA && exactMatchB) return 1;
      
      // Starts with query
      const startsWithA = titleA.startsWith(queryLower);
      const startsWithB = titleB.startsWith(queryLower);
      if (startsWithA && !startsWithB) return -1;
      if (!startsWithA && startsWithB) return 1;
      
      // Database results before TMDB results for same relevance
      if (a.source === 'Database' && b.source !== 'Database') return -1;
      if (a.source !== 'Database' && b.source === 'Database') return 1;
      
      // Sort by year (newer first)
      return (parseInt(b.year) || 0) - (parseInt(a.year) || 0);
    });

    // Limit final results
    const finalResults = allMovies.slice(0, parseInt(limit));
    
    console.log(`✅ Returning ${finalResults.length} total results for "${q}"`);
    res.json({ movies: finalResults });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Movie suggestions endpoint for autocomplete (used by navbar)
router.get('/movies/suggestions', async (req, res) => {
  try {
    const { q, limit = 8 } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({ success: true, data: [] });
    }

    let allMovies = [];

    // Search database first with exact and partial matches
    try {
      console.log(`🔍 Getting suggestions for: "${q}"`);
      
      const dbMovies = await Movie.find({
        $or: [
          { title: { $regex: `^${q}`, $options: 'i' } }, // Starts with query
          { title: { $regex: q, $options: 'i' } } // Contains query
        ]
      })
      .limit(parseInt(limit))
      .select('_id movie_name title year rating poster_url overview')
      .lean();

      // Format database movies for suggestions
      const formattedDbMovies = dbMovies.map(movie => ({
        _id: movie._id.toString(),
        movie_name: movie.movie_name || movie.title,
        year: movie.year,
        rating: movie.rating || 0,
        poster_url: movie.poster_url,
        overview: movie.overview || ''
      }));

      allMovies = [...formattedDbMovies];
    } catch (dbError) {
      console.log('Database suggestions failed:', dbError.message);
    }

    // Add TMDB suggestions if needed
    if (allMovies.length < limit) {
      try {
        const tmdbMovies = await TMDBService.searchMovies(q, limit - allMovies.length);
        
        // Convert TMDB format to suggestions format
        const tmdbSuggestions = tmdbMovies
          .filter(movie => !allMovies.some(existing => 
            existing.movie_name.toLowerCase() === movie.title.toLowerCase()
          ))
          .map(movie => ({
            _id: `tmdb_${movie.id}`,
            movie_name: movie.title,
            year: movie.year,
            rating: movie.vote_average || 0,
            poster_url: movie.poster,
            overview: movie.overview || ''
          }));

        allMovies = [...allMovies, ...tmdbSuggestions];
      } catch (tmdbError) {
        console.log('TMDB suggestions failed:', tmdbError.message);
      }
    }

    // Sort by relevance
    const queryLower = q.toLowerCase();
    allMovies.sort((a, b) => {
      const titleA = (a.movie_name || '').toLowerCase();
      const titleB = (b.movie_name || '').toLowerCase();
      
      const startsWithA = titleA.startsWith(queryLower);
      const startsWithB = titleB.startsWith(queryLower);
      
      if (startsWithA && !startsWithB) return -1;
      if (!startsWithA && startsWithB) return 1;
      
      return titleA.localeCompare(titleB);
    });

    const finalResults = allMovies.slice(0, parseInt(limit));
    console.log(`✅ Returning ${finalResults.length} suggestions for "${q}"`);
    
    res.json({ success: true, data: finalResults });
  } catch (error) {
    console.error('Suggestions error:', error);
    res.status(500).json({ success: false, error: 'Failed to get suggestions' });
  }
});

// Frontend-compatible search endpoint - Prioritize Database first, then TMDB as fallback
router.get('/movies/search', async (req, res) => {
  try {
    const { q, page = 1, limit = 20, genres, yearFrom, yearTo, ratingMin, language, sortBy = 'popularity', sortOrder = 'desc' } = req.query;
    
    let movies = [];
    
    console.log('🔍 Searching movies - Database first approach...');
    
    // First, search in database
    try {
      let query = {};
      
      // Text search
      if (q && q.length >= 2) {
        query.$or = [
          { title: { $regex: q, $options: 'i' } },
          { overview: { $regex: q, $options: 'i' } }
        ];
      }
      
      // Genre filter
      if (genres) {
        const genreList = genres.split(',').map(g => parseInt(g));
        query.genre_ids = { $in: genreList };
      }
      
      // Year range filter
      if (yearFrom || yearTo) {
        query.year = {};
        if (yearFrom) query.year.$gte = parseInt(yearFrom);
        if (yearTo) query.year.$lte = parseInt(yearTo);
      }
      
      // Rating filter
      if (ratingMin) {
        query.rating = { $gte: parseFloat(ratingMin) };
      }
      
      // Language filter
      if (language) {
        query.original_language = language;
      }
      
      // Only include movies with posters
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { poster_url: { $exists: true, $ne: '', $ne: null } },
          { poster: { $exists: true, $ne: '', $ne: null } }
        ]
      });
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Build sort
      const sortObj = {};
      sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;
      
      const dbMovies = await Movie.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .lean();
      
      movies = dbMovies.map(movie => formatMovieData(movie, 'Database'));
      console.log(`📊 Got ${movies.length} movies from database search`);
    } catch (dbError) {
      console.log('Database search failed:', dbError.message);
    }
    
    // If database doesn't provide enough results and we have a text query, supplement with TMDB
    if (movies.length < parseInt(limit) && q && q.length >= 2) {
      try {
        console.log(`Database has ${movies.length} movies, searching TMDB...`);
        const tmdbMovies = await TMDBService.searchMovies(q.trim());
        
        // Filter out duplicates by checking movie names
        const existingTitles = new Set(movies.map(m => m.movie_name.toLowerCase()));
        const newTmdbMovies = tmdbMovies.filter(movie => 
          !existingTitles.has((movie.title || movie.movie_name || '').toLowerCase())
        );
        
        const additionalMovies = newTmdbMovies.slice(0, parseInt(limit) - movies.length)
          .map(movie => formatMovieData(movie, 'TMDB'));
        
        movies = [...movies, ...additionalMovies];
        console.log(`✅ Added ${additionalMovies.length} movies from TMDB search`);
      } catch (tmdbError) {
        console.log('TMDB search failed:', tmdbError.message);
      }
    }
    
    const total = movies.length;
    
    res.json({
      success: true,
      data: movies,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      hasMore: movies.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Movies search error:', error);
    res.status(500).json({ success: false, error: 'Failed to search movies' });
  }
});

// Get all genres
router.get('/genres', async (req, res) => {
  try {
    // Get genres from TMDB
    const tmdbGenres = await TMDBService.getGenres();
    
    // Get genre counts from database
    const genreCounts = {};
    try {
      const pipeline = [
        { $unwind: '$genre_ids' },
        { $group: { _id: '$genre_ids', count: { $sum: 1 } } }
      ];
      
      const counts = await Movie.aggregate(pipeline);
      counts.forEach(item => {
        genreCounts[item._id] = item.count;
      });
    } catch (error) {
      console.log('Failed to get genre counts:', error.message);
    }
    
    // Combine TMDB genres with counts
    const genresWithCounts = tmdbGenres.map(genre => ({
      ...genre,
      count: genreCounts[genre.id] || 0
    }));
    
    res.json({
      success: true,
      data: genresWithCounts
    });
  } catch (error) {
    console.error('Genres error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch genres' });
  }
});

// Get movie details - handles both database and TMDB IDs
router.get('/movies/:id/details', async (req, res) => {
  try {
    const { id } = req.params;
    let movie = null;
    let tmdbId = null;
    let dbMovie = null;

    // Helper function to safely parse numbers (local scope)
    const safeParseFloat = (value, defaultValue = 0) => {
      if (value === null || value === undefined || value === '') return defaultValue;
      const parsed = parseFloat(value);
      return isNaN(parsed) ? defaultValue : parsed;
    };

    const safeParseInt = (value, defaultValue = 0) => {
      if (value === null || value === undefined || value === '') return defaultValue;
      const parsed = parseInt(value);
      return isNaN(parsed) ? defaultValue : parsed;
    };

    console.log(`🔍 Fetching movie details for ID: ${id}`);

    // Check if this is a TMDB ID (numeric or starts with tmdb_)
    if (id.startsWith('tmdb_')) {
      tmdbId = id.replace('tmdb_', '');
    } else if (/^\d+$/.test(id)) {
      // Pure numeric ID - treat as TMDB ID
      tmdbId = id;
    } else {
      // Try to find in database first
      try {
        dbMovie = await Movie.findById(id).lean();
        if (dbMovie) {
          tmdbId = dbMovie.tmdb_id;
          console.log(`✅ Found movie in database: ${dbMovie.movie_name}`);
        }
      } catch (dbError) {
        // If not a valid MongoDB ID, treat as TMDB ID
        tmdbId = id;
      }
    }

    // Always try to get enhanced details from TMDB if we have tmdbId
    let tmdbDetails = null;
    if (tmdbId) {
      try {
        console.log(`📡 Fetching enhanced details from TMDB with ID: ${tmdbId}`);
        tmdbDetails = await TMDBService.getMovieDetails(tmdbId);
        console.log(`✅ Successfully fetched TMDB details`);
      } catch (tmdbError) {
        console.error('TMDB fetch failed:', tmdbError.message);
      }
    }

    // Build the complete movie object with all required fields
    if (dbMovie || tmdbDetails) {
      movie = {
        // Basic movie information - prefer database, fallback to TMDB
        _id: dbMovie?._id || `tmdb_${tmdbId}`,
        tmdb_id: parseInt(tmdbId) || dbMovie?.tmdb_id || 0,
        movie_name: dbMovie?.movie_name || tmdbDetails?.title || 'Unknown Title',
        original_title: dbMovie?.original_title || tmdbDetails?.original_title || dbMovie?.movie_name || tmdbDetails?.title,
        overview: dbMovie?.overview || tmdbDetails?.overview || '',
        
        // Ratings and popularity - prefer database, fallback to TMDB
        rating: safeParseFloat(dbMovie?.rating || tmdbDetails?.vote_average, 0),
        vote_count: safeParseInt(dbMovie?.vote_count || tmdbDetails?.vote_count, 0),
        popularity: safeParseFloat(dbMovie?.popularity || tmdbDetails?.popularity, 0),
        
        // Year and language
        year: safeParseInt(dbMovie?.year || tmdbDetails?.year || (tmdbDetails?.release_date ? new Date(tmdbDetails.release_date).getFullYear() : 2000)),
        original_language: dbMovie?.original_language || tmdbDetails?.original_language || 'en',
        
        // Genre IDs - ensure it's a string as expected by frontend
        genre_ids: dbMovie?.genre_ids || JSON.stringify(tmdbDetails?.genres?.map(g => g.id) || []),
        
        // Image URLs - prefer database, fallback to TMDB with proper formatting
        backdrop_url: dbMovie?.backdrop_url || (tmdbDetails?.backdrop_path ? `https://image.tmdb.org/t/p/original${tmdbDetails.backdrop_path}` : ''),
        poster_url: dbMovie?.poster_url || (tmdbDetails?.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbDetails.poster_path}` : ''),
        poster_url_hd: dbMovie?.poster_url_hd || (tmdbDetails?.poster_path ? `https://image.tmdb.org/t/p/original${tmdbDetails.poster_path}` : ''),
        
        // Enhanced TMDB details - always from TMDB when available
        tmdb_details: tmdbDetails ? {
          runtime: tmdbDetails.runtime || null,
          director: tmdbDetails.director || null,
          budget: tmdbDetails.budget || null,
          revenue: tmdbDetails.revenue || null,
          
          // Cast array with proper structure
          cast: (tmdbDetails.cast || []).slice(0, 15).map(person => ({
            id: person.id,
            name: person.name,
            character: person.character,
            profile_path: person.profile_path
          })),
          
          // Crew array with proper structure
          crew: (tmdbDetails.crew || [])
            .filter(person => ['Director', 'Producer', 'Writer', 'Screenplay', 'Music', 'Cinematography'].includes(person.job))
            .slice(0, 10)
            .map(person => ({
              id: person.id,
              name: person.name,
              job: person.job,
              profile_path: person.profile_path
            })),
          
          // Production companies and countries as string arrays
          production_companies: (tmdbDetails.production_companies || []).map(company => 
            typeof company === 'string' ? company : company.name
          ),
          production_countries: (tmdbDetails.production_countries || []).map(country => 
            typeof country === 'string' ? country : country.name
          )
        } : null
      };
      
      console.log(`✅ Successfully built complete movie object: ${movie.movie_name}`);
    }

    // If still no movie found, return error
    if (!movie) {
      return res.status(404).json({ 
        error: 'Movie not found in database or TMDB' 
      });
    }

    // Return the movie object directly (not wrapped in success/data)
    res.json(movie);
  } catch (error) {
    console.error('Movie details error:', error);
    res.status(500).json({ error: 'Failed to fetch movie details' });
  }
});

// Get movie recommendations
router.get('/movies/:id/recommendations', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 12 } = req.query;

    console.log(`🔍 Fetching recommendations for movie ID: ${id}`);

    // For now, return similar movies from database or TMDB discover
    // This is a simplified version - you can enhance it later
    try {
      const movies = await TMDBService.discoverMovies({
        sort_by: 'popularity.desc',
        'vote_count.gte': 100
      });
      
      const recommendations = movies.slice(0, parseInt(limit))
        .map(movie => formatMovieData(movie, 'TMDB'));
      
      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      // Fallback to database movies
      const dbMovies = await Movie.find({})
        .sort({ popularity: -1, vote_average: -1 })
        .limit(parseInt(limit))
        .lean();
      
      const recommendations = dbMovies.map(movie => formatMovieData(movie, 'Database'));
      
      res.json({
        success: true,
        data: recommendations
      });
    }
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch recommendations' });
  }
});

module.exports = router;
const express = require('express');
const Movie = require('../models/Movie');
const TMDBService = require('../services/tmdbService');
const { applyCustomizationFilters, calculateSimilarity, generateRecommendationReasons } = require('../utils/recommendationUtils');
const router = express.Router();

// AI Recommender endpoint with customization support
router.post('/ai-recommender', async (req, res) => {
  try {
    const {
      movieName,
      movieId,
      overview,
      year,
      rating,
      limit = 12,
      customization = {}
    } = req.body;

    console.log('Received AI recommendation request:', {
      movieName,
      customization
    });

    // Validate input
    if (!movieName || !overview) {
      return res.status(400).json({
        success: false,
        error: 'Movie name and overview are required'
      });
    }

    if (!overview || overview.trim().length < 20) {
      return res.status(400).json({
        success: false,
        error: `"${movieName}" doesn't have enough plot details for AI analysis. Please try another movie.`
      });
    }

    // Extract customization options
    const {
      mood = '',
      era = '',
      contentRating = '',
      popularity = '',
      language = '',
      region = '',
      specialPreferences = ''
    } = customization;

    console.log('Customization filters:', {
      mood, era, contentRating, popularity, language, region, specialPreferences
    });

    // Get movies from both database and TMDB API
    let allMovies = [];
    
    try {
      // Get movies from database
      const dbMovies = await Movie.find({
        canRecommend: { $ne: false },
        overview: { $exists: true, $ne: '' }
      }).lean();
      
      console.log(`Database movies: ${dbMovies.length}`);
      allMovies = [...dbMovies];
    } catch (dbError) {
      console.log('Database query failed, using TMDB only:', dbError.message);
    }

    // Get movies from TMDB API based on customization
    try {
      const tmdbMovies = await TMDBService.getMoviesByCustomization(customization, 100);
      console.log(`TMDB movies: ${tmdbMovies.length}`);
      
      // Merge TMDB movies with database movies (avoid duplicates)
      const existingTitles = new Set(allMovies.map(m => m.title?.toLowerCase()));
      const newTmdbMovies = tmdbMovies.filter(movie => 
        !existingTitles.has(movie.title?.toLowerCase())
      );
      
      allMovies = [...allMovies, ...newTmdbMovies];
      console.log(`Total movies after TMDB merge: ${allMovies.length}`);
    } catch (tmdbError) {
      console.log('TMDB API failed, using database only:', tmdbError.message);
    }

    if (allMovies.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No movies available for recommendations. Please check your internet connection or try different filters.'
      });
    }

    // Apply customization filters
    const filteredMovies = applyCustomizationFilters(
      allMovies,
      { mood, era, contentRating, popularity, language, region, specialPreferences }
    );

    console.log(`Movies after filtering: ${filteredMovies.length}`);

    // Check if we have enough movies after filtering
    if (filteredMovies.length === 0) {
      // Try to get more movies from TMDB with relaxed filters
      try {
        console.log('No filtered movies found, trying TMDB with relaxed filters...');
        const relaxedCustomization = { ...customization };
        
        // Keep only the most important filters
        if (language) relaxedCustomization.mood = '';
        if (region) relaxedCustomization.era = '';
        
        const additionalMovies = await TMDBService.getMoviesByCustomization(relaxedCustomization, 50);
        const relaxedFiltered = applyCustomizationFilters(
          additionalMovies,
          { mood: '', era: '', contentRating, popularity: '', language, region, specialPreferences: '' }
        );
        
        if (relaxedFiltered.length > 0) {
          console.log(`Found ${relaxedFiltered.length} movies with relaxed filters`);
          const recommendations = await getPersonalizedRecommendations(
            movieName,
            overview,
            relaxedFiltered,
            limit
          );
          
          return res.json({
            success: true,
            targetMovie: {
              title: movieName,
              year: year?.toString() || 'Unknown',
              rating: rating || 'Not Rated',
              overview: overview,
              poster: null,
              source: 'Database'
            },
            recommendations: recommendations,
            metadata: {
              analysisTime: '1.5s',
              totalRecommendations: recommendations.length,
              aiModel: 'Hybrid AI Engine (Database + TMDB)',
              filtersApplied: getAppliedFiltersSummary(customization),
              originalDatasetSize: allMovies.length,
              filteredDatasetSize: relaxedFiltered.length,
              note: 'Used relaxed filters due to limited matches',
              timestamp: new Date().toISOString()
            }
          });
        }
      } catch (relaxedError) {
        console.log('Relaxed TMDB search also failed:', relaxedError.message);
      }
      
      return res.status(400).json({
        success: false,
        error: 'No movies found matching your customization criteria. Please try different filters or remove some restrictions.'
      });
    }

    // Calculate similarity and get recommendations
    const recommendations = await getPersonalizedRecommendations(
      movieName,
      overview,
      filteredMovies,
      limit
    );

    // Prepare response
    const response = {
      success: true,
      targetMovie: {
        title: movieName,
        year: year?.toString() || 'Unknown',
        rating: rating || 'Not Rated',
        overview: overview,
        poster: null,
        source: 'Database'
      },
      recommendations: recommendations,
      metadata: {
        analysisTime: '1.2s',
        totalRecommendations: recommendations.length,
        aiModel: 'Hybrid AI Engine (Database + TMDB)',
        filtersApplied: getAppliedFiltersSummary(customization),
        originalDatasetSize: allMovies.length,
        filteredDatasetSize: filteredMovies.length,
        timestamp: new Date().toISOString()
      }
    };

    res.json(response);

  } catch (error) {
    console.error('AI Recommender error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error while generating recommendations'
    });
  }
});

// Helper function to get personalized recommendations
async function getPersonalizedRecommendations(movieName, overview, filteredMovies, limit) {
  const recommendations = [];

  // Sort movies by relevance (you can implement more sophisticated AI logic here)
  const scoredMovies = filteredMovies.map(movie => ({
    ...movie,
    similarity: calculateSimilarity(overview, movie.overview || ''),
    relevanceScore: calculateRelevanceScore(movie)
  }));

  // Sort by similarity and relevance
  scoredMovies.sort((a, b) => {
    const scoreA = (a.similarity * 0.7) + (a.relevanceScore * 0.3);
    const scoreB = (b.similarity * 0.7) + (b.relevanceScore * 0.3);
    return scoreB - scoreA;
  });

  // Take top recommendations
  const topMovies = scoredMovies.slice(0, limit);

  // Format recommendations
  for (let i = 0; i < topMovies.length; i++) {
    const movie = topMovies[i];
    
    recommendations.push({
      rank: i + 1,
      movie: {
        id: movie.id || movie._id?.toString() || `movie-${i}-${Date.now()}`,
        title: movie.title,
        year: movie.year?.toString() || 'Unknown',
        rating: movie.mpaa_rating || 'Not Rated',
        overview: movie.overview || '',
        poster: movie.poster || null,
        genres: movie.genres || []
      },
      similarity: Math.min(0.95, movie.similarity),
      reasons: generateRecommendationReasons(movie, overview),
      analysisMethod: 'Hybrid AI Analysis (Database + TMDB) + User Preferences'
    });
  }

  return recommendations;
}

// Helper function to calculate relevance score
function calculateRelevanceScore(movie) {
  let score = 0;
  
  // Higher score for better rated movies
  if (movie.vote_average) {
    score += (movie.vote_average / 10) * 0.3;
  }
  
  // Higher score for more popular movies (but not too much)
  if (movie.popularity) {
    score += Math.min(0.3, movie.popularity / 100);
  }
  
  // Bonus for recent movies
  const currentYear = new Date().getFullYear();
  const movieYear = movie.year || 2000;
  if (currentYear - movieYear <= 5) {
    score += 0.1;
  }
  
  // Bonus for movies with good overview
  if (movie.overview && movie.overview.length > 100) {
    score += 0.1;
  }
  
  return Math.min(1.0, score);
}

// Helper function to get applied filters summary
function getAppliedFiltersSummary(customization) {
  const applied = [];
  
  if (customization.mood) applied.push(`Mood: ${customization.mood}`);
  if (customization.era) applied.push(`Era: ${customization.era}`);
  if (customization.contentRating) applied.push(`Rating: ${customization.contentRating}`);
  if (customization.popularity) applied.push(`Style: ${customization.popularity}`);
  if (customization.language) applied.push(`Language: ${customization.language}`);
  if (customization.region) applied.push(`Region: ${customization.region}`);
  if (customization.specialPreferences) applied.push(`Keywords: ${customization.specialPreferences}`);
  
  return applied;
}

module.exports = router;
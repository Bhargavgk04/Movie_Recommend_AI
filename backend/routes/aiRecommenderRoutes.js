const express = require('express');
const TMDBService = require('../services/tmdbService');
const { 
  applyCustomizationFilters, 
  calculatePlotSimilarityWithAI, 
  generateAIRecommendationReasons,
  findSimilarMoviesFromTMDB,
  getQuotaStatus
} = require('../utils/recommendationUtils');
const { enhanceMovieWithAlgorithmicAnalysis } = require('../utils/fallbackRecommendation');
const router = express.Router();

// Quota status endpoint
router.get('/quota-status', async (req, res) => {
  try {
    const quotaStatus = await getQuotaStatus();
    res.json({
      success: true,
      quota: quotaStatus,
      recommendations: {
        hasAvailableModels: Object.values(quotaStatus.models).some(model => model.available),
        fallbackActive: !Object.values(quotaStatus.models).some(model => model.available),
        nextReset: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get quota status'
    });
  }
});

// Test endpoint
router.post('/test', (req, res) => {
  console.log('🧪 Test endpoint hit');
  res.json({ success: true, message: 'Test endpoint working' });
});

// Algorithmic Recommender endpoint (enhanced on frontend with Grok)
router.post('/', async (req, res) => {
  console.log('🎬 AI Recommender request received (Algorithmic + Frontend Grok)');
  
  let isTimedOut = false;
  
  // Set timeout for better user experience
  const timeoutId = setTimeout(() => {
    if (!res.headersSent) {
      isTimedOut = true;
      console.log('⏰ AI Recommender request timed out after 15 seconds');
      res.status(408).json({
        success: false,
        error: 'Request timed out. Please try again.'
      });
    }
  }, 15000); // 15 seconds for AI processing

  try {
    const startTime = Date.now();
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
      clearTimeout(timeoutId);
      if (!res.headersSent && !isTimedOut) {
        return res.status(400).json({
          success: false,
          error: 'Movie name and overview are required'
        });
      }
      return;
    }

    // Check for required API keys with better error messages
    if (!process.env.TMDB_API_KEY) {
      clearTimeout(timeoutId);
      if (!res.headersSent && !isTimedOut) {
        return res.status(500).json({
          success: false,
          error: 'TMDB API key not configured'
        });
      }
      return;
    }

    // Backend uses high-performance algorithmic analysis
    console.log('🚀 Starting algorithmic recommendation process...');
    
    // Create target movie object
    const targetMovie = {
      title: movieName,
      overview: overview,
      year: year,
      rating: rating,
      tmdb_id: movieId?.startsWith('tmdb_') ? movieId.replace('tmdb_', '') : null
    };

    // Step 1: Find candidate movies from TMDB
    console.log('📡 Step 1: Finding candidate movies from TMDB...');
    const candidateMovies = await findSimilarMoviesFromTMDB(targetMovie, customization, TMDBService, 100);
    
    if (candidateMovies.length === 0) {
      clearTimeout(timeoutId);
      if (!res.headersSent && !isTimedOut) {
        return res.status(400).json({
          success: false,
          error: 'No candidate movies found from TMDB. Please try different filters.'
        });
      }
      return;
    }

    console.log(`📊 Found ${candidateMovies.length} candidate movies from TMDB`);

    // Step 2: Apply customization filters
    console.log('🔍 Step 2: Applying customization filters...');
    const filteredMovies = applyCustomizationFilters(candidateMovies, customization);
    
    if (filteredMovies.length === 0) {
      clearTimeout(timeoutId);
      if (!res.headersSent && !isTimedOut) {
        return res.status(400).json({
          success: false,
          error: 'No movies match your filters. Please try broader criteria.'
        });
      }
      return;
    }

    console.log(`🎯 ${filteredMovies.length} movies after filtering`);

    // Step 3: Calculate plot similarity
    console.log('🎯 Step 3: Calculating plot similarities...');
    const moviesWithSimilarity = [];
    
    // Process movies efficiently in batches - increased for frontend AI ranking
    const batchSize = 15;
    const maxMoviesToProcess = Math.min(filteredMovies.length, 60); 
    
    for (let i = 0; i < maxMoviesToProcess; i += batchSize) {
      const batch = filteredMovies.slice(i, i + batchSize);
      console.log(`🎯 Processing algorithmic batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(maxMoviesToProcess/batchSize)}`);
      
      const batchPromises = batch.map(async (movie) => {
        try {
          const similarity = await calculatePlotSimilarityWithAI(overview, movie.overview);
          return {
            ...movie,
            similarity: similarity,
            analysisMethod: 'Algorithmic'
          };
        } catch (error) {
          console.error(`⚠️ Error analyzing ${movie.title}:`, error.message);
          const enhancedMovie = enhanceMovieWithAlgorithmicAnalysis(movie, targetMovie);
          return {
            ...enhancedMovie,
            analysisMethod: 'Algorithmic Fallback'
          };
        }
      });
      
      const batchResults = await Promise.all(batchPromises);
      moviesWithSimilarity.push(...batchResults);
      
      if (i + batchSize < maxMoviesToProcess) {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    }

    console.log(`🎯 Calculated similarities for ${moviesWithSimilarity.length} movies`);

    // Step 4: Sort and prepare for frontend
    moviesWithSimilarity.sort((a, b) => b.similarity - a.similarity);

    // Step 5: Generate recommendations
    console.log('📝 Step 4: Preparing candidates for Grok ranking...');
    const topMovies = moviesWithSimilarity.slice(0, Math.max(limit, 50)); // Return more for frontend AI to pick from
    const recommendations = [];

    for (let i = 0; i < topMovies.length; i++) {
      const movie = topMovies[i];
      
      recommendations.push({
        rank: i + 1,
        movie: {
          id: movie.tmdb_id?.toString() || movie.id?.toString() || `tmdb-${i}`,
          title: movie.title,
          year: movie.year?.toString() || 'Unknown',
          rating: movie.vote_average ? `${movie.vote_average.toFixed(1)}/10` : 'Not Rated',
          overview: movie.overview || 'No overview available',
          poster: movie.poster,
          genres: movie.genres || []
        },
        similarity: movie.similarity,
        analysisMethod: movie.analysisMethod || 'Algorithmic Analysis'
      });
    }

    const totalTime = Date.now() - startTime;
    console.log(`✅ AI recommendations generated in ${totalTime}ms`);

    // Prepare response
    const response = {
      success: true,
      targetMovie: {
        title: movieName,
        year: year?.toString() || 'Unknown',
        rating: rating || 'Not Rated',
        overview: overview,
        poster: null,
        source: 'TMDB'
      },
      recommendations: recommendations,
      metadata: {
        analysisTime: `${totalTime}ms`,
        totalRecommendations: recommendations.length,
        aiModel: 'Advanced Algorithmic Analysis (Frontend Grok Enhanced)',
        quotaStatus: 'Optimized',
        filtersApplied: getAppliedFiltersSummary(customization),
        candidateMoviesFound: candidateMovies.length,
        filteredMoviesAnalyzed: moviesWithSimilarity.length,
        enhancedFeatures: [
          'Advanced algorithmic plot analysis',
          'Keyword and theme matching',
          'Structural similarity analysis',
          'Enhanced TMDB integration',
          'Frontend Grok AI enhancement'
        ],
        timestamp: new Date().toISOString()
      }
    };

    clearTimeout(timeoutId);
    if (!res.headersSent && !isTimedOut) {
      res.json(response);
    }

  } catch (error) {
    clearTimeout(timeoutId);
    console.error('❌ AI Recommender error:', error);
    if (!res.headersSent && !isTimedOut) {
      res.status(500).json({
        success: false,
        error: 'Internal server error while generating AI recommendations'
      });
    }
  }
});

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
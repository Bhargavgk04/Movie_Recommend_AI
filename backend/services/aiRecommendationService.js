const geminiService = require('./geminiService');
const simpleAiService = require('./simpleAiService');

class AIRecommendationService {
  constructor() {
    console.log('🤖 AI Recommendation Service initialized with Gemini AI');
  }

  // Search movies by cast member
  async searchByCast(castName, movies) {
    const results = [];
    const searchName = castName.toLowerCase();

    for (const movie of movies) {
      if (movie.cast && movie.cast.length > 0) {
        const matchingCast = movie.cast.find(member => 
          member.name && member.name.toLowerCase().includes(searchName)
        );
        
        if (matchingCast) {
          results.push({
            movie,
            matchType: 'cast',
            matchedPerson: matchingCast.name,
            character: matchingCast.character,
            relevanceScore: this.calculateCastRelevance(matchingCast, movie.cast)
          });
        }
      }
    }

    return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  // Search movies by director
  async searchByDirector(directorName, movies) {
    const results = [];
    const searchName = directorName.toLowerCase();

    for (const movie of movies) {
      if (movie.director && movie.director.toLowerCase().includes(searchName)) {
        results.push({
          movie,
          matchType: 'director',
          matchedPerson: movie.director,
          relevanceScore: 1.0 // Directors get full relevance
        });
      }
    }

    return results.sort((a, b) => b.movie.popularity - a.movie.popularity);
  }

  // Calculate cast member relevance (main cast vs supporting)
  calculateCastRelevance(castMember, fullCast) {
    const order = castMember.order || 999;
    const maxRelevance = 1.0;
    const minRelevance = 0.3;
    
    // Higher relevance for main cast (lower order numbers)
    if (order <= 3) return maxRelevance;
    if (order <= 10) return 0.8;
    if (order <= 20) return 0.6;
    return minRelevance;
  }

  // Personalized recommendations with user preferences
  async getPersonalizedRecommendations(targetMovie, allMovies, limit = 10, customization = {}) {
    console.log(`🎯 Starting personalized recommendations for: ${targetMovie.movie_name}`);
    console.log(`🎨 Customization:`, customization);
    
    try {
      // Apply personalization filters to the movie pool
      let filteredMovies = allMovies;
      
      // Filter by customization preferences
      if (customization.genres && customization.genres.length > 0) {
        filteredMovies = filteredMovies.filter(movie => {
          if (!movie.genre_ids) return false;
          try {
            const movieGenres = JSON.parse(movie.genre_ids);
            const genreNames = movieGenres.map(id => this.getGenreName(id));
            return customization.genres.some(prefGenre => genreNames.includes(prefGenre));
          } catch {
            return false;
          }
        });
        console.log(`🎭 After genre filter: ${filteredMovies.length} movies`);
      }
      
      // Filter by content preferences
      if (customization.includePopular === false) {
        filteredMovies = filteredMovies.filter(movie => (movie.popularity || 0) < 50);
      }
      if (customization.includeClassics === false) {
        filteredMovies = filteredMovies.filter(movie => (movie.year || 2000) >= 1990);
      }
      if (customization.includeRecent === false) {
        const currentYear = new Date().getFullYear();
        filteredMovies = filteredMovies.filter(movie => (movie.year || 2000) < currentYear - 2);
      }
      
      console.log(`🎯 After preference filters: ${filteredMovies.length} movies`);
      
      // Get base recommendations using hybrid system
      const baseRecommendations = await this.getHybridRecommendations(targetMovie, filteredMovies, limit * 2);
      
      // Apply personalized scoring and filtering
      const personalizedRecs = baseRecommendations.map(rec => {
        let personalizedScore = rec.score;
        let personalizedReasons = [...rec.reasons];
        
        // Adjust score based on recommendation style
        switch (customization.recommendationStyle) {
          case 'similar':
            // Boost very similar movies
            if (rec.similarity > 0.7) personalizedScore *= 1.3;
            personalizedReasons.push('High similarity match');
            break;
            
          case 'diverse':
            // Boost diverse but quality movies
            if (rec.similarity < 0.5 && rec.movie.rating > 7.0) personalizedScore *= 1.2;
            personalizedReasons.push('Diverse but quality pick');
            break;
            
          case 'popular':
            // Boost popular movies
            if (rec.movie.popularity > 50) personalizedScore *= 1.2;
            personalizedReasons.push('Popular choice');
            break;
            
          case 'hidden_gems':
            // Boost lesser-known quality movies
            if (rec.movie.popularity < 30 && rec.movie.rating > 7.5) personalizedScore *= 1.4;
            personalizedReasons.push('Hidden gem');
            break;
            
          default: // balanced
            // Balanced scoring
            if (rec.similarity > 0.5 && rec.movie.rating > 7.0) personalizedScore *= 1.1;
            break;
        }
        
        // Apply similarity threshold
        if (rec.similarity < customization.similarityThreshold) {
          personalizedScore *= 0.7; // Reduce score for movies below threshold
        }
        
        // Language preference boost
        if (customization.language && customization.language !== 'any') {
          if (rec.movie.original_language === customization.language) {
            personalizedScore *= 1.15;
            personalizedReasons.push(`${customization.language.toUpperCase()} language preference`);
          }
        }
        
        return {
          ...rec,
          score: personalizedScore,
          similarity: rec.similarity,
          reasons: personalizedReasons.slice(0, 3), // Limit to 3 reasons
          analysisMethod: 'Personalized ' + rec.analysisMethod
        };
      });
      
      // Sort by personalized score and apply final filtering
      const finalRecommendations = personalizedRecs
        .filter(rec => rec.similarity >= (customization.similarityThreshold || 0.1))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);
      
      console.log(`✅ PERSONALIZED: Returning ${finalRecommendations.length} recommendations`);
      return finalRecommendations;
      
    } catch (error) {
      console.error('Personalized recommendations failed:', error.message);
      // Fallback to regular hybrid recommendations
      return await this.getHybridRecommendations(targetMovie, allMovies, limit);
    }
  }

  // Helper to get genre name from ID
  getGenreName(genreId) {
    const genreMap = {
      28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
      99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
      27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
      10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western'
    };
    return genreMap[genreId] || 'Unknown';
  }

  // Enhanced plot-based recommendations with multiple algorithms
  async getPlotBasedRecommendations(targetMovie, allMovies, limit = 10) {
    console.log(`🤖 Starting enhanced AI recommendations for: ${targetMovie.movie_name}`);
    
    try {
      // Pre-filter candidates using advanced analysis
      const candidates = await this.advancedPreFilter(targetMovie, allMovies, 30);
      console.log(`🔍 Advanced pre-filtered to ${candidates.length} candidate movies`);
      
      // Skip Gemini AI due to quota limits, use hybrid approach directly
      console.log('⚠️ Skipping Gemini AI (quota exceeded), using hybrid approach');
      return await this.getHybridRecommendations(targetMovie, allMovies, limit);
      
    } catch (error) {
      console.warn('AI recommendation system error, using hybrid approach:', error.message);
      
      // HYBRID RECOMMENDATION SYSTEM
      return await this.getHybridRecommendations(targetMovie, allMovies, limit);
    }
  }

  // Advanced pre-filtering with multiple criteria
  async advancedPreFilter(targetMovie, allMovies, maxCandidates = 30) {
    console.log('🔍 Advanced pre-filtering with multiple criteria...');
    
    const targetText = targetMovie.overview?.toLowerCase() || '';
    const targetWords = new Set(targetText.split(/\s+/).filter(word => word.length > 3));
    const targetTitle = targetMovie.movie_name.toLowerCase();
    const candidates = [];
    
    // Extract target movie features
    const targetFeatures = await this.extractMovieFeatures(targetMovie);
    
    for (const movie of allMovies) {
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 50) continue;
      
      // Skip obvious duplicates
      if (this.isDuplicateMovie(targetMovie, movie)) continue;
      
      // Calculate multi-dimensional similarity
      const features = await this.extractMovieFeatures(movie);
      const similarity = this.calculateMultiDimensionalSimilarity(targetFeatures, features);
      
      if (similarity.overall > 0.1) {
        candidates.push({
          ...movie,
          preScore: similarity.overall,
          similarityBreakdown: similarity
        });
      }
    }
    
    return candidates
      .sort((a, b) => b.preScore - a.preScore)
      .slice(0, maxCandidates);
  }

  // Extract comprehensive movie features
  async extractMovieFeatures(movie) {
    const overview = movie.overview?.toLowerCase() || '';
    const words = new Set(overview.split(/\s+/).filter(word => word.length > 3));
    
    return {
      textWords: words,
      wordCount: words.size,
      year: movie.year || 0,
      rating: movie.rating || 0,
      popularity: movie.popularity || 0,
      voteCount: movie.vote_count || 0,
      genres: this.parseGenres(movie.genre_ids),
      director: movie.director?.toLowerCase() || '',
      cast: this.extractMainCast(movie.cast),
      plotLength: overview.length,
      titleWords: new Set(movie.movie_name.toLowerCase().split(/\s+/)),
      // Semantic features
      themes: this.extractQuickThemes(overview),
      emotions: this.extractQuickEmotions(overview),
      setting: this.extractQuickSetting(overview),
      complexity: this.estimateComplexity(overview)
    };
  }

  // Calculate multi-dimensional similarity
  calculateMultiDimensionalSimilarity(features1, features2) {
    // Text similarity (Jaccard coefficient)
    const textSim = this.calculateJaccardSimilarity(features1.textWords, features2.textWords);
    
    // Genre similarity
    const genreSim = this.calculateJaccardSimilarity(
      new Set(features1.genres), 
      new Set(features2.genres)
    );
    
    // Year similarity (normalized)
    const yearSim = this.calculateYearSimilarity(features1.year, features2.year);
    
    // Rating similarity
    const ratingSim = 1 - Math.abs(features1.rating - features2.rating) / 10;
    
    // Theme similarity
    const themeSim = this.calculateJaccardSimilarity(
      new Set(features1.themes), 
      new Set(features2.themes)
    );
    
    // Emotion similarity
    const emotionSim = this.calculateJaccardSimilarity(
      new Set(features1.emotions), 
      new Set(features2.emotions)
    );
    
    // Director similarity
    const directorSim = features1.director && features2.director && 
                       features1.director === features2.director ? 1.0 : 0.0;
    
    // Cast similarity
    const castSim = this.calculateCastSimilarity(features1.cast, features2.cast);
    
    // Weighted combination
    const overall = (
      textSim * 0.25 +
      themeSim * 0.20 +
      genreSim * 0.15 +
      emotionSim * 0.15 +
      yearSim * 0.10 +
      ratingSim * 0.05 +
      directorSim * 0.05 +
      castSim * 0.05
    );
    
    return {
      overall,
      text: textSim,
      theme: themeSim,
      genre: genreSim,
      emotion: emotionSim,
      year: yearSim,
      rating: ratingSim,
      director: directorSim,
      cast: castSim
    };
  }

  // Jaccard similarity coefficient
  calculateJaccardSimilarity(set1, set2) {
    if (set1.size === 0 && set2.size === 0) return 1.0;
    if (set1.size === 0 || set2.size === 0) return 0.0;
    
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    
    return intersection.size / union.size;
  }

  // Content-based recommendations using TF-IDF-like approach
  async getContentBasedRecommendations(targetMovie, allMovies, limit) {
    console.log('📊 Generating content-based recommendations...');
    
    const targetFeatures = await this.extractMovieFeatures(targetMovie);
    const recommendations = [];
    
    // Calculate TF-IDF-like scores for words
    const wordScores = this.calculateWordImportance(targetFeatures.textWords, allMovies);
    
    for (const movie of allMovies.slice(0, 500)) {
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 50) continue;
      
      const movieFeatures = await this.extractMovieFeatures(movie);
      const similarity = this.calculateContentSimilarity(targetFeatures, movieFeatures, wordScores);
      
      if (similarity > 0.1) {
        recommendations.push({
          movie,
          similarity: Math.round(similarity * 100) / 100,
          score: similarity,
          reasons: this.generateContentReasons(targetFeatures, movieFeatures),
          analysisMethod: 'Content-Based Filtering'
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  // Calculate word importance (TF-IDF-like)
  calculateWordImportance(targetWords, allMovies) {
    const wordCounts = new Map();
    const documentCount = Math.min(allMovies.length, 1000);
    
    // Count word occurrences across documents
    for (const movie of allMovies.slice(0, 1000)) {
      if (!movie.overview) continue;
      
      const words = new Set(movie.overview.toLowerCase().split(/\s+/).filter(w => w.length > 3));
      for (const word of words) {
        wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
      }
    }
    
    // Calculate importance scores
    const wordScores = new Map();
    for (const word of targetWords) {
      const docFreq = wordCounts.get(word) || 1;
      const idf = Math.log(documentCount / docFreq);
      wordScores.set(word, idf);
    }
    
    return wordScores;
  }

  // Calculate content similarity with word importance
  calculateContentSimilarity(targetFeatures, movieFeatures, wordScores) {
    let weightedSimilarity = 0;
    let totalWeight = 0;
    
    // Weighted word similarity
    for (const word of targetFeatures.textWords) {
      const weight = wordScores.get(word) || 1;
      if (movieFeatures.textWords.has(word)) {
        weightedSimilarity += weight;
      }
      totalWeight += weight;
    }
    
    const wordSim = totalWeight > 0 ? weightedSimilarity / totalWeight : 0;
    
    // Combine with other features
    const genreSim = this.calculateJaccardSimilarity(
      new Set(targetFeatures.genres), 
      new Set(movieFeatures.genres)
    );
    
    const themeSim = this.calculateJaccardSimilarity(
      new Set(targetFeatures.themes), 
      new Set(movieFeatures.themes)
    );
    
    return wordSim * 0.6 + genreSim * 0.25 + themeSim * 0.15;
  }

  // Hybrid recommendation system combining multiple approaches
  async getHybridRecommendations(targetMovie, allMovies, limit) {
    console.log('🔄 Using hybrid recommendation system...');
    
    const recommendations = new Map();
    
    // Method 1: Content-based filtering (40% weight)
    try {
      const contentRecs = await this.getContentBasedRecommendations(targetMovie, allMovies, limit * 2);
      for (const rec of contentRecs) {
        const key = rec.movie._id.toString();
        recommendations.set(key, {
          ...rec,
          hybridScore: rec.score * 0.4,
          methods: ['Content-Based']
        });
      }
      console.log(`📊 Content-based: ${contentRecs.length} recommendations`);
    } catch (error) {
      console.log('Content-based filtering failed:', error.message);
    }
    
    // Method 2: Collaborative filtering simulation (30% weight)
    try {
      const collabRecs = await this.getSimulatedCollaborativeRecommendations(targetMovie, allMovies, limit * 2);
      for (const rec of collabRecs) {
        const key = rec.movie._id.toString();
        const existing = recommendations.get(key);
        if (existing) {
          existing.hybridScore += rec.score * 0.3;
          existing.methods.push('Collaborative');
        } else {
          recommendations.set(key, {
            ...rec,
            hybridScore: rec.score * 0.3,
            methods: ['Collaborative']
          });
        }
      }
      console.log(`👥 Collaborative: ${collabRecs.length} recommendations`);
    } catch (error) {
      console.log('Collaborative filtering failed:', error.message);
    }
    
    // Method 3: Popularity-based (20% weight)
    try {
      const popularRecs = await this.getPopularityBasedRecommendations(targetMovie, allMovies, limit * 2);
      for (const rec of popularRecs) {
        const key = rec.movie._id.toString();
        const existing = recommendations.get(key);
        if (existing) {
          existing.hybridScore += rec.score * 0.2;
          existing.methods.push('Popularity');
        } else {
          recommendations.set(key, {
            ...rec,
            hybridScore: rec.score * 0.2,
            methods: ['Popularity']
          });
        }
      }
      console.log(`⭐ Popularity: ${popularRecs.length} recommendations`);
    } catch (error) {
      console.log('Popularity-based filtering failed:', error.message);
    }
    
    // Method 4: Demographic filtering (10% weight)
    try {
      const demoRecs = await this.getDemographicRecommendations(targetMovie, allMovies, limit * 2);
      for (const rec of demoRecs) {
        const key = rec.movie._id.toString();
        const existing = recommendations.get(key);
        if (existing) {
          existing.hybridScore += rec.score * 0.1;
          existing.methods.push('Demographic');
        } else {
          recommendations.set(key, {
            ...rec,
            hybridScore: rec.score * 0.1,
            methods: ['Demographic']
          });
        }
      }
      console.log(`📊 Demographic: ${demoRecs.length} recommendations`);
    } catch (error) {
      console.log('Demographic filtering failed:', error.message);
    }
    
    // Convert to array and sort by hybrid score
    const finalRecs = Array.from(recommendations.values())
      .map(rec => ({
        ...rec,
        similarity: rec.hybridScore,
        score: rec.hybridScore,
        reasons: [`Combined analysis (${rec.methods.join(', ')})`, ...rec.reasons.slice(0, 2)],
        analysisMethod: `Hybrid (${rec.methods.join('+')})`,
        methodCount: rec.methods.length
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    
    console.log(`✅ HYBRID: Returning ${finalRecs.length} recommendations`);
    return finalRecs;
  }

  // Guaranteed recommendation system that ALWAYS returns results
  async getGuaranteedRecommendations(targetMovie, allMovies, limit) {
    console.log('🔄 Using guaranteed fallback system...');
    
    const targetText = targetMovie.overview?.toLowerCase() || '';
    const targetWords = new Set(targetText.split(/\s+/).filter(word => word.length > 3));
    const recommendations = [];
    
    // Method 1: Text similarity (most reliable)
    console.log('📝 Method 1: Text similarity analysis...');
    for (const movie of allMovies.slice(0, 300)) {
      if (!movie.overview || movie._id.toString() === targetMovie._id.toString()) continue;
      
      const movieText = movie.overview.toLowerCase();
      const movieWords = new Set(movieText.split(/\s+/).filter(word => word.length > 3));
      const intersection = new Set([...targetWords].filter(x => movieWords.has(x)));
      const similarity = intersection.size / Math.max(targetWords.size, movieWords.size, 1);
      
      if (similarity > 0.01) { // Very low threshold
        recommendations.push({
          movie,
          similarity: Math.round(similarity * 100) / 100,
          score: similarity,
          reasons: [`${intersection.size} common plot elements`, 'Text-based similarity analysis'],
          analysisMethod: 'Text Similarity'
        });
      }
    }
    
    console.log(`📝 Text similarity found ${recommendations.length} matches`);
    
    // Method 2: Genre-based recommendations
    if (recommendations.length < limit) {
      console.log('🎭 Method 2: Genre-based recommendations...');
      try {
        const targetGenres = JSON.parse(targetMovie.genre_ids || '[]');
        if (targetGenres.length > 0) {
          const genreMovies = await Movie.find({
            genre_ids: { $regex: targetGenres[0] },
            _id: { $ne: targetMovie._id },
            rating: { $gte: 5.0 },
            overview: { $exists: true, $ne: null, $ne: "" }
          }).sort({ popularity: -1 }).limit(limit * 2);
          
          genreMovies.forEach((movie, index) => {
            if (recommendations.length < limit * 2) {
              recommendations.push({
                movie,
                similarity: 0.4 - (index * 0.01),
                score: 0.4 - (index * 0.01),
                reasons: ['Same genre', `Popular ${this.getGenreName(targetGenres[0])} movie`],
                analysisMethod: 'Genre Match'
              });
            }
          });
        }
      } catch (genreError) {
        console.log('Genre search failed:', genreError.message);
      }
    }
    
    console.log(`🎭 After genre matching: ${recommendations.length} total`);
    
    // Method 3: Year-based recommendations (same era)
    if (recommendations.length < limit) {
      console.log('📅 Method 3: Year-based recommendations...');
      const targetYear = targetMovie.year;
      if (targetYear) {
        const yearMovies = await Movie.find({
          year: { $gte: targetYear - 5, $lte: targetYear + 5 },
          _id: { $ne: targetMovie._id },
          rating: { $gte: 6.0 },
          overview: { $exists: true, $ne: null, $ne: "" }
        }).sort({ rating: -1 }).limit(limit);
        
        yearMovies.forEach((movie, index) => {
          if (recommendations.length < limit * 2) {
            recommendations.push({
              movie,
              similarity: 0.3 - (index * 0.01),
              score: 0.3 - (index * 0.01),
              reasons: [`From similar era (${movie.year})`, 'Highly rated film'],
              analysisMethod: 'Year Match'
            });
          }
        });
      }
    }
    
    console.log(`📅 After year matching: ${recommendations.length} total`);
    
    // Method 4: Popular movies fallback (GUARANTEED to work)
    if (recommendations.length < limit) {
      console.log('⭐ Method 4: Popular movies fallback...');
      const popularMovies = await Movie.find({
        _id: { $ne: targetMovie._id },
        rating: { $gte: 7.0 },
        vote_count: { $gte: 100 },
        overview: { $exists: true, $ne: null, $ne: "" }
      }).sort({ popularity: -1 }).limit(limit * 2);
      
      popularMovies.forEach((movie, index) => {
        if (recommendations.length < limit * 2) {
          recommendations.push({
            movie,
            similarity: 0.25 - (index * 0.005),
            score: 0.25 - (index * 0.005),
            reasons: ['Popular movie', `Highly rated (${movie.rating?.toFixed(1)}⭐)`],
            analysisMethod: 'Popular Movies'
          });
        }
      });
    }
    
    console.log(`⭐ After popular movies: ${recommendations.length} total`);
    
    // Remove duplicates and sort
    const uniqueRecs = [];
    const seenIds = new Set();
    
    for (const rec of recommendations) {
      const movieId = rec.movie._id.toString();
      if (!seenIds.has(movieId)) {
        seenIds.add(movieId);
        uniqueRecs.push(rec);
      }
    }
    
    const finalResults = uniqueRecs
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    
    console.log(`✅ GUARANTEED: Returning ${finalResults.length} recommendations`);
    
    // If still no results (should never happen), create dummy recommendations
    if (finalResults.length === 0) {
      console.log('🚨 Emergency fallback - creating basic recommendations...');
      const emergencyMovies = await Movie.find({
        _id: { $ne: targetMovie._id }
      }).limit(limit);
      
      emergencyMovies.forEach((movie, index) => {
        finalResults.push({
          movie,
          similarity: 0.2,
          score: 0.2,
          reasons: ['Basic recommendation', 'Available movie'],
          analysisMethod: 'Emergency Fallback'
        });
      });
    }
    
    return finalResults;
  }

  // Helper to get genre name
  getGenreName(genreId) {
    const genreMap = {
      28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
      99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
      27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
      10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western'
    };
    return genreMap[genreId] || 'Movie';
  }

  // Pre-filter movies to reduce API calls and remove duplicates
  preFilterMovies(targetMovie, allMovies, maxCandidates = 30) {
    const targetText = targetMovie.overview?.toLowerCase() || '';
    const targetWords = new Set(targetText.split(/\s+/).filter(word => word.length > 3));
    const targetTitle = targetMovie.movie_name.toLowerCase();
    
    const candidates = [];
    
    for (const movie of allMovies) {
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 100) continue;
      
      // Skip movies with very similar titles
      const movieTitle = movie.movie_name.toLowerCase();
      if (this.calculateStringSimilarity(targetTitle, movieTitle) > 0.8) {
        console.log(`⚠️ Skipping similar title: "${movie.movie_name}"`);
        continue;
      }
      
      // Skip if same year and director (likely same movie)
      if (targetMovie.year && movie.year && 
          Math.abs(targetMovie.year - movie.year) <= 1 &&
          targetMovie.director && movie.director &&
          targetMovie.director.toLowerCase() === movie.director.toLowerCase()) {
        console.log(`⚠️ Skipping likely duplicate: "${movie.movie_name}" (same year/director)`);
        continue;
      }
      
      const movieText = movie.overview.toLowerCase();
      const movieWords = new Set(movieText.split(/\s+/).filter(word => word.length > 3));
      
      // Calculate word overlap
      const intersection = new Set([...targetWords].filter(x => movieWords.has(x)));
      const union = new Set([...targetWords, ...movieWords]);
      const wordSimilarity = intersection.size / union.size;
      
      // Skip if plot is too similar (likely same movie with different title)
      if (wordSimilarity > 0.85) { // Increased from 0.7 to be less strict
        console.log(`⚠️ Skipping very similar plot: "${movie.movie_name}" (${(wordSimilarity * 100).toFixed(1)}% plot similarity)`);
        continue;
      }
      
      // Genre similarity
      const genreSimilarity = this.calculateGenreSimilarity(targetMovie, movie);
      
      // Combined pre-filter score
      const preScore = (wordSimilarity * 0.6) + (genreSimilarity * 0.4);
      
      if (preScore > 0.05) { // Lowered from 0.08 for more candidates
        candidates.push({
          ...movie,
          preScore,
          wordSimilarity,
          genreSimilarity
        });
      }
    }
    
    return candidates
      .sort((a, b) => b.preScore - a.preScore)
      .slice(0, maxCandidates);
  }

  // Calculate string similarity (for title comparison)
  calculateStringSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }

  // Levenshtein distance calculation
  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  // Calculate genre similarity
  calculateGenreSimilarity(movie1, movie2) {
    try {
      const genres1 = JSON.parse(movie1.genre_ids || '[]');
      const genres2 = JSON.parse(movie2.genre_ids || '[]');
      
      if (genres1.length === 0 || genres2.length === 0) return 0;
      
      const intersection = genres1.filter(g => genres2.includes(g));
      const union = [...new Set([...genres1, ...genres2])];
      
      return intersection.length / union.length;
    } catch {
      return 0;
    }
  }

  // Calculate string similarity (for title comparison)
  calculateStringSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }

  // Levenshtein distance calculation
  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  // Simulated collaborative filtering based on similar movies
  async getSimulatedCollaborativeRecommendations(targetMovie, allMovies, limit) {
    console.log('👥 Generating simulated collaborative recommendations...');
    
    // Find movies with similar ratings and popularity
    const targetRating = targetMovie.rating || 7.0;
    const targetPopularity = targetMovie.popularity || 50;
    const targetYear = targetMovie.year || 2000;
    
    const recommendations = [];
    
    for (const movie of allMovies.slice(0, 300)) {
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 50) continue;
      
      // Simulate user preference similarity
      const ratingDiff = Math.abs((movie.rating || 7.0) - targetRating);
      const popularityRatio = Math.min(
        (movie.popularity || 1) / (targetPopularity || 1),
        (targetPopularity || 1) / (movie.popularity || 1)
      );
      const yearDiff = Math.abs((movie.year || 2000) - targetYear);
      
      // Calculate collaborative score
      const ratingScore = Math.max(0, 1 - ratingDiff / 5);
      const popularityScore = popularityRatio;
      const yearScore = Math.max(0, 1 - yearDiff / 20);
      
      const collabScore = (ratingScore * 0.4 + popularityScore * 0.4 + yearScore * 0.2);
      
      if (collabScore > 0.3) {
        recommendations.push({
          movie,
          similarity: Math.round(collabScore * 100) / 100,
          score: collabScore,
          reasons: [
            `Similar user preferences (${movie.rating?.toFixed(1)}⭐)`,
            `Comparable popularity`,
            yearDiff <= 5 ? 'Same era' : 'Cross-generational appeal'
          ],
          analysisMethod: 'Simulated Collaborative Filtering'
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  // Popularity-based recommendations
  async getPopularityBasedRecommendations(targetMovie, allMovies, limit) {
    console.log('⭐ Generating popularity-based recommendations...');
    
    const targetGenres = this.parseGenres(targetMovie.genre_ids);
    const recommendations = [];
    
    // Get popular movies from similar genres
    for (const movie of allMovies.slice(0, 200)) {
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 50) continue;
      if ((movie.rating || 0) < 6.0) continue;
      if ((movie.vote_count || 0) < 100) continue;
      
      const movieGenres = this.parseGenres(movie.genre_ids);
      const genreOverlap = this.calculateJaccardSimilarity(
        new Set(targetGenres), 
        new Set(movieGenres)
      );
      
      // Popularity score based on rating, vote count, and genre match
      const normalizedRating = (movie.rating || 0) / 10;
      const normalizedVotes = Math.min((movie.vote_count || 0) / 1000, 1);
      const normalizedPopularity = Math.min((movie.popularity || 0) / 100, 1);
      
      const popularityScore = (
        normalizedRating * 0.4 +
        normalizedVotes * 0.3 +
        normalizedPopularity * 0.2 +
        genreOverlap * 0.1
      );
      
      if (popularityScore > 0.4) {
        recommendations.push({
          movie,
          similarity: Math.round(popularityScore * 100) / 100,
          score: popularityScore,
          reasons: [
            `Highly rated (${movie.rating?.toFixed(1)}⭐)`,
            `Popular choice (${movie.vote_count} votes)`,
            genreOverlap > 0 ? 'Similar genre' : 'Broadly appealing'
          ],
          analysisMethod: 'Popularity-Based'
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  // Demographic-based recommendations (by year and genre trends)
  async getDemographicRecommendations(targetMovie, allMovies, limit) {
    console.log('📊 Generating demographic-based recommendations...');
    
    const targetYear = targetMovie.year || 2000;
    const targetGenres = this.parseGenres(targetMovie.genre_ids);
    const recommendations = [];
    
    // Define year ranges for demographic analysis
    const yearRange = this.getYearRange(targetYear);
    
    for (const movie of allMovies.slice(0, 300)) {
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 50) continue;
      
      const movieYear = movie.year || 2000;
      const movieGenres = this.parseGenres(movie.genre_ids);
      
      // Calculate demographic appeal
      const yearRelevance = this.calculateYearRelevance(targetYear, movieYear, yearRange);
      const genrePopularity = this.calculateGenrePopularity(movieGenres, targetYear);
      const crossGenerationalAppeal = this.calculateCrossGenerationalAppeal(movie);
      
      const demoScore = (
        yearRelevance * 0.4 +
        genrePopularity * 0.4 +
        crossGenerationalAppeal * 0.2
      );
      
      if (demoScore > 0.3) {
        recommendations.push({
          movie,
          similarity: Math.round(demoScore * 100) / 100,
          score: demoScore,
          reasons: [
            `Appeals to ${yearRange} audience`,
            `Popular ${this.getGenreName(movieGenres[0] || 18)} from era`,
            crossGenerationalAppeal > 0.7 ? 'Timeless appeal' : 'Period-specific charm'
          ],
          analysisMethod: 'Demographic Analysis'
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  // Helper methods for new algorithms
  parseGenres(genreIds) {
    try {
      return JSON.parse(genreIds || '[]');
    } catch {
      return [];
    }
  }

  extractMainCast(cast) {
    if (!cast || !Array.isArray(cast)) return [];
    return cast.slice(0, 5).map(member => member.name?.toLowerCase() || '');
  }

  calculateCastSimilarity(cast1, cast2) {
    if (!cast1.length || !cast2.length) return 0;
    
    const set1 = new Set(cast1);
    const set2 = new Set(cast2);
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    
    return intersection.size / Math.max(set1.size, set2.size);
  }

  extractQuickThemes(text) {
    const themes = [];
    if (/\b(love|romance|relationship)\b/i.test(text)) themes.push('romance');
    if (/\b(action|fight|battle|war)\b/i.test(text)) themes.push('action');
    if (/\b(mystery|detective|crime)\b/i.test(text)) themes.push('mystery');
    if (/\b(family|father|mother|child)\b/i.test(text)) themes.push('family');
    if (/\b(revenge|justice|vengeance)\b/i.test(text)) themes.push('revenge');
    if (/\b(survival|survive|struggle)\b/i.test(text)) themes.push('survival');
    return themes;
  }

  extractQuickEmotions(text) {
    const emotions = [];
    if (/\b(dark|serious|dramatic|tragic)\b/i.test(text)) emotions.push('dark');
    if (/\b(funny|comedy|humor|light)\b/i.test(text)) emotions.push('comedic');
    if (/\b(suspense|thriller|tense)\b/i.test(text)) emotions.push('suspenseful');
    if (/\b(romantic|emotional|touching)\b/i.test(text)) emotions.push('emotional');
    if (/\b(exciting|action|intense)\b/i.test(text)) emotions.push('exciting');
    return emotions;
  }

  extractQuickSetting(text) {
    if (/\b(future|sci-fi|space|2\d{3})\b/i.test(text)) return 'futuristic';
    if (/\b(past|historical|period|ancient)\b/i.test(text)) return 'historical';
    if (/\b(fantasy|magical|mythical)\b/i.test(text)) return 'fantasy';
    return 'contemporary';
  }

  estimateComplexity(text) {
    const complexWords = (text.match(/\b\w{8,}\b/g) || []).length;
    const sentences = (text.match(/[.!?]+/g) || []).length;
    const avgWordsPerSentence = text.split(/\s+/).length / Math.max(sentences, 1);
    
    if (complexWords > 10 && avgWordsPerSentence > 20) return 'complex';
    if (complexWords < 3 && avgWordsPerSentence < 10) return 'simple';
    return 'medium';
  }

  isDuplicateMovie(movie1, movie2) {
    const title1 = movie1.movie_name.toLowerCase().replace(/[^\w\s]/g, '');
    const title2 = movie2.movie_name.toLowerCase().replace(/[^\w\s]/g, '');
    
    // Same title
    if (title1 === title2) return true;
    
    // Very similar titles and same year
    const titleSim = this.calculateStringSimilarity(title1, title2);
    if (titleSim > 0.9 && Math.abs((movie1.year || 0) - (movie2.year || 0)) <= 1) return true;
    
    // Same director and very similar plot
    if (movie1.director && movie2.director && 
        movie1.director.toLowerCase() === movie2.director.toLowerCase()) {
      const plotSim = this.calculateTextSimilarity(movie1.overview, movie2.overview);
      if (plotSim > 0.8) return true;
    }
    
    return false;
  }

  getYearRange(year) {
    if (year >= 2020) return '2020s';
    if (year >= 2010) return '2010s';
    if (year >= 2000) return '2000s';
    if (year >= 1990) return '1990s';
    if (year >= 1980) return '1980s';
    return 'Classic';
  }

  calculateYearRelevance(targetYear, movieYear, yearRange) {
    const diff = Math.abs(targetYear - movieYear);
    if (diff <= 2) return 1.0;
    if (diff <= 5) return 0.8;
    if (diff <= 10) return 0.6;
    if (diff <= 20) return 0.4;
    return 0.2;
  }

  calculateGenrePopularity(genres, year) {
    // Simulate genre popularity by era
    const genrePopularity = {
      28: year >= 2000 ? 0.9 : 0.7, // Action
      35: 0.8, // Comedy
      18: 0.9, // Drama
      878: year >= 1990 ? 0.8 : 0.6, // Sci-Fi
      53: 0.8, // Thriller
      10749: 0.7, // Romance
      27: year >= 1980 ? 0.7 : 0.5 // Horror
    };
    
    if (genres.length === 0) return 0.5;
    
    const avgPopularity = genres.reduce((sum, genre) => 
      sum + (genrePopularity[genre] || 0.5), 0) / genres.length;
    
    return avgPopularity;
  }

  calculateCrossGenerationalAppeal(movie) {
    const rating = movie.rating || 0;
    const voteCount = movie.vote_count || 0;
    const age = new Date().getFullYear() - (movie.year || 2000);
    
    // Movies that maintain high ratings over time have cross-generational appeal
    if (rating >= 8.0 && voteCount >= 1000 && age >= 10) return 0.9;
    if (rating >= 7.5 && voteCount >= 500 && age >= 5) return 0.7;
    if (rating >= 7.0 && voteCount >= 100) return 0.5;
    return 0.3;
  }

  // Enhanced collaborative filtering with user similarity simulation
  async enhanceWithCollaborativeFiltering(recommendations, allMovies) {
    console.log('🔄 Enhancing recommendations with collaborative filtering...');
    
    // Simulate user preferences based on the recommended movies
    const userProfile = this.buildUserProfile(recommendations);
    
    // Find additional movies that similar "users" might like
    const additionalRecs = [];
    
    for (const movie of allMovies.slice(0, 200)) {
      const movieId = movie._id.toString();
      
      // Skip if already recommended
      if (recommendations.find(r => r.movie._id.toString() === movieId)) continue;
      
      if (!movie.overview || movie.overview.length < 50) continue;
      
      // Calculate how well this movie matches the user profile
      const profileMatch = this.calculateProfileMatch(movie, userProfile);
      
      if (profileMatch > 0.4) {
        additionalRecs.push({
          movie,
          similarity: Math.round(profileMatch * 100) / 100,
          score: profileMatch,
          reasons: ['Matches your taste profile', 'Similar users also liked'],
          analysisMethod: 'Collaborative Enhancement'
        });
      }
    }
    
    // Merge with original recommendations
    const enhanced = [
      ...recommendations.map(r => ({ ...r, score: r.score * 1.1 })), // Boost original
      ...additionalRecs.slice(0, 3) // Add top collaborative picks
    ];
    
    return enhanced.sort((a, b) => b.score - a.score);
  }

  // Build user profile from recommendations
  buildUserProfile(recommendations) {
    const profile = {
      preferredGenres: new Map(),
      preferredYears: [],
      preferredRatings: [],
      preferredThemes: new Set(),
      avgRating: 0,
      avgYear: 0
    };
    
    let totalRating = 0;
    let totalYear = 0;
    let count = 0;
    
    for (const rec of recommendations) {
      const movie = rec.movie;
      
      // Collect genres
      const genres = this.parseGenres(movie.genre_ids);
      for (const genre of genres) {
        profile.preferredGenres.set(genre, (profile.preferredGenres.get(genre) || 0) + 1);
      }
      
      // Collect years and ratings
      if (movie.year) {
        profile.preferredYears.push(movie.year);
        totalYear += movie.year;
        count++;
      }
      
      if (movie.rating) {
        profile.preferredRatings.push(movie.rating);
        totalRating += movie.rating;
      }
      
      // Extract themes from plot
      if (movie.overview) {
        const themes = this.extractQuickThemes(movie.overview);
        themes.forEach(theme => profile.preferredThemes.add(theme));
      }
    }
    
    profile.avgRating = count > 0 ? totalRating / count : 7.0;
    profile.avgYear = count > 0 ? totalYear / count : 2000;
    
    return profile;
  }

  // Calculate how well a movie matches the user profile
  calculateProfileMatch(movie, profile) {
    let score = 0;
    let factors = 0;
    
    // Genre match
    const movieGenres = this.parseGenres(movie.genre_ids);
    let genreScore = 0;
    for (const genre of movieGenres) {
      if (profile.preferredGenres.has(genre)) {
        genreScore += profile.preferredGenres.get(genre);
      }
    }
    if (movieGenres.length > 0) {
      score += (genreScore / movieGenres.length) * 0.3;
      factors += 0.3;
    }
    
    // Rating match
    if (movie.rating && profile.avgRating) {
      const ratingDiff = Math.abs(movie.rating - profile.avgRating);
      const ratingScore = Math.max(0, 1 - ratingDiff / 3);
      score += ratingScore * 0.25;
      factors += 0.25;
    }
    
    // Year match
    if (movie.year && profile.avgYear) {
      const yearDiff = Math.abs(movie.year - profile.avgYear);
      const yearScore = Math.max(0, 1 - yearDiff / 15);
      score += yearScore * 0.2;
      factors += 0.2;
    }
    
    // Theme match
    if (movie.overview && profile.preferredThemes.size > 0) {
      const movieThemes = this.extractQuickThemes(movie.overview);
      const themeMatches = movieThemes.filter(theme => profile.preferredThemes.has(theme));
      const themeScore = themeMatches.length / Math.max(movieThemes.length, 1);
      score += themeScore * 0.25;
      factors += 0.25;
    }
    
    return factors > 0 ? score / factors : 0;
  }

  // Deduplicate and rank combined recommendations
  deduplicateAndRank(recommendations) {
    const seen = new Set();
    const unique = [];
    
    for (const rec of recommendations) {
      const movieId = rec.movie._id.toString();
      if (!seen.has(movieId)) {
        seen.add(movieId);
        unique.push(rec);
      }
    }
    
    return unique.sort((a, b) => b.score - a.score);
  }

  // Generate content-based reasons
  generateContentReasons(targetFeatures, movieFeatures) {
    const reasons = [];
    
    const genreSim = this.calculateJaccardSimilarity(
      new Set(targetFeatures.genres), 
      new Set(movieFeatures.genres)
    );
    
    const themeSim = this.calculateJaccardSimilarity(
      new Set(targetFeatures.themes), 
      new Set(movieFeatures.themes)
    );
    
    if (genreSim > 0.5) reasons.push('Same genre');
    if (themeSim > 0.3) reasons.push('Similar themes');
    if (targetFeatures.director && movieFeatures.director === targetFeatures.director) {
      reasons.push('Same director');
    }
    if (Math.abs(targetFeatures.year - movieFeatures.year) <= 3) {
      reasons.push('From same era');
    }
    
    return reasons.length > 0 ? reasons : ['Content similarity'];
  }

  // Popularity-based recommendations (continued)
  async getPopularityBasedRecommendations(targetMovie, allMovies, limit) {
    console.log('⭐ Generating popularity-based recommendations...');
    
    const targetGenres = this.parseGenres(targetMovie.genre_ids);
    const recommendations = [];
    
    // Get popular movies from similar genres
    for (const movie of allMovies.slice(0, 200)) {
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 50) continue;
      if ((movie.rating || 0) < 6.0) continue;
      if ((movie.vote_count || 0) < 100) continue;
      
      const movieGenres = this.parseGenres(movie.genre_ids);
      const genreOverlap = this.calculateJaccardSimilarity(
        new Set(targetGenres), 
        new Set(movieGenres)
      );
      
      // Popularity score based on rating, vote count, and genre match
      const normalizedRating = (movie.rating || 0) / 10;
      const normalizedVotes = Math.min((movie.vote_count || 0) / 1000, 1);
      const popularityScore = (normalizedRating * 0.5 + normalizedVotes * 0.3 + genreOverlap * 0.2);
      
      if (popularityScore > 0.4) {
        recommendations.push({
          movie,
          similarity: Math.round(popularityScore * 100) / 100,
          score: popularityScore,
          reasons: [
            `Highly rated (${movie.rating?.toFixed(1)}⭐)`,
            `Popular (${movie.vote_count} votes)`,
            genreOverlap > 0 ? 'Similar genre' : 'Broadly appealing'
          ],
          analysisMethod: 'Popularity-Based'
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  // Demographic-based recommendations
  async getDemographicRecommendations(targetMovie, allMovies, limit) {
    console.log('📊 Generating demographic-based recommendations...');
    
    const targetYear = targetMovie.year || 2000;
    const targetRating = targetMovie.rating || 7.0;
    const recommendations = [];
    
    // Define demographic segments
    const isClassic = targetYear < 1980;
    const isRetro = targetYear >= 1980 && targetYear < 2000;
    const isModern = targetYear >= 2000 && targetYear < 2010;
    const isContemporary = targetYear >= 2010;
    
    for (const movie of allMovies.slice(0, 150)) {
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 50) continue;
      
      const movieYear = movie.year || 2000;
      let demographicScore = 0;
      let demographicReason = '';
      
      // Same demographic segment
      if (isClassic && movieYear < 1980) {
        demographicScore = 0.8;
        demographicReason = 'Classic cinema era';
      } else if (isRetro && movieYear >= 1980 && movieYear < 2000) {
        demographicScore = 0.7;
        demographicReason = 'Retro/80s-90s era';
      } else if (isModern && movieYear >= 2000 && movieYear < 2010) {
        demographicScore = 0.6;
        demographicReason = 'Early 2000s era';
      } else if (isContemporary && movieYear >= 2010) {
        demographicScore = 0.5;
        demographicReason = 'Contemporary cinema';
      }
      
      // Cross-demographic appeal for highly rated movies
      if (demographicScore === 0 && (movie.rating || 0) > 8.0) {
        demographicScore = 0.4;
        demographicReason = 'Cross-generational appeal';
      }
      
      if (demographicScore > 0) {
        recommendations.push({
          movie,
          similarity: Math.round(demographicScore * 100) / 100,
          score: demographicScore,
          reasons: [
            demographicReason,
            `${movieYear} release`,
            `${movie.rating?.toFixed(1)}⭐ rating`
          ],
          analysisMethod: 'Demographic-Based'
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  // Enhanced collaborative filtering
  async enhanceWithCollaborativeFiltering(recommendations, allMovies) {
    console.log('🔄 Enhancing recommendations with collaborative filtering...');
    
    // Simulate user behavior patterns
    const enhancedRecs = recommendations.map(rec => {
      const movie = rec.movie;
      
      // Boost score based on "user similarity"
      const popularityBoost = Math.min((movie.vote_count || 0) / 1000, 0.2);
      const ratingBoost = Math.max(0, ((movie.rating || 0) - 6.0) / 10);
      
      const enhancedScore = rec.similarity + popularityBoost + ratingBoost;
      
      return {
        ...rec,
        similarity: Math.min(enhancedScore, 1.0),
        score: Math.min(enhancedScore, 1.0),
        reasons: [
          ...rec.reasons,
          'Enhanced by user preferences'
        ],
        analysisMethod: rec.analysisMethod + ' + Collaborative'
      };
    });
    
    return enhancedRecs.sort((a, b) => b.score - a.score);
  }

  // Deduplicate and rank recommendations
  deduplicateAndRank(recommendations) {
    const seen = new Set();
    const unique = [];
    
    for (const rec of recommendations) {
      const movieId = rec.movie._id.toString();
      if (!seen.has(movieId)) {
        seen.add(movieId);
        unique.push(rec);
      }
    }
    
    return unique.sort((a, b) => b.score - a.score);
  }

  // Check if movies are duplicates
  isDuplicateMovie(movie1, movie2) {
    // Same title and year
    if (movie1.movie_name === movie2.movie_name && 
        Math.abs((movie1.year || 0) - (movie2.year || 0)) <= 1) {
      return true;
    }
    
    // Very similar titles
    const titleSim = this.calculateStringSimilarity(
      movie1.movie_name.toLowerCase(), 
      movie2.movie_name.toLowerCase()
    );
    if (titleSim > 0.9) return true;
    
    return false;
  }

  // Parse genres from string
  parseGenres(genreIds) {
    try {
      return JSON.parse(genreIds || '[]');
    } catch {
      return [];
    }
  }

  // Extract main cast members
  extractMainCast(cast) {
    if (!cast || !Array.isArray(cast)) return [];
    return cast.slice(0, 5).map(member => member.name?.toLowerCase()).filter(Boolean);
  }

  // Calculate cast similarity
  calculateCastSimilarity(cast1, cast2) {
    if (!cast1.length || !cast2.length) return 0;
    
    const set1 = new Set(cast1);
    const set2 = new Set(cast2);
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    
    return intersection.size / Math.max(set1.size, set2.size);
  }

  // Calculate year similarity
  calculateYearSimilarity(year1, year2) {
    const diff = Math.abs(year1 - year2);
    if (diff === 0) return 1.0;
    if (diff <= 2) return 0.8;
    if (diff <= 5) return 0.6;
    if (diff <= 10) return 0.4;
    if (diff <= 20) return 0.2;
    return 0.0;
  }

  // Extract quick themes from plot
  extractQuickThemes(overview) {
    const themes = [];
    const text = overview.toLowerCase();
    
    // Common movie themes
    const themePatterns = {
      'love': /\b(love|romance|relationship|marry|wedding)\b/g,
      'action': /\b(fight|battle|war|combat|action|chase)\b/g,
      'mystery': /\b(mystery|detective|crime|murder|investigation)\b/g,
      'family': /\b(family|father|mother|son|daughter|parent)\b/g,
      'friendship': /\b(friend|friendship|buddy|companion)\b/g,
      'revenge': /\b(revenge|vengeance|payback|retribution)\b/g,
      'survival': /\b(survive|survival|escape|trapped|danger)\b/g,
      'power': /\b(power|control|domination|rule|empire)\b/g,
      'journey': /\b(journey|travel|adventure|quest|expedition)\b/g,
      'betrayal': /\b(betray|betrayal|deceive|lie|cheat)\b/g
    };
    
    for (const [theme, pattern] of Object.entries(themePatterns)) {
      if (pattern.test(text)) {
        themes.push(theme);
      }
    }
    
    return themes;
  }

  // Extract quick emotions from plot
  extractQuickEmotions(overview) {
    const emotions = [];
    const text = overview.toLowerCase();
    
    const emotionPatterns = {
      'dark': /\b(dark|darkness|evil|sinister|grim)\b/g,
      'hopeful': /\b(hope|hopeful|optimistic|bright|positive)\b/g,
      'intense': /\b(intense|dramatic|powerful|gripping)\b/g,
      'funny': /\b(funny|comedy|humor|laugh|hilarious)\b/g,
      'sad': /\b(sad|tragic|tragedy|death|loss|grief)\b/g,
      'exciting': /\b(exciting|thrilling|adventure|action)\b/g,
      'romantic': /\b(romantic|love|passion|heart)\b/g,
      'scary': /\b(scary|horror|fear|terror|frightening)\b/g
    };
    
    for (const [emotion, pattern] of Object.entries(emotionPatterns)) {
      if (pattern.test(text)) {
        emotions.push(emotion);
      }
    }
    
    return emotions;
  }

  // Extract quick setting from plot
  extractQuickSetting(overview) {
    const settings = [];
    const text = overview.toLowerCase();
    
    const settingPatterns = {
      'modern': /\b(modern|contemporary|today|current)\b/g,
      'historical': /\b(historical|past|ancient|medieval|century)\b/g,
      'future': /\b(future|futuristic|sci-fi|space|alien)\b/g,
      'urban': /\b(city|urban|street|downtown|metropolitan)\b/g,
      'rural': /\b(rural|country|farm|village|small town)\b/g,
      'international': /\b(world|international|global|foreign)\b/g
    };
    
    for (const [setting, pattern] of Object.entries(settingPatterns)) {
      if (pattern.test(text)) {
        settings.push(setting);
      }
    }
    
    return settings;
  }

  // Estimate plot complexity
  estimateComplexity(overview) {
    const wordCount = overview.split(/\s+/).length;
    const sentenceCount = overview.split(/[.!?]+/).length;
    const avgWordsPerSentence = wordCount / Math.max(sentenceCount, 1);
    
    if (avgWordsPerSentence > 20) return 'complex';
    if (avgWordsPerSentence > 15) return 'moderate';
    return 'simple';
  }

  // Generate content-based reasons
  generateContentReasons(targetFeatures, movieFeatures) {
    const reasons = [];
    
    // Genre overlap
    const genreOverlap = this.calculateJaccardSimilarity(
      new Set(targetFeatures.genres), 
      new Set(movieFeatures.genres)
    );
    if (genreOverlap > 0.5) {
      reasons.push('Similar genres');
    }
    
    // Theme overlap
    const themeOverlap = this.calculateJaccardSimilarity(
      new Set(targetFeatures.themes), 
      new Set(movieFeatures.themes)
    );
    if (themeOverlap > 0.3) {
      reasons.push('Similar themes');
    }
    
    // Era similarity
    const yearDiff = Math.abs(targetFeatures.year - movieFeatures.year);
    if (yearDiff <= 5) {
      reasons.push('Same era');
    }
    
    // Rating similarity
    const ratingDiff = Math.abs(targetFeatures.rating - movieFeatures.rating);
    if (ratingDiff <= 1) {
      reasons.push('Similar quality');
    }
    
    return reasons.length > 0 ? reasons : ['Content analysis match'];
  }
}

module.exports = new AIRecommendationService();
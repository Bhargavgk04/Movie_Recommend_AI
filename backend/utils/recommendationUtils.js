// Utility functions for AI recommendations and filtering

/**
 * Apply customization filters to movie dataset
 */
function applyCustomizationFilters(movies, customization) {
  let filteredMovies = [...movies];
  const { mood, era, contentRating, popularity, language, region, specialPreferences } = customization;
  
  console.log(`Starting with ${filteredMovies.length} movies`);

  // Era/Time Period Filter
  if (era) {
    const yearRanges = {
      'classic': [1930, 1979],
      'golden': [1980, 1999],
      'modern': [2000, 2009],
      'contemporary': [2010, 2019],
      'recent': [2020, 2030]
    };
    
    if (yearRanges[era]) {
      const [startYear, endYear] = yearRanges[era];
      filteredMovies = filteredMovies.filter(movie => {
        const movieYear = parseInt(movie.year) || 0;
        return movieYear >= startYear && movieYear <= endYear;
      });
      console.log(`After era filter (${era}): ${filteredMovies.length} movies`);
    }
  }

  // Content Rating Filter - Enhanced with more rating systems
  if (contentRating) {
    const ratingGroups = {
      'family': ['G', 'PG', 'U', 'UA', 'Approved', 'Passed'],
      'teen': ['PG-13', 'U/A', '12', '12A', 'M'],
      'mature': ['R', 'A', '15', '16', '18', 'MA-15+'],
      'adult': ['NC-17', 'X', 'XXX', 'Unrated']
    };
    
    if (ratingGroups[contentRating]) {
      const allowedRatings = ratingGroups[contentRating];
      filteredMovies = filteredMovies.filter(movie => {
        const movieRating = movie.rating || movie.mpaa_rating || '';
        return allowedRatings.some(rating => 
          movieRating.toLowerCase().includes(rating.toLowerCase())
        );
      });
      console.log(`After content rating filter (${contentRating}): ${filteredMovies.length} movies`);
    }
  }

  // Language Filter - Enhanced with more language codes
  if (language && language !== 'other') {
    const languageCodes = {
      'english': 'en',
      'spanish': 'es',
      'french': 'fr',
      'german': 'de',
      'italian': 'it',
      'japanese': 'ja',
      'korean': 'ko',
      'chinese': 'zh',
      'hindi': 'hi',
      'arabic': 'ar',
      'russian': 'ru',
      'portuguese': 'pt',
      'dutch': 'nl',
      'swedish': 'sv',
      'norwegian': 'no',
      'danish': 'da'
    };
    
    const targetLanguage = languageCodes[language];
    if (targetLanguage) {
      filteredMovies = filteredMovies.filter(movie => 
        movie.original_language === targetLanguage
      );
      console.log(`After language filter (${language} -> ${targetLanguage}): ${filteredMovies.length} movies`);
    }
  }

  // Region Filter - Enhanced with comprehensive region mapping
  if (region) {
    const regionToLanguages = {
      'north_america': ['en'],
      'europe': ['en', 'fr', 'de', 'it', 'es', 'nl', 'sv', 'no', 'da', 'fi', 'pt'],
      'asia': ['ja', 'ko', 'zh', 'hi', 'th', 'id', 'vi', 'ms', 'tl'],
      'latin_america': ['es', 'pt'],
      'middle_east': ['ar', 'fa', 'tr', 'he'],
      'africa': ['ar', 'fr', 'en', 'sw', 'am'],
      'oceania': ['en'],
      'uk': ['en'],
      'france': ['fr'],
      'germany': ['de'],
      'italy': ['it'],
      'spain': ['es'],
      'japan': ['ja'],
      'south_korea': ['ko'],
      'china': ['zh', 'cn'],
      'india': ['hi', 'te', 'ta', 'bn', 'ml', 'kn', 'gu', 'pa', 'or', 'as'],
      'bollywood': ['hi'],
      'nordic': ['sv', 'no', 'da', 'fi', 'is'],
      'eastern_europe': ['ru', 'pl', 'cs', 'hu', 'uk', 'ro', 'bg', 'sk', 'hr', 'sl', 'et', 'lv', 'lt']
    };
    
    const targetLanguages = regionToLanguages[region];
    if (targetLanguages) {
      filteredMovies = filteredMovies.filter(movie => 
        targetLanguages.includes(movie.original_language)
      );
      console.log(`After region filter (${region} -> languages: ${targetLanguages.join(', ')}): ${filteredMovies.length} movies`);
    }
  }

  // Popularity Filter - Enhanced with better thresholds
  if (popularity && filteredMovies.length > 0) {
    const popularityValues = filteredMovies.map(m => parseFloat(m.popularity) || 0).filter(p => p > 0);
    const ratingValues = filteredMovies.map(m => parseFloat(m.vote_average || m.rating) || 0).filter(r => r > 0);
    
    if (popularityValues.length > 0) {
      const avgPopularity = popularityValues.reduce((a, b) => a + b, 0) / popularityValues.length;
      const avgRating = ratingValues.length > 0 ? ratingValues.reduce((a, b) => a + b, 0) / ratingValues.length : 6.0;
      const sortedPopularity = [...popularityValues].sort((a, b) => b - a);
      
      switch (popularity) {
        case 'mainstream':
          const mainStreamThreshold = Math.max(avgPopularity * 1.2, sortedPopularity[Math.floor(sortedPopularity.length * 0.3)] || 50);
          filteredMovies = filteredMovies.filter(movie => 
            (parseFloat(movie.popularity) || 0) >= mainStreamThreshold
          );
          break;
          
        case 'hidden':
          const hiddenThreshold = Math.min(avgPopularity * 0.6, sortedPopularity[Math.floor(sortedPopularity.length * 0.8)] || 20);
          filteredMovies = filteredMovies.filter(movie => {
            const moviePopularity = parseFloat(movie.popularity) || 0;
            const movieRating = parseFloat(movie.vote_average || movie.rating) || 0;
            return moviePopularity <= hiddenThreshold && movieRating >= Math.max(6.5, avgRating * 0.9);
          });
          break;
          
        case 'critically_acclaimed':
          filteredMovies = filteredMovies.filter(movie => {
            const movieRating = parseFloat(movie.vote_average || movie.rating) || 0;
            return movieRating >= Math.max(7.5, avgRating * 1.1);
          });
          break;
          
        case 'cult_classics':
          filteredMovies = filteredMovies.filter(movie => {
            const movieRating = parseFloat(movie.vote_average || movie.rating) || 0;
            const moviePopularity = parseFloat(movie.popularity) || 0;
            return movieRating >= Math.max(7.0, avgRating) && 
                   moviePopularity < avgPopularity && 
                   moviePopularity > 5; // Not completely unknown
          });
          break;
      }
      console.log(`After popularity filter (${popularity}): ${filteredMovies.length} movies`);
    }
  }

  // Mood Filter - Enhanced with better keyword matching
  if (mood) {
    const moodKeywords = {
      'uplifting': ['comedy', 'family', 'animation', 'music', 'musical', 'happy', 'joy', 'fun', 'feel-good', 'heartwarming', 'inspiring', 'uplifting'],
      'intense': ['thriller', 'action', 'crime', 'war', 'intense', 'suspense', 'fight', 'battle', 'violence', 'adrenaline', 'edge'],
      'thoughtful': ['drama', 'documentary', 'biography', 'history', 'deep', 'thought', 'philosophical', 'meaningful', 'profound', 'contemplative'],
      'light': ['comedy', 'romance', 'family', 'animation', 'light', 'fun', 'romantic', 'cheerful', 'playful', 'amusing'],
      'dark': ['horror', 'thriller', 'crime', 'mystery', 'dark', 'murder', 'death', 'psychological', 'disturbing', 'sinister'],
      'romantic': ['romance', 'love', 'romantic', 'wedding', 'relationship', 'passion', 'intimate', 'affection'],
      'adventurous': ['adventure', 'action', 'fantasy', 'science fiction', 'quest', 'journey', 'exploration', 'epic', 'heroic']
    };
    
    const keywords = moodKeywords[mood];
    if (keywords) {
      filteredMovies = filteredMovies.filter(movie => {
        const searchText = [
          movie.title || movie.movie_name || '',
          movie.original_title || '',
          movie.overview || '',
          (movie.genres || []).join(' ')
        ].join(' ').toLowerCase();
        
        return keywords.some(keyword => searchText.includes(keyword));
      });
      console.log(`After mood filter (${mood}): ${filteredMovies.length} movies`);
    }
  }

  // Special Preferences (keyword search) - Enhanced
  if (specialPreferences) {
    const keywords = specialPreferences.toLowerCase().split(/[,;]/).map(k => k.trim()).filter(k => k);
    
    if (keywords.length > 0) {
      filteredMovies = filteredMovies.filter(movie => {
        const searchText = [
          movie.title || movie.movie_name || '',
          movie.original_title || '',
          movie.overview || '',
          (movie.genres || []).join(' '),
          (movie.keywords || []).join(' ')
        ].join(' ').toLowerCase();
        
        // Match any keyword (OR logic) or all keywords if using "+" separator
        if (specialPreferences.includes('+')) {
          const andKeywords = specialPreferences.toLowerCase().split('+').map(k => k.trim()).filter(k => k);
          return andKeywords.every(keyword => searchText.includes(keyword));
        } else {
          return keywords.some(keyword => searchText.includes(keyword));
        }
      });
      console.log(`After special preferences filter (${keywords.join(', ')}): ${filteredMovies.length} movies`);
    }
  }

  // If no movies remain after filtering, gradually relax constraints
  if (filteredMovies.length === 0) {
    console.log('No movies found with current filters, applying relaxed filtering...');
    
    // Start over with relaxed constraints
    filteredMovies = [...movies];
    
    // Apply only the most important filters in order of priority
    const filterPriority = [
      { key: 'language', filter: language },
      { key: 'region', filter: region },
      { key: 'era', filter: era },
      { key: 'contentRating', filter: contentRating },
      { key: 'mood', filter: mood }
    ];
    
    for (const { key, filter } of filterPriority) {
      if (!filter) continue;
      
      const beforeCount = filteredMovies.length;
      
      // Apply individual filter
      if (key === 'language' && filter !== 'other') {
        const languageCodes = {
          'english': 'en', 'spanish': 'es', 'french': 'fr', 'german': 'de',
          'italian': 'it', 'japanese': 'ja', 'korean': 'ko', 'chinese': 'zh',
          'hindi': 'hi', 'arabic': 'ar', 'russian': 'ru', 'portuguese': 'pt',
          'dutch': 'nl', 'swedish': 'sv', 'norwegian': 'no', 'danish': 'da'
        };
        const targetLanguage = languageCodes[filter];
        if (targetLanguage) {
          const languageFiltered = filteredMovies.filter(movie => 
            movie.original_language === targetLanguage
          );
          if (languageFiltered.length > 0) {
            filteredMovies = languageFiltered;
          }
        }
      } else if (key === 'region') {
        const regionToLanguages = {
          'india': ['hi', 'te', 'ta', 'bn'], 'bollywood': ['hi'], 
          'north_america': ['en'], 'japan': ['ja'], 'south_korea': ['ko'], 
          'china': ['zh'], 'france': ['fr'], 'germany': ['de'], 'spain': ['es']
        };
        const targetLanguages = regionToLanguages[filter];
        if (targetLanguages) {
          const regionFiltered = filteredMovies.filter(movie => 
            targetLanguages.includes(movie.original_language)
          );
          if (regionFiltered.length > 0) {
            filteredMovies = regionFiltered;
          }
        }
      }
      
      // If this filter reduced results to zero, skip it
      if (filteredMovies.length === 0) {
        filteredMovies = movies.slice(); // Reset to all movies
        continue;
      }
      
      console.log(`Relaxed ${key} filter: ${beforeCount} -> ${filteredMovies.length} movies`);
      
      // If we have enough movies, stop applying more filters
      if (filteredMovies.length >= 20) break;
    }
    
    console.log(`After relaxed filtering: ${filteredMovies.length} movies`);
  }

  return filteredMovies;
}

/**
 * Calculate similarity between two movie overviews
 */
function calculateSimilarity(overview1, overview2) {
  if (!overview1 || !overview2) return 0.3;
  
  // Simple word-based similarity (you can implement more sophisticated NLP here)
  const words1 = overview1.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  const words2 = overview2.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  
  if (words1.length === 0 || words2.length === 0) return 0.3;
  
  const commonWords = words1.filter(word => words2.includes(word));
  const similarity = commonWords.length / Math.max(words1.length, words2.length);
  
  // Add some randomness and ensure minimum similarity
  return Math.min(0.95, Math.max(0.3, similarity + Math.random() * 0.2));
}

/**
 * Generate reasons why a movie was recommended
 */
function generateRecommendationReasons(movie, targetOverview) {
  const reasons = [];
  
  // Genre-based reasons
  if (movie.genres && movie.genres.length > 0) {
    reasons.push(`Similar genres: ${movie.genres.slice(0, 2).join(', ')}`);
  }
  
  // Rating-based reasons
  if (movie.vote_average && movie.vote_average >= 7.0) {
    if (movie.vote_average >= 8.0) {
      reasons.push('Highly acclaimed by critics and audiences');
    } else {
      reasons.push('Well-rated by audiences');
    }
  }
  
  // Language/Region reasons
  if (movie.original_language === 'hi') {
    reasons.push('Bollywood/Hindi cinema');
  } else if (movie.original_language === 'ja') {
    reasons.push('Japanese cinema');
  } else if (movie.original_language === 'ko') {
    reasons.push('Korean cinema');
  }
  
  // Recency reasons
  const currentYear = new Date().getFullYear();
  if (movie.year && currentYear - movie.year <= 3) {
    reasons.push('Recent release');
  } else if (movie.year && movie.year >= 2000 && movie.year <= 2010) {
    reasons.push('Classic from the 2000s');
  }
  
  // Popularity reasons
  if (movie.popularity && movie.popularity > 70) {
    reasons.push('Popular choice');
  }
  
  // Return top 3 reasons
  return reasons.slice(0, 3);
}

module.exports = {
  applyCustomizationFilters,
  calculateSimilarity,
  generateRecommendationReasons
};
const QuotaManager = require('./quotaManager');
const { 
  calculateAlgorithmicPlotSimilarity, 
  generateAlgorithmicReasons,
  enhanceMovieWithAlgorithmicAnalysis 
} = require('./fallbackRecommendation');

// Quota Manager (retained for caching and common tracking)
const quotaManager = new QuotaManager();

/**
 * Apply customization filters to TMDB movie dataset
 */
function applyCustomizationFilters(movies, customization) {
  console.log(`🔍 Starting filter with ${movies.length} movies`);
  
  if (!movies || movies.length === 0) {
    console.log('⚠️ No movies to filter');
    return [];
  }
  
  let filteredMovies = [...movies];
  const { mood, era, contentRating, popularity, language, region, specialPreferences, talent, remakeStrategy } = customization;
  
  // Region Filter
  if (region) {
    const regionToLanguages = {
      'india': ['hi', 'te', 'ta', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr'],
      'bollywood': ['hi'],
      'south_korea': ['ko'],
      'japan': ['ja'],
      'china': ['zh', 'cn'],
      'france': ['fr'],
      'germany': ['de'],
      'italy': ['it'],
      'spain': ['es']
    };
    
    const targetLanguages = regionToLanguages[region];
    if (targetLanguages) {
      filteredMovies = filteredMovies.filter(movie => 
        targetLanguages.includes(movie.original_language)
      );
      console.log(`After region filter (${region}): ${filteredMovies.length} movies`);
    }
  }

  // Language Filter
  if (language && language !== 'other') {
    const languageCodes = {
      'english': 'en', 'spanish': 'es', 'french': 'fr', 'german': 'de',
      'italian': 'it', 'japanese': 'ja', 'korean': 'ko', 'chinese': 'zh',
      'hindi': 'hi', 'arabic': 'ar', 'russian': 'ru', 'portuguese': 'pt'
    };
    
    const targetLanguage = languageCodes[language];
    if (targetLanguage) {
      filteredMovies = filteredMovies.filter(movie => 
        movie.original_language === targetLanguage
      );
      console.log(`After language filter (${language}): ${filteredMovies.length} movies`);
    }
  }

  // Era Filter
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
        const movieYear = parseInt(movie.year) || parseInt(movie.release_date?.split('-')[0]) || 0;
        return movieYear >= startYear && movieYear <= endYear;
      });
      console.log(`After era filter (${era}): ${filteredMovies.length} movies`);
    }
  }

  // Mood Filter (using genres)
  if (mood) {
    const moodGenres = {
      'uplifting': ['Comedy', 'Family', 'Animation', 'Music', 'Romance'],
      'intense': ['Thriller', 'Action', 'Crime', 'War', 'Horror'],
      'thoughtful': ['Drama', 'Documentary', 'History', 'Biography'],
      'light': ['Comedy', 'Romance', 'Family', 'Animation'],
      'dark': ['Horror', 'Thriller', 'Crime', 'Mystery'],
      'romantic': ['Romance', 'Drama'],
      'adventurous': ['Adventure', 'Action', 'Fantasy', 'Science Fiction']
    };
    
    const targetGenres = moodGenres[mood];
    if (targetGenres) {
      filteredMovies = filteredMovies.filter(movie => {
        const movieGenres = movie.genres || [];
        return movieGenres.some(genre => 
          targetGenres.some(targetGenre => 
            genre.toLowerCase().includes(targetGenre.toLowerCase()) ||
            targetGenre.toLowerCase().includes(genre.toLowerCase())
          )
        );
      });
      console.log(`After mood filter (${mood}): ${filteredMovies.length} movies`);
    }
  }

  // Popularity Filter
  if (popularity) {
    switch (popularity) {
      case 'mainstream':
        filteredMovies = filteredMovies.filter(movie => 
          (movie.popularity || 0) > 50 && (movie.vote_count || 0) > 1000
        );
        break;
      case 'hidden':
        filteredMovies = filteredMovies.filter(movie => 
          (movie.popularity || 0) < 30 && (movie.vote_average || 0) > 7.0
        );
        break;
      case 'critically_acclaimed':
        filteredMovies = filteredMovies.filter(movie => 
          (movie.vote_average || 0) > 8.0 && (movie.vote_count || 0) > 500
        );
        break;
      case 'cult_classics':
        filteredMovies = filteredMovies.filter(movie => 
          (movie.vote_average || 0) > 7.5 && 
          (movie.popularity || 0) < 50 && 
          (movie.vote_count || 0) > 100
        );
        break;
    }
    console.log(`After popularity filter (${popularity}): ${filteredMovies.length} movies`);
  }

  // Remake Filter
  if (remakeStrategy === 'no_remakes') {
    filteredMovies = filteredMovies.filter(movie => !movie.is_remake);
    console.log(`After no_remakes filter: ${filteredMovies.length} movies`);
  }

  console.log(`✅ Filtering complete: ${filteredMovies.length} movies`);
  return filteredMovies;
}

async function calculatePlotSimilarityWithAI(targetOverview, candidateOverview) {
  if (!targetOverview || !candidateOverview) return 0.3;
  
  // Check cache first
  const cachedSimilarity = await quotaManager.getCachedSimilarity(targetOverview, candidateOverview);
  if (cachedSimilarity) {
    console.log('🎯 Using cached similarity:', cachedSimilarity.similarity);
    return cachedSimilarity.similarity;
  }
  
  // Use high-performance algorithmic analysis (Grok enhancement happens on frontend)
  console.log('🤖 Using advanced algorithmic plot similarity analysis...');
  const similarity = calculateAlgorithmicPlotSimilarity(targetOverview, candidateOverview);
  
  // Cache the result
  await quotaManager.cacheSimilarity(targetOverview, candidateOverview, similarity);
  
  return similarity;
}

async function generateAIRecommendationReasons(targetMovie, recommendedMovie) {
  // Use algorithmic reasons (Grok enhancement happens on frontend)
  return generateAlgorithmicReasons(targetMovie, recommendedMovie);
}

async function getAIEnhancedMovieDiscovery(targetMovie, customization, tmdbService) {
  // Use high-performance algorithmic discovery (Grok enhancement happens on frontend)
  return await getAlgorithmicMovieDiscovery(targetMovie, tmdbService);
}

/**
 * Get similar movies from TMDB using multiple discovery methods
 */
async function findSimilarMoviesFromTMDB(targetMovie, customization, tmdbService, limit = 50) {
  console.log('🎬 Finding similar movies from TMDB for:', targetMovie.title);
  
  const targetId = targetMovie.tmdb_id || targetMovie.id;
  let targetKeywords = [];
  let isTargetRemake = false;

  // Fetch metadata for target movie to identify lineage
  if (targetId) {
    try {
      targetKeywords = await tmdbService.getMovieKeywords(targetId);
      isTargetRemake = targetKeywords.some(k => k.name.toLowerCase() === 'remake' || k.id === 10244);
      if (isTargetRemake) console.log(`🕵️ Target movie "${targetMovie.title}" identified as a REMAKE.`);
    } catch (e) {
      console.warn('Failed to fetch target metadata for lineage', e.message);
    }
  }

  let allCandidates = [];
  
  try {
    // Primary method: Algorithmic Discovery
    console.log('🎯 Starting algorithmic movie discovery...');
    const algorithmicSuggested = await getAlgorithmicMovieDiscovery(targetMovie, tmdbService, customization);
    if (algorithmicSuggested && algorithmicSuggested.length > 0) {
      allCandidates = [...allCandidates, ...algorithmicSuggested];
      console.log(`✅ Found ${algorithmicSuggested.length} algorithmic-suggested movies`);
    }
    
    // Method 2: Dynamic Regional Expansion (New for Phase 6)
    // If we have few candidates and movie is Indian, force-search Indian movies
    const indianLangs = ['hi', 'te', 'ta', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr'];
    const isIndian = indianLangs.includes(targetMovie.original_language);
    
    if (allCandidates.length < 15 && isIndian) {
      console.log('🇮🇳 Force-broadening discovery for Indian film node...');
      const indianDiscovery = await tmdbService.discoverMovies({
        with_original_language: 'hi|te|ta',
        region: 'IN',
        sort_by: 'popularity.desc',
        'vote_count.gte': 100
      });
      if (indianDiscovery && indianDiscovery.length > 0) {
        allCandidates = [...allCandidates, ...indianDiscovery];
        console.log(`✅ Added ${indianDiscovery.length} Indian discovery movies`);
      }
    }
    
    // Method 3: Add some popular movies as fallback only if we don't have enough candidates
    if (allCandidates.length < 25) {
      console.log('🔍 Adding popular movies as fallback...');
      const discoveredMovies = await tmdbService.getMoviesByCustomization(customization, 20);
      if (discoveredMovies && discoveredMovies.length > 0) {
        // Only add highly rated popular movies
        const qualityMovies = discoveredMovies.filter(movie => 
          movie.vote_average >= 7.0 && movie.vote_count > 500
        );
        allCandidates = [...allCandidates, ...qualityMovies];
        console.log(`✅ Added ${qualityMovies.length} quality popular movies`);
      }
    }
    
    // Remove duplicates based on TMDB ID
    const uniqueCandidates = [];
    const seenIds = new Set();
    
    for (const movie of allCandidates) {
      const movieId = movie.tmdb_id || movie.id;
      if (movieId && !seenIds.has(movieId)) {
        seenIds.add(movieId);
        uniqueCandidates.push(movie);
      }
    }
    
    console.log(`🎯 Total unique candidates: ${uniqueCandidates.length}`);
    
    // Filter out the target movie itself
    const filteredCandidates = uniqueCandidates.filter(movie => {
      const movieId = movie.tmdb_id || movie.id;
      const targetId = targetMovie.tmdb_id || targetMovie.id;
      return movieId !== targetId && movie.title !== targetMovie.title;
    });
    
    console.log(`🎬 Final candidates after filtering: ${filteredCandidates.length}`);

    // Strategy 4: Handle Remake Lineage (Prioritize Original)
    if (customization.remakeStrategy === 'prioritize_original') {
      console.log('🏛️ Strategy: Prioritize Original Work');
      // Look for movies with the same title but earlier release dates
      try {
        const potentialOriginals = await tmdbService.searchMovies(targetMovie.title, 5);
        for (const candidate of potentialOriginals) {
          const candidateYear = parseInt(candidate.year);
          const targetYear = parseInt(targetMovie.year);
          if (candidateYear && targetYear && candidateYear < targetYear) {
            console.log(`🌟 Found potential original: ${candidate.title} (${candidate.year})`);
            candidate.is_original_of_target = true;
            candidate.plotSimilarity = 0.95; // Force high similarity
            filteredCandidates.unshift(candidate);
          }
        }
      } catch (e) {
        console.warn('Failed to search for originals', e.message);
      }
    }

    return filteredCandidates;
    
  } catch (error) {
    console.error('❌ Error finding similar movies from TMDB:', error.message);
    // Return an empty array but with a fallback log
    console.log('⚠️ findSimilarMoviesFromTMDB failed - returning empty pool');
    return [];
  }
}

/**
 * Extract genre and theme keywords from movie overview for better discovery
 */
function extractGenreKeywords(overview) {
  if (!overview) return [];
  
  const text = overview.toLowerCase();
  const keywords = [];
  
  // Fantasy/Adventure themes - more comprehensive
  if (text.includes('kingdom') || text.includes('throne') || text.includes('heir') || text.includes('royal') || text.includes('prince') || text.includes('king') || text.includes('queen')) {
    keywords.push('kingdom', 'royal', 'throne', 'prince', 'king');
  }
  
  if (text.includes('masked') || text.includes('legend') || text.includes('hero') || text.includes('protector') || text.includes('champion')) {
    keywords.push('hero', 'legend', 'masked', 'champion');
  }
  
  if (text.includes('evil') || text.includes('villain') || text.includes('tyranny') || text.includes('corrupt') || text.includes('wicked')) {
    keywords.push('villain', 'evil', 'corrupt');
  }
  
  if (text.includes('adventure') || text.includes('quest') || text.includes('journey') || text.includes('expedition')) {
    keywords.push('adventure', 'quest', 'journey');
  }
  
  if (text.includes('magic') || text.includes('fantasy') || text.includes('mythical') || text.includes('supernatural')) {
    keywords.push('fantasy', 'magic', 'supernatural');
  }
  
  if (text.includes('revenge') || text.includes('justice') || text.includes('fight') || text.includes('battle') || text.includes('war')) {
    keywords.push('revenge', 'justice', 'battle', 'war');
  }
  
  if (text.includes('love') || text.includes('romance') || text.includes('relationship')) {
    keywords.push('romance', 'love');
  }
  
  if (text.includes('identity') || text.includes('secret') || text.includes('hidden') || text.includes('disguise')) {
    keywords.push('identity', 'secret', 'hidden');
  }
  
  if (text.includes('sword') || text.includes('warrior') || text.includes('knight') || text.includes('fighter')) {
    keywords.push('sword', 'warrior', 'knight');
  }
  
  if (text.includes('medieval') || text.includes('ancient') || text.includes('historical')) {
    keywords.push('medieval', 'ancient', 'historical');
  }
  
  // Remove duplicates and return
  return [...new Set(keywords)];
}

/**
 * Enhanced algorithmic movie discovery when AI is not available - PLOT-BASED
 */
async function getAlgorithmicMovieDiscovery(targetMovie, tmdbService, customization = {}) {
  console.log('🔍 Using plot-based algorithmic discovery with customization...');
  
  const candidates = [];
  const targetPlot = targetMovie.overview;
  const { specialPreferences, talent, remakeStrategy } = customization;

  // Strategy 0: Talent-based Discovery (New Priority)
  if (talent) {
    console.log(`📡 Searching for talent: ${talent}`);
    const person = await tmdbService.searchPerson(talent);
    if (person) {
      try {
        // Use discover with the person's ID
        const talentMovies = await tmdbService.discoverMovies({ with_people: person.id });
        if (talentMovies && talentMovies.length > 0) {
          candidates.push(...talentMovies);
          console.log(`✅ Found ${talentMovies.length} movies featuring ${talent}`);
        }
      } catch (e) {
        console.warn(`Talent discovery for "${talent}" failed`, e.message);
      }
    }
  }

  // Strategy 1: Targeted Keywords from Plot DNA (if provided in specialPreferences)
  if (specialPreferences) {
    const keywords = specialPreferences.split(',').map(k => k.trim()).filter(k => k.length > 2);
    console.log(`📡 Searching for thematic DNA markers: ${keywords.join(', ')}`);
    
    // Search for the top 5 most relevant keywords
    for (const keyword of keywords.slice(0, 5)) {
      try {
        const results = await tmdbService.searchMovies(keyword, 15);
        if (results && results.length > 0) {
          candidates.push(...results);
        }
      } catch (e) {
        console.warn(`Search for keyword "${keyword}" failed`, e.message);
      }
    }
  }

  // Strategy 2: Get a broad set of movies from multiple sources
  console.log('📡 Gathering candidate movies from multiple sources...');
  
  // Get movies from different discovery methods
  const discoveryMethods = [
    { method: 'popular', limit: 60 },
    { method: 'trending', limit: 40 }
  ];
  
  // Automatic Regional Detection
  const indianLangs = ['hi', 'te', 'ta', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr'];
  const targetLang = targetMovie.original_language;
  const autoRegion = (indianLangs.includes(targetLang) && !customization.region) ? 'indian' : (customization.region || 'all');

  for (const discovery of discoveryMethods) {
    try {
      console.log(`🔍 Getting ${discovery.method} movies for region: ${autoRegion}...`);
      let movies = [];
      
      if (discovery.method === 'popular') {
        movies = await tmdbService.getPopularMovies(discovery.limit, autoRegion);
      } else if (discovery.method === 'trending') {
        movies = await tmdbService.getTrendingMovies('week', discovery.limit, autoRegion);
      }
      
      if (movies && movies.length > 0) {
        // Relaxed filtering for movies: overview > 50 chars for regional films
        const minPlotLength = indianLangs.includes(targetLang) ? 50 : 100;
        const plotMovies = movies.filter(movie => 
          movie.overview && 
          movie.overview.length > minPlotLength && 
          movie.canRecommend
        );
        candidates.push(...plotMovies);
        console.log(`✅ Found ${plotMovies.length} movies with good plots from ${discovery.method}`);
      }
    } catch (error) {
      console.log(`⚠️ ${discovery.method} discovery failed:`, error.message);
    }
  }
  
  // Strategy 3: Dynamic search terms based on target movie genres
  if (targetMovie.genres && targetMovie.genres.length > 0) {
    const genreTerms = targetMovie.genres.slice(0, 3);
    for (const term of genreTerms) {
      try {
        const searchResults = await tmdbService.searchMovies(term, 10);
        if (searchResults && searchResults.length > 0) {
          candidates.push(...searchResults);
        }
      } catch (e) {}
    }
  }
  
  // Remove duplicates
  const uniqueCandidates = [];
  const seenIds = new Set();
  
  for (const movie of candidates) {
    const movieId = movie.tmdb_id || movie.id;
    if (movieId && !seenIds.has(movieId)) {
      seenIds.add(movieId);
      uniqueCandidates.push(movie);
    }
  }
  
  console.log(`🎯 Total unique candidates for plot analysis: ${uniqueCandidates.length}`);
  
  // Strategy 3: Now analyze plot similarity for all candidates
  console.log('🧠 Analyzing plot similarity for all candidates...');
  
  const plotSimilarMovies = [];
  
  // Analyze plot similarity for each candidate
  // Increase slice to 100 for deeper pool
  for (const candidate of uniqueCandidates.slice(0, 100)) { 
    try {
      const similarity = calculatePlotSimilarityScore(targetPlot, candidate.overview);
      
      // Relative threshold: if we have few candidates, lower the threshold
      const threshold = uniqueCandidates.length < 15 ? 0.20 : 0.25;
      
      if (similarity >= threshold) { 
        plotSimilarMovies.push({
          ...candidate,
          plotSimilarity: similarity
        });
      }
    } catch (error) {
      console.log(`⚠️ Plot analysis failed for ${candidate.title}:`, error.message);
    }
  }

  // Strategy 3.1: Talent Matching Bonus
  if (talent) {
    const talentLower = talent.toLowerCase();
    plotSimilarMovies.forEach(movie => {
      // If we don't have full cast info in candidates, we check overview for names as a fallback
      // or we can just give a small score boost if it came from the talent discovery strategy
      if (movie.overview && movie.overview.toLowerCase().includes(talentLower)) {
        movie.plotSimilarity += 0.05;
        console.log(`🎭 Talent bonus for: ${movie.title}`);
      }
    });
  }

  // Sort by plot similarity
  plotSimilarMovies.sort((a, b) => b.plotSimilarity - a.plotSimilarity);
  
  console.log(`🎯 Found ${plotSimilarMovies.length} movies with plot similarity > 0.3`);
  
  // Return top candidates
  return plotSimilarMovies.slice(0, 30);
}

/**
 * Calculate plot similarity score between two movie plots
 */
function calculatePlotSimilarityScore(targetPlot, candidatePlot) {
  if (!targetPlot || !candidatePlot) return 0.1;
  
  const target = targetPlot.toLowerCase();
  const candidate = candidatePlot.toLowerCase();
  
  // 1. Character archetype similarity
  const characterSimilarity = calculateCharacterSimilarity(target, candidate);
  
  // 2. Theme similarity
  const themeSimilarity = calculateThemeSimilarity(target, candidate);
  
  // 3. Plot structure similarity
  const structureSimilarity = calculatePlotStructureSimilarity(target, candidate);
  
  // 4. Emotional tone similarity
  const toneSimilarity = calculateToneSimilarity(target, candidate);
  
  // 5. Setting/context similarity
  const contextSimilarity = calculateContextSimilarity(target, candidate);
  
  // Weighted combination
  const totalSimilarity = (
    characterSimilarity * 0.25 +
    themeSimilarity * 0.30 +
    structureSimilarity * 0.20 +
    toneSimilarity * 0.15 +
    contextSimilarity * 0.10
  );
  
  return Math.min(0.85, Math.max(0.1, totalSimilarity));
}

/**
 * Calculate character archetype similarity
 */
function calculateCharacterSimilarity(target, candidate) {
  const characterTypes = {
    'antihero': ['gangster', 'criminal', 'thief', 'outlaw', 'rebel'],
    'hero': ['hero', 'protagonist', 'savior', 'protector', 'champion'],
    'lover': ['lover', 'romantic', 'beloved', 'partner', 'girlfriend', 'boyfriend'],
    'authority': ['police', 'cop', 'officer', 'detective', 'agent'],
    'villain': ['villain', 'enemy', 'antagonist', 'evil', 'corrupt'],
    'mentor': ['mentor', 'teacher', 'guide', 'father', 'mother', 'elder'],
    'innocent': ['innocent', 'child', 'young', 'naive', 'pure']
  };
  
  let matches = 0;
  let total = 0;
  
  for (const [type, keywords] of Object.entries(characterTypes)) {
    const targetHas = keywords.some(keyword => target.includes(keyword));
    const candidateHas = keywords.some(keyword => candidate.includes(keyword));
    
    if (targetHas || candidateHas) {
      total++;
      if (targetHas && candidateHas) {
        matches++;
      }
    }
  }
  
  return total > 0 ? matches / total : 0.3;
}

/**
 * Calculate theme similarity
 */
function calculateThemeSimilarity(target, candidate) {
  const themes = {
    'love': ['love', 'romance', 'relationship', 'attracted', 'heart'],
    'revenge': ['revenge', 'vengeance', 'payback', 'retribution'],
    'redemption': ['redemption', 'change', 'transform', 'reform'],
    'family': ['family', 'father', 'mother', 'son', 'daughter'],
    'crime': ['crime', 'criminal', 'illegal', 'murder', 'kill'],
    'power': ['power', 'control', 'rule', 'dominate', 'authority'],
    'betrayal': ['betrayal', 'betray', 'deceive', 'lie', 'cheat'],
    'survival': ['survive', 'escape', 'flee', 'run', 'hide'],
    'justice': ['justice', 'law', 'right', 'wrong', 'moral'],
    'sacrifice': ['sacrifice', 'give up', 'lose', 'die', 'death']
  };
  
  let matches = 0;
  let total = 0;
  
  for (const [theme, keywords] of Object.entries(themes)) {
    const targetHas = keywords.some(keyword => target.includes(keyword));
    const candidateHas = keywords.some(keyword => candidate.includes(keyword));
    
    if (targetHas || candidateHas) {
      total++;
      if (targetHas && candidateHas) {
        matches++;
      }
    }
  }
  
  return total > 0 ? matches / total : 0.3;
}

/**
 * Calculate plot structure similarity
 */
function calculatePlotStructureSimilarity(target, candidate) {
  const structures = {
    'conflict': ['fight', 'battle', 'war', 'struggle', 'conflict'],
    'journey': ['journey', 'travel', 'go', 'move', 'quest'],
    'transformation': ['become', 'change', 'turn', 'transform'],
    'discovery': ['find', 'discover', 'learn', 'realize', 'understand'],
    'chase': ['chase', 'hunt', 'pursue', 'follow', 'track'],
    'escape': ['escape', 'flee', 'run', 'hide', 'avoid']
  };
  
  let matches = 0;
  let total = 0;
  
  for (const [structure, keywords] of Object.entries(structures)) {
    const targetHas = keywords.some(keyword => target.includes(keyword));
    const candidateHas = keywords.some(keyword => candidate.includes(keyword));
    
    if (targetHas || candidateHas) {
      total++;
      if (targetHas && candidateHas) {
        matches++;
      }
    }
  }
  
  return total > 0 ? matches / total : 0.3;
}

/**
 * Calculate emotional tone similarity
 */
function calculateToneSimilarity(target, candidate) {
  const tones = {
    'dark': ['dark', 'evil', 'death', 'kill', 'murder', 'blood'],
    'romantic': ['love', 'romance', 'heart', 'kiss', 'marry'],
    'intense': ['intense', 'dangerous', 'threat', 'fear', 'terror'],
    'hopeful': ['hope', 'dream', 'future', 'better', 'good'],
    'tragic': ['tragic', 'sad', 'die', 'death', 'lose', 'lost']
  };
  
  let matches = 0;
  let total = 0;
  
  for (const [tone, keywords] of Object.entries(tones)) {
    const targetHas = keywords.some(keyword => target.includes(keyword));
    const candidateHas = keywords.some(keyword => candidate.includes(keyword));
    
    if (targetHas || candidateHas) {
      total++;
      if (targetHas && candidateHas) {
        matches++;
      }
    }
  }
  
  return total > 0 ? matches / total : 0.3;
}

/**
 * Calculate context/setting similarity
 */
function calculateContextSimilarity(target, candidate) {
  const contexts = {
    'urban': ['city', 'urban', 'street', 'building', 'downtown'],
    'crime': ['gang', 'mafia', 'criminal', 'underworld', 'illegal'],
    'modern': ['modern', 'contemporary', 'today', 'current'],
    'historical': ['historical', 'past', 'ancient', 'old', 'medieval'],
    'action': ['action', 'fight', 'gun', 'weapon', 'violence']
  };
  
  let matches = 0;
  let total = 0;
  
  for (const [context, keywords] of Object.entries(contexts)) {
    const targetHas = keywords.some(keyword => target.includes(keyword));
    const candidateHas = keywords.some(keyword => candidate.includes(keyword));
    
    if (targetHas || candidateHas) {
      total++;
      if (targetHas && candidateHas) {
        matches++;
      }
    }
  }
  
  return total > 0 ? matches / total : 0.3;
}

/**
 * Get quota status and recommendations for optimization
 */
async function getQuotaStatus() {
  return await quotaManager.getQuotaReport();
}

module.exports = {
  applyCustomizationFilters,
  calculatePlotSimilarityWithAI,
  generateAIRecommendationReasons,
  findSimilarMoviesFromTMDB,
  getQuotaStatus
};
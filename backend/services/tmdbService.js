const axios = require('axios');

class TMDBService {
  constructor() {
    this.apiKey = process.env.TMDB_API_KEY;
    this.baseURL = 'https://api.themoviedb.org/3';
    this.imageBaseURL = 'https://image.tmdb.org/t/p/w500';
    
    if (!this.apiKey) {
      console.warn('TMDB API key not found. TMDB features will be limited.');
    }
  }

  async searchMovies(query, limit = 15) {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping TMDB search');
      return [];
    }
    
    try {
      const response = await axios.get(`${this.baseURL}/search/movie`, {
        params: {
          api_key: this.apiKey,
          query: query,
          language: 'en-US',
          page: 1
        }
      });

      const movies = response.data.results.slice(0, limit).map(movie => ({
        id: movie.id.toString(),
        title: movie.title,
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : 'Unknown',
        rating: this.mapRating(movie.adult),
        overview: movie.overview || '',
        poster: movie.poster_path ? `${this.imageBaseURL}${movie.poster_path}` : null,
        displayText: `${movie.title} (${movie.release_date ? new Date(movie.release_date).getFullYear() : 'Unknown'})`,
        canRecommend: movie.overview && movie.overview.length > 20,
        source: 'TMDB',
        tmdb_id: movie.id,
        genres: [], // Will be populated when getting details
        original_language: movie.original_language,
        production_countries: [], // Will be populated when getting details
        popularity: movie.popularity,
        vote_average: movie.vote_average
      }));

      return movies;
    } catch (error) {
      console.error('TMDB search error:', error.response?.data?.status_message || error.message);
      return [];
    }
  }

  async getSimilarMovies(tmdbId, limit = 20) {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping similar movies');
      return [];
    }
    
    try {
      console.log(`Fetching similar movies for TMDB ID: ${tmdbId}`);
      
      const response = await axios.get(`${this.baseURL}/movie/${tmdbId}/similar`, {
        params: {
          api_key: this.apiKey,
          language: 'en-US',
          page: 1
        },
        timeout: 8000
      });

      const movies = response.data.results.slice(0, limit).map(movie => ({
        id: movie.id,
        tmdb_id: movie.id,
        title: movie.title,
        original_title: movie.original_title,
        release_date: movie.release_date,
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : null,
        overview: movie.overview || '',
        vote_average: movie.vote_average,
        vote_count: movie.vote_count,
        popularity: movie.popularity,
        poster_path: movie.poster_path,
        backdrop_path: movie.backdrop_path,
        genre_ids: movie.genre_ids || [],
        genres: movie.genre_ids ? this.mapGenreIds(movie.genre_ids) : [],
        original_language: movie.original_language,
        adult: movie.adult,
        poster: movie.poster_path ? `${this.imageBaseURL}${movie.poster_path}` : null,
        canRecommend: movie.overview && movie.overview.length > 20,
        source: 'TMDB'
      }));

      console.log(`✅ Successfully fetched ${movies.length} similar movies from TMDB`);
      return movies;
    } catch (error) {
      console.error('TMDB similar movies error:', error.response?.data?.status_message || error.message);
      return [];
    }
  }

  async getMovieKeywords(tmdbId) {
    if (!this.apiKey) return [];
    try {
      const response = await axios.get(`${this.baseURL}/movie/${tmdbId}/keywords`, {
        params: { api_key: this.apiKey }
      });
      return response.data.keywords || [];
    } catch (error) {
      console.error('TMDB keywords error:', error.message);
      return [];
    }
  }

  async getMovieAlternativeTitles(tmdbId) {
    if (!this.apiKey) return [];
    try {
      const response = await axios.get(`${this.baseURL}/movie/${tmdbId}/alternative_titles`, {
        params: { api_key: this.apiKey }
      });
      return response.data.titles || [];
    } catch (error) {
      console.error('TMDB alt titles error:', error.message);
      return [];
    }
  }

  async searchPerson(name) {
    if (!this.apiKey || !name) return null;
    try {
      const response = await axios.get(`${this.baseURL}/search/person`, {
        params: {
          api_key: this.apiKey,
          query: name,
          language: 'en-US',
          page: 1
        }
      });
      return response.data.results[0] || null; // Return the first (most popular) match
    } catch (error) {
      console.error('TMDB person search error:', error.message);
      return null;
    }
  }

  async getMovieDetails(tmdbId) {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping movie details');
      return null;
    }
    
    try {
      // Fetch basic movie details
      const movieResponse = await axios.get(`${this.baseURL}/movie/${tmdbId}`, {
        params: {
          api_key: this.apiKey,
          language: 'en-US'
        }
      });

      // Fetch credits (cast and crew)
      const creditsResponse = await axios.get(`${this.baseURL}/movie/${tmdbId}/credits`, {
        params: {
          api_key: this.apiKey
        }
      });

      const movie = movieResponse.data;
      const credits = creditsResponse.data;

      // Find director from crew
      const director = credits.crew?.find(person => person.job === 'Director')?.name || null;

      return {
        id: movie.id,
        title: movie.title,
        original_title: movie.original_title,
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : null,
        release_date: movie.release_date,
        overview: movie.overview || '',
        vote_average: movie.vote_average,
        vote_count: movie.vote_count,
        popularity: movie.popularity,
        poster_path: movie.poster_path,
        backdrop_path: movie.backdrop_path,
        genres: movie.genres || [],
        original_language: movie.original_language,
        adult: movie.adult,
        runtime: movie.runtime,
        budget: movie.budget,
        revenue: movie.revenue,
        director: director,
        
        // Cast information
        cast: (credits.cast || []).map(person => ({
          id: person.id,
          name: person.name,
          character: person.character,
          profile_path: person.profile_path
        })),
        
        // Crew information
        crew: (credits.crew || []).map(person => ({
          id: person.id,
          name: person.name,
          job: person.job,
          profile_path: person.profile_path
        })),
        
        // Production information
        production_companies: movie.production_companies || [],
        production_countries: movie.production_countries || [],
        spoken_languages: movie.spoken_languages || [],
        
        // Additional metadata
        tagline: movie.tagline,
        homepage: movie.homepage,
        imdb_id: movie.imdb_id,
        status: movie.status,
        
        // Legacy fields for compatibility
        poster: movie.poster_path ? `${this.imageBaseURL}${movie.poster_path}` : null,
        mpaa_rating: this.mapRating(movie.adult),
        canRecommend: movie.overview && movie.overview.length > 20,
        displayText: `${movie.title} (${movie.release_date ? new Date(movie.release_date).getFullYear() : 'Unknown'})`,
        source: 'TMDB'
      };
    } catch (error) {
      console.error('TMDB movie details error:', error.response?.data?.status_message || error.message);
      return null;
    }
  }

  async discoverMovies(filters = {}) {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping TMDB discover');
      return [];
    }
    
    try {
      const params = {
        api_key: this.apiKey,
        language: 'en-US',
        sort_by: 'popularity.desc',
        page: 1,
        ...filters
      };

      console.log('🌐 Making TMDB discover request with params:', Object.keys(params));
      
      const response = await axios.get(`${this.baseURL}/discover/movie`, { 
        params,
        timeout: 8000 // 8 second timeout
      });

      const movies = response.data.results.map(movie => ({
        id: movie.id,
        tmdb_id: movie.id,
        title: movie.title,
        original_title: movie.original_title,
        release_date: movie.release_date,
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : 'Unknown',
        overview: movie.overview || '',
        poster_path: movie.poster_path, // Keep the path for formatMovieData to process
        backdrop_path: movie.backdrop_path,
        genre_ids: movie.genre_ids || [],
        original_language: movie.original_language,
        adult: movie.adult,
        popularity: movie.popularity,
        vote_average: movie.vote_average,
        vote_count: movie.vote_count,
        canRecommend: movie.overview && movie.overview.length > 20,
        source: 'TMDB'
      }));

      console.log(`✅ TMDB discover successful: ${movies.length} movies`);
      return movies;
    } catch (error) {
      if (error.code === 'ECONNABORTED') {
        console.error('TMDB discover timeout after 8 seconds');
      } else {
        console.error('TMDB discover error:', error.response?.data?.status_message || error.message);
      }
      return [];
    }
  }

  async getMoviesByCustomization(customization, limit = 50) {
    console.log('🚀 Starting getMoviesByCustomization with limit:', limit);
    
    try {
      const filters = this.buildTMDBFilters(customization);
      const specialKeywords = filters._specialKeywords;
      delete filters._specialKeywords; // Remove custom property before API call
      
      console.log('🔍 TMDB discover with filters:', Object.keys(filters));
      
      // Get movies from TMDB with timeout
      console.log('📡 Calling TMDB discover API...');
      const startTime = Date.now();
      
      let movies = await Promise.race([
        this.discoverMovies(filters),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('TMDB discover timeout')), 8000)
        )
      ]);
      
      const discoverTime = Date.now() - startTime;
      console.log(`📊 TMDB discover returned ${movies.length} movies in ${discoverTime}ms`);
      
      // If we have special keywords, filter the results but keep at least 5 if possible
      if (specialKeywords && specialKeywords.length > 0) {
        const keywordMatchedMovies = movies.filter(movie => {
          const searchText = [
            movie.title || '',
            movie.overview || ''
          ].join(' ').toLowerCase();
          
          return specialKeywords.some(keyword => searchText.includes(keyword));
        });
        
        console.log(`📊 After keyword filtering: ${keywordMatchedMovies.length} movies`);
        
        // Only use keyword filtered results if we found enough, otherwise blend or keep original
        if (keywordMatchedMovies.length >= 2) {
          movies = keywordMatchedMovies;
        } else {
          console.log('⚠️ Too few keyword matches, keeping original discover results for broader pool');
        }
      }
      
      // Limit movies and use basic data instead of detailed API calls
      const limitedMovies = movies.slice(0, Math.min(limit, 20));
      console.log(`📊 Using ${limitedMovies.length} movies with basic data (skipping detailed API calls for performance)`);
      
      // Format movies with basic data - no additional API calls needed
      const formattedMovies = limitedMovies.map(movie => ({
        id: movie.id || movie.tmdb_id,
        tmdb_id: movie.tmdb_id || movie.id,
        title: movie.title,
        original_title: movie.original_title,
        year: movie.year,
        release_date: movie.release_date,
        overview: movie.overview || '',
        vote_average: movie.vote_average,
        vote_count: movie.vote_count,
        popularity: movie.popularity,
        poster_path: movie.poster_path,
        backdrop_path: movie.backdrop_path,
        genres: movie.genre_ids ? this.mapGenreIds(movie.genre_ids) : [],
        genre_ids: movie.genre_ids || [],
        original_language: movie.original_language,
        adult: movie.adult,
        runtime: null, // Not available in basic data
        budget: null,
        revenue: null,
        director: null, // Not available in basic data
        cast: [], // Not available in basic data
        crew: [], // Not available in basic data
        production_companies: [],
        production_countries: [],
        spoken_languages: [],
        tagline: null,
        homepage: null,
        imdb_id: null,
        status: null,
        poster: movie.poster_path ? `${this.imageBaseURL}${movie.poster_path}` : null,
        mpaa_rating: this.mapRating(movie.adult),
        canRecommend: movie.overview && movie.overview.length > 20,
        displayText: `${movie.title} (${movie.year || 'Unknown'})`,
        source: 'TMDB'
      }));

      const totalTime = Date.now() - startTime;
      console.log(`✅ Successfully processed ${formattedMovies.length} movies in ${totalTime}ms (fast mode)`);
      return formattedMovies.filter(movie => movie !== null);
    } catch (error) {
      console.error('❌ Error getting movies by customization:', error.message);
      return [];
    }
  }

  // Helper method to map genre IDs to genre names
  mapGenreIds(genreIds) {
    const genreMap = {
      28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
      99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
      27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Science Fiction',
      10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western'
    };
    
    return genreIds.map(id => genreMap[id] || 'Unknown').filter(genre => genre !== 'Unknown');
  }

  buildTMDBFilters(customization) {
    const filters = {};
    
    // Era/Time Period Filter
    if (customization.era) {
      const yearRanges = {
        'classic': ['1930-01-01', '1979-12-31'],
        'golden': ['1980-01-01', '1999-12-31'],
        'modern': ['2000-01-01', '2009-12-31'],
        'contemporary': ['2010-01-01', '2019-12-31'],
        'recent': ['2020-01-01', '2030-12-31']
      };
      
      if (yearRanges[customization.era]) {
        const [startDate, endDate] = yearRanges[customization.era];
        filters['primary_release_date.gte'] = startDate;
        filters['primary_release_date.lte'] = endDate;
      }
    }

    // Language Filter - Enhanced with more languages
    if (customization.language && customization.language !== 'other') {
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
      
      if (languageCodes[customization.language]) {
        filters.with_original_language = languageCodes[customization.language];
      }
    }

    // Region Filter - Enhanced with more regions
    if (customization.region) {
      const regionCountries = {
        'north_america': 'US|CA',
        'europe': 'GB|FR|DE|IT|ES|NL|SE|NO|DK|FI|BE|AT|CH|IE|PT',
        'asia': 'JP|KR|CN|IN|TH|ID|MY|SG|PH|VN|TW|HK',
        'latin_america': 'MX|BR|AR|CO|CL|PE|VE|EC|BO|UY|PY',
        'middle_east': 'AE|SA|IR|TR|IL|EG|LB|JO|SY|IQ',
        'africa': 'ZA|EG|NG|MA|KE|GH|TN|DZ|ET|UG',
        'oceania': 'AU|NZ|FJ|PG|NC|PF',
        'uk': 'GB',
        'france': 'FR',
        'germany': 'DE',
        'italy': 'IT',
        'spain': 'ES',
        'japan': 'JP',
        'south_korea': 'KR',
        'china': 'CN|HK|TW',
        'india': 'IN',
        'bollywood': 'IN',
        'nordic': 'SE|NO|DK|FI|IS',
        'eastern_europe': 'RU|PL|CZ|HU|UA|RO|BG|SK|HR|SI|EE|LV|LT'
      };
      
      if (regionCountries[customization.region]) {
        filters.with_origin_country = regionCountries[customization.region];
      }
    }

    // Mood Filter (using genres) - Enhanced mapping
    if (customization.mood) {
      const moodGenres = {
        'uplifting': '35,10751,16,10402', // Comedy, Family, Animation, Music
        'intense': '53,28,80,10752', // Thriller, Action, Crime, War
        'thoughtful': '18,99,36', // Drama, Documentary, History
        'light': '35,10749,10751,16', // Comedy, Romance, Family, Animation
        'dark': '27,53,80,9648', // Horror, Thriller, Crime, Mystery
        'romantic': '10749,18', // Romance, Drama
        'adventurous': '12,28,14,878' // Adventure, Action, Fantasy, Sci-Fi
      };
      
      if (moodGenres[customization.mood]) {
        filters.with_genres = moodGenres[customization.mood];
      }
    }

    // Discovery Style Filter - Enhanced with better logic
    if (customization.popularity) {
      switch (customization.popularity) {
        case 'mainstream':
          filters.sort_by = 'popularity.desc';
          filters['vote_count.gte'] = 1000;
          filters['popularity.gte'] = 50;
          break;
        case 'hidden':
          filters.sort_by = 'vote_average.desc';
          filters['vote_count.lte'] = 500;
          filters['vote_count.gte'] = 50;
          filters['vote_average.gte'] = 7.0;
          filters['popularity.lte'] = 30;
          break;
        case 'critically_acclaimed':
          filters.sort_by = 'vote_average.desc';
          filters['vote_average.gte'] = 8.0;
          filters['vote_count.gte'] = 500;
          break;
        case 'cult_classics':
          filters.sort_by = 'vote_average.desc';
          filters['vote_average.gte'] = 7.5;
          filters['vote_count.gte'] = 100;
          filters['vote_count.lte'] = 2000;
          filters['popularity.lte'] = 50;
          break;
      }
    }

    // Content Rating Filter - Enhanced with region-specific ratings
    if (customization.contentRating) {
      // Determine certification country based on region
      let certificationCountry = 'US';
      if (customization.region === 'uk') certificationCountry = 'GB';
      else if (customization.region === 'france') certificationCountry = 'FR';
      else if (customization.region === 'germany') certificationCountry = 'DE';
      else if (customization.region === 'india' || customization.region === 'bollywood') certificationCountry = 'IN';
      
      switch (customization.contentRating) {
        case 'family':
          filters.certification_country = certificationCountry;
          if (certificationCountry === 'US') {
            filters.certification = 'G,PG';
          } else if (certificationCountry === 'GB') {
            filters.certification = 'U,PG';
          } else if (certificationCountry === 'IN') {
            filters.certification = 'U,UA';
          } else {
            filters.certification = 'G,PG';
          }
          break;
        case 'teen':
          filters.certification_country = certificationCountry;
          if (certificationCountry === 'US') {
            filters.certification = 'PG-13';
          } else if (certificationCountry === 'GB') {
            filters.certification = '12,12A';
          } else if (certificationCountry === 'IN') {
            filters.certification = 'U/A';
          } else {
            filters.certification = 'PG-13';
          }
          break;
        case 'mature':
          filters.certification_country = certificationCountry;
          if (certificationCountry === 'US') {
            filters.certification = 'R';
          } else if (certificationCountry === 'GB') {
            filters.certification = '15,18';
          } else if (certificationCountry === 'IN') {
            filters.certification = 'A';
          } else {
            filters.certification = 'R';
          }
          break;
        case 'adult':
          filters.certification_country = certificationCountry;
          filters.certification = 'NC-17,X';
          break;
      }
    }

    // Special Preferences - Keyword search
    if (customization.specialPreferences) {
      const keywords = customization.specialPreferences.toLowerCase().split(',').map(k => k.trim()).filter(k => k);
      if (keywords.length > 0) {
        // TMDB doesn't support direct keyword search in discover, but we can use with_keywords if we have keyword IDs
        // For now, we'll handle this in the filtering logic after getting results
        filters._specialKeywords = keywords; // Custom property for later filtering
      }
    }

    return filters;
  }

  mapRating(isAdult) {
    return isAdult ? 'R' : 'PG-13';
  }

  async getGenres() {
    if (!this.apiKey) {
      console.log('TMDB API key not available, using fallback genres');
      return [
        { id: 28, name: 'Action' },
        { id: 12, name: 'Adventure' },
        { id: 16, name: 'Animation' },
        { id: 35, name: 'Comedy' },
        { id: 80, name: 'Crime' },
        { id: 99, name: 'Documentary' },
        { id: 18, name: 'Drama' },
        { id: 10751, name: 'Family' },
        { id: 14, name: 'Fantasy' },
        { id: 36, name: 'History' },
        { id: 27, name: 'Horror' },
        { id: 10402, name: 'Music' },
        { id: 9648, name: 'Mystery' },
        { id: 10749, name: 'Romance' },
        { id: 878, name: 'Science Fiction' },
        { id: 10770, name: 'TV Movie' },
        { id: 53, name: 'Thriller' },
        { id: 10752, name: 'War' },
        { id: 37, name: 'Western' }
      ];
    }
    
    try {
      const response = await axios.get(`${this.baseURL}/genre/movie/list`, {
        params: {
          api_key: this.apiKey,
          language: 'en-US'
        }
      });
      return response.data.genres;
    } catch (error) {
      console.error('Error fetching genres:', error.response?.data?.status_message || error.message);
      // Return fallback genres
      return [
        { id: 28, name: 'Action' },
        { id: 12, name: 'Adventure' },
        { id: 16, name: 'Animation' },
        { id: 35, name: 'Comedy' },
        { id: 80, name: 'Crime' },
        { id: 99, name: 'Documentary' },
        { id: 18, name: 'Drama' },
        { id: 10751, name: 'Family' },
        { id: 14, name: 'Fantasy' },
        { id: 36, name: 'History' },
        { id: 27, name: 'Horror' },
        { id: 10402, name: 'Music' },
        { id: 9648, name: 'Mystery' },
        { id: 10749, name: 'Romance' },
        { id: 878, name: 'Science Fiction' },
        { id: 10770, name: 'TV Movie' },
        { id: 53, name: 'Thriller' },
        { id: 10752, name: 'War' },
        { id: 37, name: 'Western' }
      ];
    }
  }
  // Helper to format TMDB results consistently
  formatTMDBMovies(movies) {
    if (!movies || !Array.isArray(movies)) return [];
    return movies.map(movie => ({
      id: movie.id,
      tmdb_id: movie.id,
      title: movie.title || movie.name,
      original_title: movie.original_title || movie.title || movie.name,
      release_date: movie.release_date || movie.first_air_date,
      year: (movie.release_date || movie.first_air_date) ? new Date(movie.release_date || movie.first_air_date).getFullYear() : null,
      overview: movie.overview || '',
      vote_average: movie.vote_average,
      vote_count: movie.vote_count,
      popularity: movie.popularity,
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
      genre_ids: movie.genre_ids || [],
      adult: movie.adult,
      original_language: movie.original_language,
      source: 'TMDB'
    }));
  }

  // Get trending movies from TMDB with region support
  async getTrendingMovies(timeWindow = 'day', limit = 20, region = 'all') {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping TMDB trending');
      return [];
    }
    
    try {
      if (region === 'indian') {
        console.log(`📈 Fetching Indian "Hot Topics" (Trending) using discovery...`);
        // Use discover for Indian trending to get more "Buzz" oriented results
        const response = await axios.get(`${this.baseURL}/discover/movie`, {
          params: {
            api_key: this.apiKey,
            sort_by: 'popularity.desc',
            with_original_language: 'hi|ta|te|kn|ml|bn',
            region: 'IN',
            'primary_release_date.gte': new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0],
            page: 1
          },
          timeout: 10000
        });
        return this.formatTMDBMovies(response.data.results.slice(0, limit));
      }

      console.log(`📈 Fetching global trending (${timeWindow}) from TMDB...`);
      const response = await axios.get(`${this.baseURL}/trending/movie/${timeWindow}`, {
        params: { api_key: this.apiKey },
        timeout: 10000
      });
      
      let movies = response.data.results;
      
      if (region === 'foreign') {
        const indianLangs = ['hi', 'ta', 'te', 'bn', 'ml', 'kn'];
        movies = movies.filter(movie => !indianLangs.includes(movie.original_language));
      }

      return this.formatTMDBMovies(movies.slice(0, limit));
    } catch (error) {
      console.error(`Error fetching ${region} trending from TMDB:`, error.message);
      return [];
    }
  }
  // Get popular movies from TMDB with region support
  async getPopularMovies(limit = 20, region = 'all') {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping TMDB popular');
      return [];
    }
    
    try {
      console.log(`🔥 Fetching ${region} popular movies from TMDB...`);
      const response = await axios.get(`${this.baseURL}/movie/popular`, {
        params: {
          api_key: this.apiKey,
          language: 'en-US',
          page: 1
        },
        timeout: 10000
      });
      
      let movies = response.data.results;
      
      if (region === 'indian') {
        const indianLangs = ['hi', 'ta', 'te', 'bn', 'ml', 'kn'];
        movies = movies.filter(movie => indianLangs.includes(movie.original_language));
      } else if (region === 'foreign') {
        const indianLangs = ['hi', 'ta', 'te', 'bn', 'ml', 'kn'];
        movies = movies.filter(movie => !indianLangs.includes(movie.original_language));
      }

      return this.formatTMDBMovies(movies.slice(0, limit));
    } catch (error) {
      console.error(`Error fetching ${region} popular from TMDB:`, error.message);
      return [];
    }
  }


  // Get now playing movies (recent releases with buzz)
  async getNowPlayingMovies(limit = 20, region = 'all') {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping TMDB now playing');
      return [];
    }
    
    try {
      console.log(`🎬 Fetching ${region} "Buzz" (Now Playing) from TMDB...`);
      const response = await axios.get(`${this.baseURL}/movie/now_playing`, {
        params: {
          api_key: this.apiKey,
          language: 'en-US',
          region: region === 'indian' ? 'IN' : undefined,
          page: 1
        },
        timeout: 10000
      });
      
      let movies = response.data.results;
      
      if (region === 'indian') {
        const indianLangs = ['hi', 'ta', 'te', 'bn', 'ml', 'kn'];
        movies = movies.filter(movie => indianLangs.includes(movie.original_language));
      } else if (region === 'foreign') {
        const indianLangs = ['hi', 'ta', 'te', 'bn', 'ml', 'kn'];
        movies = movies.filter(movie => !indianLangs.includes(movie.original_language));
      }

      // Prioritize high popularity for "Buzz"
      return this.formatTMDBMovies(movies.sort((a, b) => b.popularity - a.popularity).slice(0, limit));
    } catch (error) {
      console.error(`Error fetching ${region} now playing from TMDB:`, error.message);
      return [];
    }
  }

  async getUpcomingMovies(limit = 20, region = 'all') {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping TMDB upcoming');
      return [];
    }
    
    try {
      const today = new Date().toISOString().split('T')[0];
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1); // Look 1 year ahead
      const nextYear = futureDate.toISOString().split('T')[0];

      console.log(`🚀 Fetching ${region} popular upcoming movies from TMDB (Discovery)...`);
      
      const params = {
        api_key: this.apiKey,
        sort_by: 'popularity.desc',
        'release_date.gte': today,
        'release_date.lte': nextYear,
        with_release_type: '2|3', // Theatrical releases
        page: 1
      };

      if (region === 'indian') {
        params.with_original_language = 'hi|ta|te|kn|ml|bn';
        params.region = 'IN';
      }

      const response = await axios.get(`${this.baseURL}/discover/movie`, {
        params,
        timeout: 10000
      });
      
      let movies = response.data.results;

      if (region === 'foreign') {
        const indianLangs = ['hi', 'ta', 'te', 'bn', 'ml', 'kn'];
        movies = movies.filter(movie => !indianLangs.includes(movie.original_language));
      }

      // If discovery fails to find theatrical releases, fallback to general upcoming
      if (movies.length === 0) {
        console.log(`No theatrical upcoming found for ${region}, falling back to general list...`);
        const fallbackResponse = await axios.get(`${this.baseURL}/movie/upcoming`, {
          params: { api_key: this.apiKey, region: region === 'indian' ? 'IN' : undefined },
          timeout: 10000
        });
        movies = fallbackResponse.data.results;
      }

      return this.formatTMDBMovies(movies.sort((a, b) => b.popularity - a.popularity).slice(0, limit));
    } catch (error) {
      console.error(`Error fetching ${region} upcoming from TMDB:`, error.message);
      return [];
    }
  }
}

module.exports = new TMDBService();
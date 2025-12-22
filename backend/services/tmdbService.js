const axios = require('axios');
require('dotenv').config();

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

      const response = await axios.get(`${this.baseURL}/discover/movie`, { params });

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

      return movies;
    } catch (error) {
      console.error('TMDB discover error:', error.response?.data?.status_message || error.message);
      return [];
    }
  }

  async getMoviesByCustomization(customization, limit = 50) {
    try {
      const filters = this.buildTMDBFilters(customization);
      const specialKeywords = filters._specialKeywords;
      delete filters._specialKeywords; // Remove custom property before API call
      
      // Get movies from TMDB
      let movies = await this.discoverMovies(filters);
      
      // If we have special keywords, filter the results
      if (specialKeywords && specialKeywords.length > 0) {
        movies = movies.filter(movie => {
          const searchText = [
            movie.title || '',
            movie.overview || ''
          ].join(' ').toLowerCase();
          
          return specialKeywords.some(keyword => searchText.includes(keyword));
        });
      }
      
      // Get detailed information for each movie
      const detailedMovies = await Promise.all(
        movies.slice(0, limit).map(async (movie) => {
          const details = await this.getMovieDetails(movie.tmdb_id);
          return details || movie;
        })
      );

      return detailedMovies.filter(movie => movie !== null);
    } catch (error) {
      console.error('Error getting movies by customization:', error);
      return [];
    }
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
  // Get trending movies from TMDB with region support
  async getTrendingMovies(timeWindow = 'week', limit = 20, region = 'all') {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping TMDB trending');
      return [];
    }
    
    try {
      console.log(`Fetching ${region} trending movies from TMDB (${timeWindow})...`);
      
      let movies = [];
      
      // Always get global trending first (this is the real trending data)
      const response = await axios.get(`${this.baseURL}/trending/movie/${timeWindow}`, {
        params: {
          api_key: this.apiKey,
          language: 'en-US'
        },
        timeout: 10000
      });
      
      let allTrendingMovies = response.data.results;
      
      // Filter by region if needed
      if (region === 'indian') {
        // Include all major Indian film industries
        const indianLanguages = ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'];
        movies = allTrendingMovies.filter(movie => 
          indianLanguages.includes(movie.original_language)
        );
        
        // If not enough Indian movies in trending, supplement with Indian discover for multiple languages
        if (movies.length < limit) {
          console.log(`Only ${movies.length} Indian movies in trending, supplementing with discover...`);
          
          // Get movies from major Indian languages
          const majorLanguages = ['hi', 'ta', 'te', 'ml', 'kn'];
          let supplementMovies = [];
          
          for (const lang of majorLanguages) {
            try {
              const langMovies = await this.discoverMovies({
                with_original_language: lang,
                sort_by: 'popularity.desc',
                'vote_count.gte': 50,
                page: 1
              });
              supplementMovies = [...supplementMovies, ...langMovies];
            } catch (error) {
              console.log(`Failed to get ${lang} supplement movies:`, error.message);
            }
          }
          
          // Remove duplicates and add to existing movies
          const existingIds = new Set(movies.map(m => m.id));
          const uniqueSupplementMovies = supplementMovies.filter(m => !existingIds.has(m.id));
          movies = [...movies, ...uniqueSupplementMovies];
        }
      } else if (region === 'foreign') {
        // Exclude all Indian languages for foreign movies
        const indianLanguages = ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'];
        movies = allTrendingMovies.filter(movie => 
          !indianLanguages.includes(movie.original_language)
        );
      } else {
        // All movies - use global trending as-is
        movies = allTrendingMovies;
      }

      const formattedMovies = movies.slice(0, limit).map(movie => ({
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
        adult: movie.adult,
        original_language: movie.original_language,
        source: 'TMDB'
      }));

      console.log(`✅ Successfully fetched ${formattedMovies.length} ${region} trending movies from TMDB`);
      return formattedMovies;
    } catch (error) {
      console.error(`Error fetching ${region} trending movies from TMDB:`, error.message);
      
      // If trending fails, try popular movies as alternative
      console.log('Trending failed, trying popular movies as alternative...');
      try {
        return await this.getPopularMovies(limit, region);
      } catch (fallbackError) {
        console.error('Popular movies fallback also failed:', fallbackError.message);
        return [];
      }
    }
  }

  // Get popular movies from TMDB with region support
  async getPopularMovies(limit = 20, region = 'all') {
    if (!this.apiKey) {
      console.log('TMDB API key not available, skipping TMDB popular');
      return [];
    }
    
    try {
      console.log(`Fetching ${region} popular movies from TMDB...`);
      
      let movies = [];
      
      // Always get global popular first (this is the real popular data that changes over time)
      const response = await axios.get(`${this.baseURL}/movie/popular`, {
        params: {
          api_key: this.apiKey,
          language: 'en-US',
          page: 1
        },
        timeout: 10000
      });
      
      let allPopularMovies = response.data.results;
      
      // Filter by region if needed
      if (region === 'indian') {
        // Include all major Indian film industries
        const indianLanguages = ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'];
        movies = allPopularMovies.filter(movie => 
          indianLanguages.includes(movie.original_language)
        );
        
        // If not enough Indian movies in popular, supplement with current Indian popular movies
        if (movies.length < limit) {
          console.log(`Only ${movies.length} Indian movies in popular, supplementing with current Indian releases...`);
          
          // Get current popular movies from major Indian languages
          const majorLanguages = ['hi', 'ta', 'te', 'ml', 'kn'];
          let supplementMovies = [];
          
          for (const lang of majorLanguages) {
            try {
              const langMovies = await this.discoverMovies({
                with_original_language: lang,
                sort_by: 'popularity.desc', // Current popularity
                'primary_release_date.gte': '2022-01-01', // Recent movies for current relevance
                'vote_count.gte': 20, // Lower threshold for newer movies
                page: 1
              });
              supplementMovies = [...supplementMovies, ...langMovies];
            } catch (error) {
              console.log(`Failed to get ${lang} current popular movies:`, error.message);
            }
          }
          
          // Remove duplicates and add to existing movies
          const existingIds = new Set(movies.map(m => m.id));
          const uniqueSupplementMovies = supplementMovies.filter(m => !existingIds.has(m.id));
          movies = [...movies, ...uniqueSupplementMovies];
        }
      } else if (region === 'foreign') {
        // Exclude all Indian languages for foreign movies
        const indianLanguages = ['hi', 'ta', 'te', 'bn', 'ml', 'kn', 'pa', 'gu', 'mr', 'or', 'as', 'ne'];
        movies = allPopularMovies.filter(movie => 
          !indianLanguages.includes(movie.original_language)
        );
      } else {
        // All movies - use global popular as-is
        movies = allPopularMovies;
      }

      const formattedMovies = movies.slice(0, limit).map(movie => ({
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
        adult: movie.adult,
        original_language: movie.original_language,
        source: 'TMDB'
      }));

      console.log(`✅ Successfully fetched ${formattedMovies.length} ${region} popular movies from TMDB`);
      return formattedMovies;
    } catch (error) {
      console.error(`Error fetching ${region} popular movies from TMDB:`, error.message);
      return [];
    }
  }
}

module.exports = new TMDBService();
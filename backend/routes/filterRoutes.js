const express = require('express');
const Movie = require('../models/Movie');
const TMDBService = require('../services/tmdbService');
const router = express.Router();

// Get available filter options
router.get('/filter-options', async (req, res) => {
  try {
    // Get available languages from database
    const dbLanguages = await Movie.distinct('original_language');
    
    // Get available years from database
    const dbYears = await Movie.distinct('year');
    const yearRange = {
      min: Math.min(...dbYears.filter(y => y && y > 1900)),
      max: Math.max(...dbYears.filter(y => y && y < 2030))
    };
    
    // Get available ratings from database
    const dbRatings = await Movie.distinct('mpaa_rating');
    
    // Get genres from TMDB
    const tmdbGenres = await TMDBService.getGenres();
    
    const filterOptions = {
      moods: [
        { value: '', label: 'Any mood' },
        { value: 'uplifting', label: 'Uplifting & Inspirational' },
        { value: 'intense', label: 'Intense & Thrilling' },
        { value: 'thoughtful', label: 'Thoughtful & Deep' },
        { value: 'light', label: 'Light & Entertaining' },
        { value: 'dark', label: 'Dark & Serious' },
        { value: 'romantic', label: 'Romantic & Heartwarming' },
        { value: 'adventurous', label: 'Adventurous & Exciting' }
      ],
      
      eras: [
        { value: '', label: 'Any era' },
        { value: 'classic', label: 'Classic Cinema (1930-1979)' },
        { value: 'golden', label: 'Golden Age (1980-1999)' },
        { value: 'modern', label: 'Modern Era (2000-2009)' },
        { value: 'contemporary', label: 'Contemporary (2010-2019)' },
        { value: 'recent', label: 'Latest Releases (2020+)' }
      ],
      
      contentRatings: [
        { value: '', label: 'Any rating' },
        { value: 'family', label: 'Family Friendly (G, PG)' },
        { value: 'teen', label: 'Teen Appropriate (PG-13)' },
        { value: 'mature', label: 'Mature Audiences (R)' },
        { value: 'adult', label: 'Adult Content (NC-17)' }
      ],
      
      discoveryStyles: [
        { value: '', label: 'Balanced Mix' },
        { value: 'mainstream', label: 'Popular Blockbusters' },
        { value: 'hidden', label: 'Hidden Gems & Indie Films' },
        { value: 'critically_acclaimed', label: 'Critically Acclaimed' },
        { value: 'cult_classics', label: 'Cult Classics' }
      ],
      
      languages: [
        { value: '', label: 'Any Language' },
        { value: 'english', label: 'English' },
        { value: 'spanish', label: 'Spanish' },
        { value: 'french', label: 'French' },
        { value: 'german', label: 'German' },
        { value: 'italian', label: 'Italian' },
        { value: 'japanese', label: 'Japanese' },
        { value: 'korean', label: 'Korean' },
        { value: 'chinese', label: 'Chinese (Mandarin)' },
        { value: 'hindi', label: 'Hindi' },
        { value: 'arabic', label: 'Arabic' },
        { value: 'russian', label: 'Russian' },
        { value: 'portuguese', label: 'Portuguese' },
        { value: 'dutch', label: 'Dutch' },
        { value: 'swedish', label: 'Swedish' },
        { value: 'norwegian', label: 'Norwegian' },
        { value: 'danish', label: 'Danish' },
        { value: 'other', label: 'Other Languages' }
      ],
      
      regions: [
        { value: '', label: 'Any Region' },
        { value: 'north_america', label: 'North America (US/Canada)' },
        { value: 'europe', label: 'Europe' },
        { value: 'asia', label: 'Asia' },
        { value: 'latin_america', label: 'Latin America' },
        { value: 'middle_east', label: 'Middle East' },
        { value: 'africa', label: 'Africa' },
        { value: 'oceania', label: 'Oceania (Australia/NZ)' },
        { value: 'uk', label: 'United Kingdom' },
        { value: 'france', label: 'France' },
        { value: 'germany', label: 'Germany' },
        { value: 'italy', label: 'Italy' },
        { value: 'spain', label: 'Spain' },
        { value: 'japan', label: 'Japan' },
        { value: 'south_korea', label: 'South Korea' },
        { value: 'china', label: 'China' },
        { value: 'india', label: 'India' },
        { value: 'bollywood', label: 'Bollywood' },
        { value: 'nordic', label: 'Nordic Countries' },
        { value: 'eastern_europe', label: 'Eastern Europe' }
      ],
      
      // Dynamic data from database
      availableLanguages: dbLanguages.filter(lang => lang).map(lang => ({
        code: lang,
        name: getLanguageName(lang),
        count: 0 // Could be populated with counts if needed
      })),
      
      availableRatings: dbRatings.filter(rating => rating).map(rating => ({
        rating: rating,
        count: 0 // Could be populated with counts if needed
      })),
      
      yearRange: yearRange,
      
      genres: tmdbGenres.map(genre => ({
        id: genre.id,
        name: genre.name
      }))
    };

    res.json({
      success: true,
      filterOptions
    });

  } catch (error) {
    console.error('Error getting filter options:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get filter options'
    });
  }
});

// Helper function to get language name
function getLanguageName(code) {
  const languageMap = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'it': 'Italian',
    'ja': 'Japanese',
    'ko': 'Korean',
    'zh': 'Chinese',
    'hi': 'Hindi',
    'ar': 'Arabic',
    'ru': 'Russian',
    'pt': 'Portuguese',
    'nl': 'Dutch',
    'sv': 'Swedish',
    'no': 'Norwegian',
    'da': 'Danish',
    'th': 'Thai',
    'vi': 'Vietnamese',
    'id': 'Indonesian',
    'tr': 'Turkish',
    'pl': 'Polish',
    'fi': 'Finnish',
    'is': 'Icelandic'
  };
  
  return languageMap[code] || code.toUpperCase();
}

module.exports = router;
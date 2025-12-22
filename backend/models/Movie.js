const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  overview: {
    type: String,
    required: true
  },
  poster: {
    type: String,
    default: null
  },
  genres: [{
    type: String
  }],
  original_language: {
    type: String,
    required: true
  },
  production_countries: [{
    type: String
  }],
  mpaa_rating: {
    type: String,
    default: 'Not Rated'
  },
  popularity: {
    type: Number,
    default: 0
  },
  vote_average: {
    type: Number,
    default: 0
  },
  runtime: {
    type: Number,
    default: 0
  },
  release_date: {
    type: Date
  },
  cast: [{
    type: String
  }],
  crew: [{
    type: String
  }],
  keywords: [{
    type: String
  }],
  canRecommend: {
    type: Boolean,
    default: true
  },
  displayText: {
    type: String
  },
  source: {
    type: String,
    default: 'Database'
  }
}, {
  timestamps: true
});

// Create indexes for better query performance
movieSchema.index({ title: 'text', overview: 'text' });
movieSchema.index({ original_language: 1 });
movieSchema.index({ production_countries: 1 });
movieSchema.index({ genres: 1 });
movieSchema.index({ year: 1 });
movieSchema.index({ vote_average: 1 });
movieSchema.index({ popularity: 1 });

module.exports = mongoose.model('Movie', movieSchema);
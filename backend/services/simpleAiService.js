const axios = require('axios');

class SimpleAIService {
  constructor() {
    this.baseUrl = 'https://api-inference.huggingface.co/models';
    this.model = 'sentence-transformers/all-MiniLM-L6-v2';
    console.log('🤖 Simple AI Service initialized');
  }

  // Simple text preprocessing
  preprocessPlotText(text) {
    if (!text) return '';
    
    // Remove character names and proper nouns to focus on plot
    return text
      .toLowerCase()
      .replace(/\b[A-Z][a-z]+\b/g, '[character]') // Replace names with placeholder
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 400); // Limit length
  }

  // Simple cosine similarity calculation
  cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    if (normA === 0 || normB === 0) return 0;
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  // Generate simple embedding with retry logic
  async generatePlotEmbedding(text, retries = 2) {
    if (!text || text.trim().length === 0) return null;

    const processedText = this.preprocessPlotText(text);
    
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`🤖 Generating embedding (attempt ${attempt}/${retries})`);
        
        const response = await axios.post(
          `${this.baseUrl}/${this.model}`,
          { inputs: processedText },
          { 
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': 'MovieFlix-AI/1.0'
            },
            timeout: 30000
          }
        );
        
        if (response.data && Array.isArray(response.data)) {
          const embedding = Array.isArray(response.data[0]) ? response.data[0] : response.data;
          console.log(`✅ Generated embedding with ${embedding.length} dimensions`);
          return embedding;
        }
        
        return null;
      } catch (error) {
        console.warn(`❌ Embedding attempt ${attempt} failed:`, error.message);
        
        if (error.response?.status === 503 && attempt < retries) {
          console.log('⏳ Model loading, waiting 10 seconds...');
          await new Promise(resolve => setTimeout(resolve, 10000));
        } else if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }
    
    console.log('❌ All embedding attempts failed, using fallback');
    return this.generateFallbackEmbedding(text);
  }

  // Fallback embedding using simple text analysis
  generateFallbackEmbedding(text) {
    if (!text) return null;
    
    const words = text.toLowerCase().split(/\s+/);
    const embedding = new Array(384).fill(0); // Standard embedding size
    
    // Simple hash-based embedding
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      for (let j = 0; j < word.length; j++) {
        const charCode = word.charCodeAt(j);
        const index = (charCode + i + j) % embedding.length;
        embedding[index] += 1 / (words.length + 1);
      }
    }
    
    // Normalize
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    if (norm > 0) {
      for (let i = 0; i < embedding.length; i++) {
        embedding[i] /= norm;
      }
    }
    
    console.log('✅ Generated fallback embedding');
    return embedding;
  }

  // Simple theme extraction using keywords
  extractSimpleThemes(text) {
    const themes = [];
    const lowerText = text.toLowerCase();
    
    const themeKeywords = {
      'love and romance': ['love', 'romance', 'relationship', 'marry', 'heart'],
      'action and adventure': ['fight', 'battle', 'chase', 'escape', 'danger'],
      'mystery and suspense': ['mystery', 'secret', 'hidden', 'discover', 'reveal'],
      'family drama': ['family', 'father', 'mother', 'son', 'daughter', 'home'],
      'crime and justice': ['crime', 'police', 'detective', 'murder', 'justice'],
      'survival': ['survive', 'death', 'danger', 'escape', 'rescue'],
      'redemption': ['redemption', 'forgive', 'second chance', 'change'],
      'betrayal': ['betray', 'lie', 'deceive', 'trust', 'secret'],
      'coming of age': ['young', 'grow', 'learn', 'discover', 'mature'],
      'good vs evil': ['good', 'evil', 'hero', 'villain', 'fight']
    };
    
    for (const [theme, keywords] of Object.entries(themeKeywords)) {
      const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
      if (matches >= 2) {
        themes.push(theme);
      }
    }
    
    return themes.slice(0, 5);
  }

  // Generate simple recommendation reasons
  generateRecommendationReasons(targetMovie, recommendedMovie, similarity) {
    const reasons = [];
    
    const targetThemes = this.extractSimpleThemes(targetMovie.overview || '');
    const recThemes = this.extractSimpleThemes(recommendedMovie.overview || '');
    
    // Find common themes
    const commonThemes = targetThemes.filter(theme => recThemes.includes(theme));
    if (commonThemes.length > 0) {
      reasons.push(`Similar themes: ${commonThemes.slice(0, 2).join(', ')}`);
    }
    
    // Check ratings
    if (Math.abs((targetMovie.rating || 0) - (recommendedMovie.rating || 0)) < 1) {
      reasons.push('Similar audience ratings');
    }
    
    // Check years
    const yearDiff = Math.abs((targetMovie.year || 0) - (recommendedMovie.year || 0));
    if (yearDiff <= 5) {
      reasons.push('From similar time period');
    }
    
    // Plot similarity
    if (similarity > 0.7) {
      reasons.push('Very similar plot structure');
    } else if (similarity > 0.5) {
      reasons.push('Similar storytelling approach');
    } else {
      reasons.push('Comparable narrative elements');
    }
    
    return reasons.length > 0 ? reasons : ['Similar story elements'];
  }

  // Main recommendation function
  async getPlotBasedRecommendations(targetMovie, allMovies, limit = 12) {
    console.log(`🤖 Simple AI analysis for: ${targetMovie.movie_name}`);
    
    if (!targetMovie.overview || targetMovie.overview.length < 50) {
      console.log('❌ Insufficient plot description');
      return [];
    }

    // Generate embedding for target movie
    const targetEmbedding = await this.generatePlotEmbedding(targetMovie.overview);
    if (!targetEmbedding) {
      console.log('❌ Failed to generate target embedding');
      return [];
    }

    const similarities = [];
    const maxMovies = Math.min(allMovies.length, 100); // Limit for performance
    
    console.log(`🔍 Analyzing ${maxMovies} movies for similarity...`);

    for (let i = 0; i < maxMovies; i++) {
      const movie = allMovies[i];
      
      if (movie._id.toString() === targetMovie._id.toString()) continue;
      if (!movie.overview || movie.overview.length < 50) continue;

      try {
        // Generate embedding for comparison movie
        const movieEmbedding = await this.generatePlotEmbedding(movie.overview);
        if (!movieEmbedding) continue;

        // Calculate similarity
        const similarity = this.cosineSimilarity(targetEmbedding, movieEmbedding);
        
        if (similarity > 0.3) { // Threshold for relevance
          const reasons = this.generateRecommendationReasons(targetMovie, movie, similarity);
          
          similarities.push({
            movie,
            similarity: Math.round(similarity * 100) / 100,
            score: similarity * (movie.rating || 5) / 10, // Factor in rating
            reasons
          });
        }

        // Small delay to be respectful to free API
        if (i % 10 === 0) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }

      } catch (error) {
        console.error(`Failed to analyze ${movie.movie_name}:`, error.message);
        continue;
      }
    }

    console.log(`✅ Found ${similarities.length} similar movies`);

    return similarities
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}

module.exports = new SimpleAIService();
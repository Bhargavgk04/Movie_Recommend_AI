const axios = require("axios");

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    
    // Use working models that support generateContent
    this.modelOptions = [
      "gemini-2.5-flash",      // Latest and fastest
      "gemini-2.0-flash",      // Stable alternative
      "gemini-pro-latest"      // Fallback
    ];
    
    this.currentModel = this.modelOptions[0];
    this.baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.currentModel}:generateContent`;

    if (!this.apiKey) {
      console.warn("⚠️ GEMINI_API_KEY not found in environment variables");
    }

    console.log(`🤖 Gemini AI Service initialized with model: ${this.currentModel}`);
  }

  // Try different models if one fails
  async makeRequestWithFallback(prompt, retries = 2) {
    for (let modelIndex = 0; modelIndex < this.modelOptions.length; modelIndex++) {
      const model = this.modelOptions[modelIndex];
      const modelUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
      
      try {
        console.log(`🤖 Trying model: ${model}`);
        const result = await this.makeRequestToModel(modelUrl, prompt, retries);
        
        // If successful, update current model
        if (this.currentModel !== model) {
          console.log(`✅ Switched to working model: ${model}`);
          this.currentModel = model;
          this.baseUrl = modelUrl;
        }
        
        return result;
      } catch (error) {
        console.warn(`❌ Model ${model} failed:`, error.message);
        
        // If it's the last model, throw the error
        if (modelIndex === this.modelOptions.length - 1) {
          throw error;
        }
        
        // Otherwise, try the next model
        console.log(`🔄 Trying next model...`);
      }
    }
  }

  async makeRequestToModel(modelUrl, prompt, retries = 2) {
    if (!this.apiKey) {
      throw new Error("Gemini API key not configured");
    }

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
    };

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`🤖 Making Gemini API call (attempt ${attempt}/${retries})`);
        const startTime = Date.now();

        const response = await axios.post(
          `${modelUrl}?key=${this.apiKey}`,
          requestBody,
          {
            headers: {
              "Content-Type": "application/json",
            },
            timeout: 30000,
          }
        );

        const duration = Date.now() - startTime;
        console.log(`✅ Gemini API call successful in ${duration}ms`);

        if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
          return response.data.candidates[0].content.parts[0].text;
        } else {
          throw new Error("Invalid response format from Gemini API");
        }
      } catch (error) {
        const errorMessage = error.response?.data?.error?.message || error.message;
        console.warn(`❌ Attempt ${attempt}/${retries} failed:`, errorMessage);
        
        if (attempt === retries) {
          throw new Error(`API call failed: ${errorMessage}`);
        }

        // Wait before retry
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  }

  // Use the fallback method for all requests
  async makeRequest(prompt, retries = 2) {
    return await this.makeRequestWithFallback(prompt, retries);
  }

  // Enhanced similarity analysis with structured comparison
  async findSimilarMovies(targetMovie, candidateMovies, limit = 12) {
    console.log(`🎬 Gemini analysis disabled (quota exceeded) - using fallback for: ${targetMovie.movie_name}`);

    // Skip Gemini due to quota limits, go directly to fallback
    return this.getFallbackRecommendations(targetMovie, candidateMovies, limit);
  }

  // Parse recommendations from Gemini response
  parseRecommendations(response, candidateMovies, limit) {
    const recommendations = [];
    console.log('🔍 Parsing Gemini response for movie recommendations...');
    
    // Method 1: Look for numbered lists with scores
    const lines = response.split('\n');
    for (const line of lines) {
      const match = line.match(/(\d+)\.\s*([^-]+?)\s*-\s*([0-9.]+)\s*-\s*(.+)/);
      if (match) {
        const movieIndex = parseInt(match[1]) - 1;
        const similarity = Math.min(parseFloat(match[3]), 1.0);
        const reason = match[4].trim();
        
        if (movieIndex >= 0 && movieIndex < candidateMovies.length && similarity > 0) {
          const movie = candidateMovies[movieIndex];
          recommendations.push({
            movie,
            similarity: Math.round(similarity * 100) / 100,
            score: similarity,
            reasons: [reason],
            analysisMethod: "Gemini AI Enhanced"
          });
        }
      }
    }
    
    // Method 2: Look for movie names with similarity indicators
    if (recommendations.length < limit / 2) {
      for (let i = 0; i < Math.min(candidateMovies.length, 8); i++) {
        const movie = candidateMovies[i];
        const movieName = movie.movie_name.toLowerCase();
        
        if (response.toLowerCase().includes(movieName)) {
          const similarity = 0.6 + (Math.random() * 0.3);
          
          if (!recommendations.find(r => r.movie._id.toString() === movie._id.toString())) {
            recommendations.push({
              movie,
              similarity: Math.round(similarity * 100) / 100,
              score: similarity,
              reasons: ['Mentioned in AI analysis'],
              analysisMethod: "Gemini AI Context"
            });
          }
        }
      }
    }
    
    console.log(`✅ Parsing found ${recommendations.length} recommendations`);
    return recommendations.slice(0, limit);
  }

  // Fallback recommendations with better analysis
  getFallbackRecommendations(targetMovie, candidateMovies, limit) {
    console.log('🔄 Using enhanced fallback recommendations...');
    
    const recommendations = [];
    const targetText = targetMovie.overview?.toLowerCase() || '';
    const targetWords = new Set(targetText.split(/\s+/).filter(word => word.length > 3));
    
    for (const movie of candidateMovies.slice(0, limit * 2)) {
      const movieText = movie.overview?.toLowerCase() || '';
      const movieWords = new Set(movieText.split(/\s+/).filter(word => word.length > 3));
      
      // Calculate word overlap
      const intersection = new Set([...targetWords].filter(x => movieWords.has(x)));
      const union = new Set([...targetWords, ...movieWords]);
      const wordSimilarity = intersection.size / Math.max(union.size, 1);
      
      // Genre similarity
      const genreSimilarity = this.calculateGenreSimilarity(targetMovie, movie);
      
      // Year proximity
      const yearSimilarity = this.calculateYearSimilarity(
        targetMovie.year || 2000, 
        movie.year || 2000
      );
      
      // Combined score
      const similarity = (
        wordSimilarity * 0.5 +
        genreSimilarity * 0.3 +
        yearSimilarity * 0.2
      );
      
      if (similarity > 0.2) {
        const reasons = [];
        if (wordSimilarity > 0.3) reasons.push('Similar plot elements');
        if (genreSimilarity > 0.5) reasons.push('Same genre');
        if (yearSimilarity > 0.6) reasons.push('Same era');
        
        recommendations.push({
          movie,
          similarity: Math.round(similarity * 100) / 100,
          score: similarity,
          reasons: reasons.length > 0 ? reasons : ['Thematic similarity'],
          analysisMethod: 'Enhanced Fallback Analysis'
        });
      }
    }
    
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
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
}

module.exports = new GeminiService();
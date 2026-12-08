const axios = require('axios');

async function testAIRecommender(movieName) {
  const baseURL = 'http://127.0.0.1:5000/api';
  
  try {
    console.log('🧪 Testing Reasoning-First AI Recommender Backend...');
    console.log('--------------------------------------------------');

    const testCase = {
      movieName: movieName,
      movieId: "test_id",
      overview: "A movie overview for testing.",
      limit: 12,
      customization: {
        mood: "", 
        specialPreferences: "action, sci-fi",
        talent: process.argv[3] || "",
        remakeStrategy: process.argv[4] || "all"
      }
    };

    console.log(`🎬 Requesting recommendations for: "${testCase.movieName}"`);
    console.log(`🔍 Customization: ${JSON.stringify(testCase.customization)}`);

    const response = await axios.post(`${baseURL}/ai-recommender`, testCase);
    
    if (response.data.success) {
      const { targetMovie, recommendations, metadata } = response.data;
      
      console.log(`\n✅ Success! Target Movie: ${targetMovie.title}`);
      console.log(`📊 Candidates Found (Raw Pool): ${metadata.candidateMoviesFound}`);
      console.log(`🎯 Movies Processed for Similarity: ${metadata.filteredMoviesAnalyzed}`);
      console.log(`🏆 Recommendations Returned: ${recommendations.length}`);
      
      console.log('\n🔝 Top 5 Candidates (for Frontend Grok to Rank):');
      recommendations.slice(0, 5).forEach((rec, i) => {
        console.log(`${i+1}. ${rec.movie.title} (${rec.movie.year}) - Similarity: ${(rec.similarity * 100).toFixed(1)}%`);
        console.log(`   ID: ${rec.movie.id}`);
      });

      console.log('\n🛠️ Analysis Method:', metadata.aiModel);
      console.log('⏱️ Time Taken:', metadata.analysisTime);
      
      if (recommendations.length > 20) {
        console.log(`\n✅ Correct: Backend returned ${recommendations.length} movies (Pool > 20) for frontend ranking.`);
      } else {
        console.log(`\n⚠️ Note: Backend returned ${recommendations.length} movies. The frontend usually expects ~30 for deep ranking.`);
      }

      console.log('\n✨ Backend Verification Passed!');
    } else {
      console.error('❌ Backend returned success: false');
    }
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

const movieName = process.argv[2] || "The Matrix";
testAIRecommender(movieName);

const axios = require('axios');

async function testEndpoints() {
  const baseURL = 'http://127.0.0.1:5000/api';
  
  try {
    console.log('🧪 Testing New Discovery Endpoints...\n');

    // 1. Trending (Day window)
    console.log('📈 Testing /movies/trending?timeWindow=day');
    const trending = await axios.get(`${baseURL}/movies/trending?timeWindow=day&limit=3`);
    console.log(`✅ Trending count: ${trending.data.data.length}`);
    if (trending.data.data.length > 0) {
      console.log(`First trending: ${trending.data.data[0].movie_name}`);
    }

    // 2. Recent (Now Playing)
    console.log('\n🎬 Testing /movies/recent');
    const recent = await axios.get(`${baseURL}/movies/recent?limit=3`);
    console.log(`✅ Recent count: ${recent.data.data.length}`);
    if (recent.data.data.length > 0) {
      console.log(`First recent: ${recent.data.data[0].movie_name} (${recent.data.data[0].release_date})`);
    }

    // 3. Upcoming
    console.log('\n🚀 Testing /movies/upcoming');
    const upcoming = await axios.get(`${baseURL}/movies/upcoming?limit=3`);
    console.log(`✅ Upcoming count: ${upcoming.data.data.length}`);
    if (upcoming.data.data.length > 0) {
      console.log(`First upcoming: ${upcoming.data.data[0].movie_name} (${upcoming.data.data[0].release_date})`);
    }

    console.log('\n✨ All tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

testEndpoints();

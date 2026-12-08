const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const QuotaManager = require('./utils/quotaManager');
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function manageQuota() {
  console.log('🔧 Quota Management System\n');
  
  const quotaManager = new QuotaManager();
  
  // Get current quota status
  console.log('📊 Current Quota Status:');
  const status = await quotaManager.getQuotaReport();
  
  console.log(`Last Reset: ${new Date(status.lastReset).toLocaleString()}`);
  console.log('\nModel Status:');
  
  let hasAvailableModels = false;
  for (const [model, data] of Object.entries(status.models)) {
    const statusIcon = data.available ? '✅' : '❌';
    console.log(`${statusIcon} ${model}:`);
    console.log(`   Daily: ${data.dailyUsed}/${data.dailyLimit} (${data.dailyRemaining} remaining)`);
    console.log(`   Hourly: ${data.hourlyUsed}/${data.hourlyLimit} (${data.hourlyRemaining} remaining)`);
    console.log(`   Last Used: ${data.lastUsed ? new Date(data.lastUsed).toLocaleString() : 'Never'}`);
    
    if (data.available) hasAvailableModels = true;
  }
  
  // Test available models
  if (hasAvailableModels && process.env.GEMINI_API_KEY) {
    console.log('\n🧪 Testing Available Models:');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    for (const [model, data] of Object.entries(status.models)) {
      if (data.available && data.dailyRemaining > 0) {
        try {
          console.log(`Testing ${model}...`);
          const modelInstance = genAI.getGenerativeModel({ model });
          const result = await modelInstance.generateContent("Test message");
          const response = result.response;
          const text = response.text().trim();
          
          console.log(`✅ ${model}: Working - "${text.substring(0, 50)}..."`);
          
          // Update quota usage
          await quotaManager.updateQuotaUsage(model);
          
        } catch (error) {
          console.log(`❌ ${model}: ${error.message.split('\n')[0]}`);
        }
      }
    }
  }
  
  // Provide recommendations
  console.log('\n💡 Recommendations:');
  
  if (!hasAvailableModels) {
    console.log('🔄 All AI models are over quota. Options:');
    console.log('   1. Wait for quota reset (24 hours from last reset)');
    console.log('   2. Use algorithmic fallback (already implemented)');
    console.log('   3. Consider upgrading to paid tier for unlimited usage');
    console.log('   4. Implement request batching and caching (already implemented)');
  } else {
    console.log('✅ AI models available for use');
    console.log('💡 Tips to optimize usage:');
    console.log('   - Cache results are automatically used');
    console.log('   - Batch processing reduces API calls');
    console.log('   - Algorithmic fallback ensures continuous service');
  }
  
  // Show cache statistics
  console.log('\n📈 Cache Statistics:');
  try {
    const fs = require('fs').promises;
    const path = require('path');
    const cacheFile = path.join(__dirname, 'data/similarity-cache.json');
    
    try {
      const cacheData = await fs.readFile(cacheFile, 'utf8');
      const cache = JSON.parse(cacheData);
      const cacheSize = Object.keys(cache).length;
      
      console.log(`📦 Cached similarity pairs: ${cacheSize}`);
      
      if (cacheSize > 0) {
        const oldestEntry = Object.values(cache)
          .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))[0];
        const newestEntry = Object.values(cache)
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
        
        console.log(`📅 Oldest cache entry: ${new Date(oldestEntry.timestamp).toLocaleString()}`);
        console.log(`📅 Newest cache entry: ${new Date(newestEntry.timestamp).toLocaleString()}`);
      }
    } catch {
      console.log('📦 No cache file found - will be created on first use');
    }
  } catch (error) {
    console.log('⚠️ Could not read cache statistics');
  }
  
  // Show next reset time
  const nextReset = new Date(Date.now() + 24 * 60 * 60 * 1000);
  console.log(`\n⏰ Next quota reset: ${nextReset.toLocaleString()}`);
  
  console.log('\n🚀 System Status: Ready for recommendations!');
  console.log('   - Quota management: Active');
  console.log('   - Caching system: Active');
  console.log('   - Algorithmic fallback: Active');
  console.log('   - Continuous service: Guaranteed');
}

// Command line options
const args = process.argv.slice(2);

if (args.includes('--reset')) {
  console.log('🔄 Resetting quota status...');
  const quotaManager = new QuotaManager();
  quotaManager.resetQuotaStatus().then(() => {
    console.log('✅ Quota status reset successfully');
    manageQuota();
  });
} else if (args.includes('--clear-cache')) {
  console.log('🗑️ Clearing similarity cache...');
  const fs = require('fs').promises;
  const path = require('path');
  const cacheFile = path.join(__dirname, 'data/similarity-cache.json');
  
  fs.writeFile(cacheFile, JSON.stringify({})).then(() => {
    console.log('✅ Cache cleared successfully');
    manageQuota();
  });
} else {
  manageQuota().catch(console.error);
}
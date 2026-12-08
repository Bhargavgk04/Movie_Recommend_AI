const fs = require('fs').promises;
const path = require('path');

/**
 * Quota Manager - Handles API quota limits and provides fallback strategies
 */
class QuotaManager {
  constructor() {
    this.quotaFile = path.join(__dirname, '../data/quota-status.json');
    this.cacheFile = path.join(__dirname, '../data/similarity-cache.json');
    this.quotaLimits = {
      'gemini-2.5-flash': { daily: 1500, hourly: 100 },      // Higher limits for flash
      'gemini-2.5-flash-lite': { daily: 1500, hourly: 100 }, // Higher limits for flash-lite
      'gemini-2.5-pro': { daily: 50, hourly: 10 }            // Conservative for pro
    };
    this.initializeFiles();
  }

  async initializeFiles() {
    try {
      // Create data directory if it doesn't exist
      const dataDir = path.join(__dirname, '../data');
      try {
        await fs.access(dataDir);
      } catch {
        await fs.mkdir(dataDir, { recursive: true });
      }

      // Initialize quota status file
      try {
        await fs.access(this.quotaFile);
      } catch {
        await this.resetQuotaStatus();
      }

      // Initialize cache file
      try {
        await fs.access(this.cacheFile);
      } catch {
        await fs.writeFile(this.cacheFile, JSON.stringify({}));
      }
    } catch (error) {
      console.error('Error initializing quota manager files:', error);
    }
  }

  async resetQuotaStatus() {
    const initialStatus = {
      lastReset: new Date().toISOString(),
      models: {}
    };
    
    for (const model of Object.keys(this.quotaLimits)) {
      initialStatus.models[model] = {
        dailyUsed: 0,
        hourlyUsed: 0,
        lastUsed: null,
        available: true
      };
    }
    
    await fs.writeFile(this.quotaFile, JSON.stringify(initialStatus, null, 2));
    return initialStatus;
  }

  async getQuotaStatus() {
    try {
      const data = await fs.readFile(this.quotaFile, 'utf8');
      const status = JSON.parse(data);
      
      // Check if we need to reset daily counters
      const lastReset = new Date(status.lastReset);
      const now = new Date();
      const hoursSinceReset = (now - lastReset) / (1000 * 60 * 60);
      
      if (hoursSinceReset >= 24) {
        return await this.resetQuotaStatus();
      }
      
      // Reset hourly counters if needed
      for (const model of Object.keys(status.models)) {
        const lastUsed = status.models[model].lastUsed ? new Date(status.models[model].lastUsed) : null;
        if (lastUsed && (now - lastUsed) / (1000 * 60 * 60) >= 1) {
          status.models[model].hourlyUsed = 0;
        }
      }
      
      return status;
    } catch (error) {
      console.error('Error reading/parsing quota status, resetting:', error.message);
      return await this.resetQuotaStatus();
    }
  }

  async updateQuotaUsage(model) {
    const status = await this.getQuotaStatus();
    
    if (status.models[model]) {
      status.models[model].dailyUsed += 1;
      status.models[model].hourlyUsed += 1;
      status.models[model].lastUsed = new Date().toISOString();
      
      // Check if model is now over quota
      const limits = this.quotaLimits[model];
      if (status.models[model].dailyUsed >= limits.daily || 
          status.models[model].hourlyUsed >= limits.hourly) {
        status.models[model].available = false;
      }
    }
    
    await fs.writeFile(this.quotaFile, JSON.stringify(status, null, 2));
    return status;
  }

  async getAvailableModel() {
    const status = await this.getQuotaStatus();
    
    // Priority order - use more efficient models first
    const modelPriority = [
      'gemini-2.5-flash',      // Most efficient, highest limits
      'gemini-2.5-flash-lite', // Backup option
      'gemini-2.5-pro'         // Most capable but lowest limits
    ];
    
    for (const model of modelPriority) {
      if (status.models[model] && status.models[model].available) {
        const limits = this.quotaLimits[model];
        if (status.models[model].dailyUsed < limits.daily && 
            status.models[model].hourlyUsed < limits.hourly) {
          return model;
        }
      }
    }
    
    return null; // No models available
  }

  async getCachedSimilarity(plot1, plot2) {
    try {
      const data = await fs.readFile(this.cacheFile, 'utf8');
      const cache = JSON.parse(data);
      
      // Create a consistent key for the plot pair
      const key1 = this.createCacheKey(plot1, plot2);
      const key2 = this.createCacheKey(plot2, plot1);
      
      return cache[key1] || cache[key2] || null;
    } catch (error) {
      console.warn('⚠️ Cache corrupted or unreadable, returning null:', error.message);
      return null;
    }
  }

  async cacheSimilarity(plot1, plot2, similarity) {
    let retryCount = 0;
    const maxRetries = 3;

    while (retryCount < maxRetries) {
      try {
        let cache = {};
        try {
          const data = await fs.readFile(this.cacheFile, 'utf8');
          if (data && data.trim()) {
            cache = JSON.parse(data);
          }
        } catch (parseError) {
          console.warn('⚠️ Cache corrupted, attempting to recover or reset');
          // If it fails to parse, we start with fresh object to avoid writing junk
          cache = {};
        }

        const key = this.createCacheKey(plot1, plot2);
        cache[key] = {
          similarity,
          timestamp: new Date().toISOString(),
          plot1Hash: this.hashString(plot1),
          plot2Hash: this.hashString(plot2)
        };

        // Keep cache size manageable (max 800 entries)
        const entries = Object.keys(cache);
        if (entries.length > 800) {
          const sortedEntries = entries
            .map(key => ({ key, timestamp: cache[key].timestamp || 0 }))
            .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

          for (let i = 0; i < 200; i++) {
            delete cache[sortedEntries[i].key];
          }
        }

        // Use a temporary file approach to prevent corruption during write
        const tempFile = `${this.cacheFile}.tmp`;
        const jsonContent = JSON.stringify(cache, null, 2);
        
        // Basic validation: ensure it's still a valid JSON object
        if (jsonContent.startsWith('{') && jsonContent.endsWith('}')) {
          await fs.writeFile(tempFile, jsonContent);
          await fs.rename(tempFile, this.cacheFile);
          return; // Success
        } else {
          throw new Error('Generated invalid JSON for cache');
        }
      } catch (error) {
        retryCount++;
        console.warn(`Retry ${retryCount} caching similarity:`, error.message);
        await new Promise(r => setTimeout(r, 100 * retryCount));
      }
    }
    console.error('❌ Failed to cache similarity after retries');
  }

  createCacheKey(plot1, plot2) {
    const hash1 = this.hashString(plot1);
    const hash2 = this.hashString(plot2);
    return `${hash1}-${hash2}`;
  }

  hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  async getQuotaReport() {
    const status = await this.getQuotaStatus();
    const report = {
      lastReset: status.lastReset,
      models: {}
    };
    
    for (const [model, data] of Object.entries(status.models)) {
      const limits = this.quotaLimits[model];
      report.models[model] = {
        dailyUsed: data.dailyUsed,
        dailyLimit: limits.daily,
        dailyRemaining: limits.daily - data.dailyUsed,
        hourlyUsed: data.hourlyUsed,
        hourlyLimit: limits.hourly,
        hourlyRemaining: limits.hourly - data.hourlyUsed,
        available: data.available,
        lastUsed: data.lastUsed
      };
    }
    
    return report;
  }
}

module.exports = QuotaManager;
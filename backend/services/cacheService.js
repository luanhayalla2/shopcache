const redis = require('../config/redis');

// In-memory fallback if Redis is down
const memoryCache = new Map();

const cacheService = {
  async get(key) {
    try {
      const data = await redis.get(key);
      if (data) return JSON.parse(data);
    } catch (err) {
      console.warn('Redis GET failed, using memory fallback');
      const item = memoryCache.get(key);
      if (item && item.expiry > Date.now()) {
        return item.value;
      }
      if (item) memoryCache.delete(key);
    }
    return null;
  },

  async set(key, value, ttlSeconds = 60) {
    try {
      await redis.setex(key, ttlSeconds, JSON.stringify(value));
    } catch (err) {
      console.warn('Redis SET failed, using memory fallback');
      memoryCache.set(key, {
        value,
        expiry: Date.now() + (ttlSeconds * 1000)
      });
    }
  },

  async del(key) {
    try {
      await redis.del(key);
    } catch (err) {
      console.warn('Redis DEL failed, using memory fallback');
      memoryCache.delete(key);
    }
  }
};

module.exports = cacheService;

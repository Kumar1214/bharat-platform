import redisClient from '../config/redis';
import logger from '../config/logger';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  prefix?: string; // Key prefix
}

export class CacheService {
  private defaultTtl: number = 300; // 5 minutes default
  private prefix: string = 'cache';

  /**
   * Get a value from cache
   * @param key Cache key
   * @returns Cached value or null if not found
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const cachedValue = await redisClient.get(this.getKey(key));
      if (cachedValue) {
        logger.debug(`Cache HIT for key: ${key}`);
        return JSON.parse(cachedValue);
      }
      logger.debug(`Cache MISS for key: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache GET error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set a value in cache
   * @param key Cache key
   * @param value Value to cache
   * @param options Cache options
   */
  async set<T>(key: string, value: T, options?: CacheOptions): Promise<boolean> {
    try {
      const ttl = options?.ttl || this.defaultTtl;
      const prefixedKey = this.getKey(key);
      
      await redisClient.setex(prefixedKey, ttl, JSON.stringify(value));
      logger.debug(`Cached value for key: ${key} with TTL: ${ttl}s`);
      return true;
    } catch (error) {
      logger.error(`Cache SET error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete a value from cache
   * @param key Cache key to delete
   */
  async del(key: string): Promise<boolean> {
    try {
      const deletedCount = await redisClient.del(this.getKey(key));
      logger.debug(`Deleted ${deletedCount} keys for: ${key}`);
      return deletedCount > 0;
    } catch (error) {
      logger.error(`Cache DELETE error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Clear all cache entries with a specific prefix
   * @param prefix Prefix to clear (optional, defaults to instance prefix)
   */
  async clearPrefix(prefix?: string): Promise<boolean> {
    try {
      const searchPrefix = prefix || this.prefix;
      const keys = await redisClient.keys(`${searchPrefix}:*`);
      
      if (keys.length > 0) {
        await redisClient.del(...keys);
        logger.info(`Cleared ${keys.length} cache entries with prefix: ${searchPrefix}`);
      }
      return true;
    } catch (error) {
      logger.error(`Cache CLEAR PREFIX error for prefix ${prefix}:`, error);
      return false;
    }
  }

  /**
   * Invalidate cache based on pattern
   * @param pattern Pattern to match (e.g., 'products:*', 'user:123:*')
   */
  async invalidate(pattern: string): Promise<boolean> {
    try {
      const keys = await redisClient.keys(pattern);
      
      if (keys.length > 0) {
        await redisClient.del(...keys);
        logger.info(`Invalidated ${keys.length} cache entries matching pattern: ${pattern}`);
      }
      return true;
    } catch (error) {
      logger.error(`Cache INVALIDATE error for pattern ${pattern}:`, error);
      return false;
    }
  }

  /**
   * Generate a cache key with prefix
   * @param key Base key
   * @returns Prefixed key
   */
  private getKey(key: string): string {
    return `${this.prefix}:${key}`;
  }

  /**
   * Set default TTL for this instance
   * @param ttl Time to live in seconds
   */
  setDefaultTtl(ttl: number): void {
    this.defaultTtl = ttl;
  }

  /**
   * Set prefix for this instance
   * @param prefix Key prefix
   */
  setPrefix(prefix: string): void {
    this.prefix = prefix;
  }
}

// Export a singleton instance
export const cacheService = new CacheService();

export default cacheService;
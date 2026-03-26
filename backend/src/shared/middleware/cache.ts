import { Request, Response, NextFunction } from 'express';
import { cacheService } from '../utils/cache';

export interface CacheMiddlewareOptions {
  ttl?: number;
  key?: string;
  excludeQueryParams?: string[]; // Query params to exclude from cache key
}

/**
 * Middleware to cache API responses
 * @param options Cache options
 */
export const cacheMiddleware = (options: CacheMiddlewareOptions = {}) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void | Response> => {
    // Generate cache key based on route and query params
    const cacheKey = options.key || generateCacheKey(req, options.excludeQueryParams || []);

    // Try to get from cache
    const cachedResponse = await cacheService.get<any>(cacheKey);

    if (cachedResponse) {
      // Send cached response
      res.set('X-Cache', 'HIT');
      return res.status(cachedResponse.statusCode).json(cachedResponse.body);
    }

    // Override res.json to capture response data
    const originalJson = res.json;
    res.json = function (data: any) {
      // Cache the response
      cacheService.set(cacheKey, {
        statusCode: res.statusCode,
        body: data
      }, { ttl: options.ttl || 300 }); // Default 5 minutes

      res.set('X-Cache', 'MISS');
      return originalJson.call(this, data);
    };

    next();
  };
};

/**
 * Generate a cache key from request
 * @param req Express request object
 * @param excludeQueryParams Query params to exclude from key
 */
const generateCacheKey = (req: Request, excludeQueryParams: string[] = []): string => {
  const { originalUrl, method } = req;

  // Parse URL to separate path and query
  const urlParts = originalUrl.split('?');
  const path = urlParts[0];
  const queryString = urlParts[1] || '';

  // Process query parameters, excluding specified ones
  const queryParams = new URLSearchParams(queryString);
  excludeQueryParams.forEach(param => queryParams.delete(param));

  // Sort parameters for consistent key generation
  const sortedQuery = Array.from(queryParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  // Create key from method, path, and sorted query
  let key = `${method}:${path}`;
  if (sortedQuery) {
    key += `?${sortedQuery}`;
  }

  // Replace problematic characters for Redis
  return key.replace(/[^\w\-_.~]/g, '_');
};

/**
 * Helper to clear cache for a specific route
 * @param req Express request object
 * @param excludeQueryParams Query params to exclude from key
 */
export const clearRouteCache = async (req: Request, excludeQueryParams: string[] = []): Promise<boolean> => {
  const cacheKey = generateCacheKey(req, excludeQueryParams);
  return await cacheService.del(cacheKey);
};

/**
 * Helper to clear cache by pattern
 * @param pattern Pattern to match (e.g., 'GET:/api/products*', 'GET:/api/users:*')
 */
export const clearCacheByPattern = async (pattern: string): Promise<boolean> => {
  return await cacheService.invalidate(pattern);
};
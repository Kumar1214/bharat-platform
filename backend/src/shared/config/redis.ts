import Redis from 'ioredis';
import dotenv from 'dotenv';
dotenv.config();

class RedisMock {
    private data: Map<string, any>;

    constructor() {
        this.data = new Map();
        console.log('[Redis] ⚠️ Using In-Memory Mock (No Redis Server detected)');
    }
    async get(key: string) { return this.data.get(key); }
    async set(key: string, val: any) { this.data.set(key, val); return 'OK'; }
    async setex(key: string, _seconds: number, val: any) { this.data.set(key, val); return 'OK'; }
    async del(...keys: string[]) {
        let count = 0;
        keys.forEach(k => {
            if (this.data.delete(k)) count++;
        });
        return count;
    }
    async keys(_pattern: string) { return Array.from(this.data.keys()); } // Simple mock, ignores pattern logic
    async hget(_key: string, _field: string) { return null; }
    async hset(_key: string, _field: string, _val: any) { return 1; }
    on(event: string, callback: (..._args: any[]) => void) {
        // simulate connection success to prevent crash
        if (event === 'connect') callback();
        if (event === 'ready') callback();
        return this;
    }
    quit() { }
    disconnect() { }
}

let redisClient: any; // Type as 'any' or 'Redis' to avoid strict checks on the Mock variance

// Only use real Redis if explicitly configured in ENV
if (process.env.REDIS_HOST && process.env.REDIS_HOST !== '127.0.0.1') {
    redisClient = new Redis({
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT || '6379'),
        maxRetriesPerRequest: 1, // Fail fast
        retryStrategy: (times) => {
            if (times > 3) {
                console.log('[Redis] ❌ Connection failed. Switching to Mock.');
                return null; // Stop retrying
            }
            return 200;
        }
    });

    redisClient.on('error', (err: any) => {
        console.warn('[Redis] Connection Error (Non-fatal):', err.message);
    });

} else {
    // Default to Mock for cPanel/Shared Hosting without Redis
    redisClient = new RedisMock();
}

export default redisClient;

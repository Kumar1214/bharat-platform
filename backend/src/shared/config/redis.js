const Redis = require('ioredis');
require('dotenv').config();

class RedisMock {
    constructor() {
        this.data = new Map();
        console.log('[Redis] ⚠️ Using In-Memory Mock (No Redis Server detected)');
    }
    async get(key) { return this.data.get(key) || null; }
    async set(key, val) { this.data.set(key, val); return 'OK'; }
    async setex(key, seconds, val) { this.data.set(key, val); return 'OK'; }
    async del(...keys) {
        let count = 0;
        keys.forEach(k => {
            if (this.data.delete(k)) count++;
        });
        return count;
    }
    async incr(key) {
        let val = parseInt(this.data.get(key) || '0');
        val++;
        this.data.set(key, val.toString());
        return val;
    }
    async expire(key, seconds) { return 1; }
    async ttl(key) { return 3600; }
    async keys(pattern) { return Array.from(this.data.keys()); }
    async hget(key, field) { return null; }
    async hset(key, field, val) { return 1; }
    async call(command, ...args) {
        console.log(`[RedisMock] Executing: ${command}`, args);
        if (command.toLowerCase() === 'set') return this.set(args[0], args[1]);
        if (command.toLowerCase() === 'get') return this.get(args[0]);
        if (command.toLowerCase() === 'incr') return this.incr(args[0]);
        return 'OK';
    }
    on(event, callback) {
        if (event === 'connect' || event === 'ready') setTimeout(callback, 50);
        return this;
    }
    quit() { }
    disconnect() { }
}

let redisClient;

// Support both REDIS_HOST (standalone) and REDIS_URL (Docker/composed)
const hasRedisConfig = process.env.REDIS_HOST || process.env.REDIS_URL;

if (hasRedisConfig) {
    const redisOptions = process.env.REDIS_URL 
        ? { url: process.env.REDIS_URL }
        : {
            host: process.env.REDIS_HOST,
            port: parseInt(process.env.REDIS_PORT || '6379')
          };
    
    redisClient = new Redis({
        ...redisOptions,
        maxRetriesPerRequest: 1,
        retryStrategy: (times) => {
            if (times > 3) {
                console.log('[Redis] ❌ Connection failed. Switching to Mock.');
                return null;
            }
            return 200;
        }
    });

    redisClient.on('error', (err) => {
        console.warn('[Redis] Connection Error (Non-fatal):', err.message);
    });
} else {
    redisClient = new RedisMock();
}

module.exports = redisClient;

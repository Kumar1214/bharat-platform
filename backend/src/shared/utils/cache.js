const cache = new Map();

/**
 * Get value from cache
 * @param {string} key
 * @returns {any|null}
 */
const get = (key) => {
    const item = cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expiry) {
        cache.delete(key);
        return null;
    }

    return item.value;
};

/**
 * Set value in cache
 * @param {string} key
 * @param {any} value
 * @param {number} ttlSeconds
 */
const set = (key, value, ttlSeconds = 300) => {
    const expiry = Date.now() + (ttlSeconds * 1000);
    cache.set(key, { value, expiry });
};

/**
 * Clear cache (useful for testing)
 */
const clear = () => {
    cache.clear();
};

module.exports = { get, set, clear };

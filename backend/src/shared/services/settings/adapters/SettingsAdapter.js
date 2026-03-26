class SettingsAdapter {
    /**
     * Retrieve settings for a designated category/scope
     * @param {string} category 
     * @returns {Promise<Object|null>}
     */
    async get(category) {
        throw new Error('Method get() must be implemented');
    }

    /**
     * Save settings for a category
     * @param {string} category 
     * @param {Object} payload 
     * @returns {Promise<Object>}
     */
    async set(category, payload) {
        throw new Error('Method set() must be implemented');
    }
}

module.exports = SettingsAdapter;

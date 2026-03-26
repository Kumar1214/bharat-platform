import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://api.bharatworld.org/api';

const SentinelService = {
    // Fetch latest alerts from backend
    getAlerts: async () => {
        try {
            const response = await axios.get(`${API_URL}/v1/admin/sentinel/alerts`, {
                withCredentials: true
            });
            return response.data.data;
        } catch (error) {
            console.error('Failed to fetch Sentinel alerts:', error);
            return [];
        }
    },

    // Trigger a manual check
    runcheck: async () => {
        try {
            const response = await axios.post(`${API_URL}/v1/admin/sentinel/run`, {}, {
                withCredentials: true
            });
            return response.data.data;
        } catch (error) {
            console.error('Failed to run Sentinel check:', error);
            return null;
        }
    },

    // Unified error logging (Frontend -> Backend Sentinel Bridge)
    logEvent: async (type, message, stack = 'No stack', component = 'Frontend') => {
        console.log(`[Sentinel Frontend] ${type}: ${message}`);

        try {
            // Security is handled by HttpOnly cookies (withCredentials: true)
            await axios.post(`${API_URL}/v1/system/sentinel/log`, {
                type,
                message,
                stack,
                component
            }, {
                withCredentials: true
            });
        } catch (error) {
            // Silently fail to avoid infinite loops if the logging itself fails
            console.warn('Sentinel could not bridge error to backend', error.message);
        }
    }
};

export default SentinelService;

export const getImageUrl = (path) => {
    if (!path || path === '600x400' || path === 'placehold.co/600x400' || path.includes('placehold.co')) return '/bharat-logo.png';
    if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) return path;

    // Handle JSON stringified arrays (common in some DB storage)
    if (typeof path === 'string' && path.startsWith('[')) {
        try {
            const parsed = JSON.parse(path);
            if (Array.isArray(parsed) && parsed.length > 0) {
                // Recursively call for the first image in array
                return getImageUrl(parsed[0]);
            }
        } catch (e) {
            console.warn('Failed to parse image path:', path);
            return '/bharat-logo.png';
        }
    }

    // Handle object with image property (common in API responses)
    if (typeof path === 'object' && path.url) {
        return getImageUrl(path.url);
    }

    // Handle object with image property
    if (typeof path === 'object' && path.image) {
        return getImageUrl(path.image);
    }

    // Convert to string if it's not already
    let pathStr = String(path);

    // 1. Normalize slashes (Windows fix)
    let cleanPath = pathStr.replace(/\\/g, '/');

    // 2. Ensure leading slash
    cleanPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;

    // 4. Determine Base URL
    // Try to get API URL from env, or fallback to current origin for relative serving
    let apiBase = import.meta.env.VITE_API_URL || '';

    // If apiBase is empty (relative) and we're in a browser, use the current origin
    if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin;
    }

    // Fallback if still empty (should not happen in browser)
    if (!apiBase) apiBase = 'https://api.bharatworld.org';

    // Strip trailing /api if present, because uploads are usually served from root, not /api/uploads
    if (apiBase.endsWith('/api')) {
        apiBase = apiBase.slice(0, -4);
    }
    if (apiBase.endsWith('/api/')) {
        apiBase = apiBase.slice(0, -5);
    }

    // If path already contains the API URL (duplicate prefix fix), return it as is.
    if (apiBase && cleanPath.startsWith(apiBase)) return cleanPath;

    // Construct the full URL
    let fullPath = `${apiBase}${cleanPath}`;

    // cPanel fallback: if we're on the main domain and requesting /uploads, 
    // but the API is usually at /api, try to check if we should prefix /api
    // This is useful if the user hasn't configured proxying correctly for static files
    if (!import.meta.env.VITE_API_URL && cleanPath.startsWith('/uploads') && typeof window !== 'undefined') {
        // We don't change it here yet to avoid broken links if root actually works,
        // but this logic is where we'd add it if root-uploads fail.
    }

    // Ensure we're not creating malformed URLs
    try {
        new URL(fullPath);
        return fullPath;
    } catch (e) {
        // If the constructed URL is invalid, return a default image
        if (import.meta.env.DEV) {
            console.warn('Invalid image URL constructed:', fullPath);
        }
        return '/bharat-logo.png';
    }
};

// Global error handler for images to help debug path issues
if (typeof window !== 'undefined') {
    window.addEventListener('error', function (e) {
        if (e.target.tagName === 'IMG') {
            const src = e.target.src;
            if (src && !src.includes('bharat-logo.png')) {
                console.error('[Image Load Error] Path:', src, 'Alt:', e.target.alt);
            }
        }
    }, true);
}


export const handleImgError = (e) => {
    e.target.src = '/bharat-logo.png';
};


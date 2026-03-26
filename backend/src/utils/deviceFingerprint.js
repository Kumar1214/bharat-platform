/**
 * Device Fingerprinting Utility
 * Creates unique fingerprint for devices based on various signals
 */

const crypto = require('crypto');

/**
 * Generate a device fingerprint from request
 * @param {Object} req - Express request object
 * @returns {Object} fingerprint details
 */
const generateFingerprint = (req) => {
  const userAgent = req.headers['user-agent'] || '';
  const acceptLanguage = req.headers['accept-language'] || '';
  const acceptEncoding = req.headers['accept-encoding'] || '';
  const ip = req.ip || req.connection?.remoteAddress || 'unknown';
  
  // Create fingerprint string
  const fingerprintString = [
    userAgent,
    acceptLanguage,
    acceptEncoding,
    ip
  ].join('|');

  // Generate hash
  const fingerprint = crypto
    .createHash('sha256')
    .update(fingerprintString)
    .digest('hex')
    .substring(0, 32);

  // Parse user agent for details
  const ua = parseUserAgent(userAgent);

  return {
    fingerprint,
    userAgent,
    acceptLanguage,
    acceptEncoding,
    ip,
    ...ua
  };
};

/**
 * Parse user agent string for device details
 */
const parseUserAgent = (userAgent) => {
  const result = {
    browser: 'unknown',
    browserVersion: 'unknown',
    os: 'unknown',
    osVersion: 'unknown',
    device: 'unknown',
    isMobile: false,
    isTablet: false,
    isDesktop: true
  };

  if (!userAgent) return result;

  // Device type detection
  const mobileRegex = /mobile|android|iphone|ipad|phone|tablet|ipod/i;
  const tabletRegex = /ipad|tablet|android.*tablet/i;

  if (tabletRegex.test(userAgent)) {
    result.isTablet = true;
    result.isDesktop = false;
    result.device = 'tablet';
  } else if (mobileRegex.test(userAgent)) {
    result.isMobile = true;
    result.isDesktop = false;
    result.device = 'mobile';
  }

  // OS detection
  if (/windows nt 10/i.test(userAgent)) {
    result.os = 'Windows';
    result.osVersion = '10';
  } else if (/windows nt 6\.3/i.test(userAgent)) {
    result.os = 'Windows';
    result.osVersion = '8.1';
  } else if (/windows nt 6\.1/i.test(userAgent)) {
    result.os = 'Windows';
    result.osVersion = '7';
  } else if (/mac os x/i.test(userAgent)) {
    result.os = 'macOS';
    const match = /mac os x (\d+)[._](\d+)/i.exec(userAgent);
    if (match) result.osVersion = `${match[1]}.${match[2]}`;
  } else if (/android/i.test(userAgent)) {
    result.os = 'Android';
    const match = /android (\d+)/i.exec(userAgent);
    if (match) result.osVersion = match[1];
  } else if (/iphone os/i.test(userAgent)) {
    result.os = 'iOS';
    const match = /iphone os (\d+)/i.exec(userAgent);
    if (match) result.osVersion = match[1];
  } else if (/linux/i.test(userAgent)) {
    result.os = 'Linux';
  }

  // Browser detection
  if (/chrome/i.test(userAgent) && !/edge/i.test(userAgent)) {
    result.browser = 'Chrome';
    const match = /chrome\/(\d+)/i.exec(userAgent);
    if (match) result.browserVersion = match[1];
  } else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) {
    result.browser = 'Safari';
    const match = /version\/(\d+)/i.exec(userAgent);
    if (match) result.browserVersion = match[1];
  } else if (/firefox/i.test(userAgent)) {
    result.browser = 'Firefox';
    const match = /firefox\/(\d+)/i.exec(userAgent);
    if (match) result.browserVersion = match[1];
  } else if (/edge/i.test(userAgent)) {
    result.browser = 'Edge';
    const match = /edge\/(\d+)/i.exec(userAgent);
    if (match) result.browserVersion = match[1];
  } else if (/opera|opr/i.test(userAgent)) {
    result.browser = 'Opera';
  }

  return result;
};

/**
 * Compare two fingerprints for similarity
 * Used to detect if it's the same device
 */
const compareFingerprints = (fp1, fp2) => {
  // If fingerprints match exactly
  if (fp1.fingerprint === fp2.fingerprint) {
    return { match: true, confidence: 100 };
  }

  // Check individual signals
  let matches = 0;
  let total = 4;

  if (fp1.userAgent === fp2.userAgent) matches++;
  if (fp1.acceptLanguage === fp2.acceptLanguage) matches++;
  if (fp1.device === fp2.device) matches++;
  if (fp1.os === fp2.os) matches++;

  const confidence = Math.round((matches / total) * 100);
  
  return {
    match: confidence >= 75,
    confidence,
    signals: { matches, total }
  };
};

/**
 * Format device info for display
 */
const formatDeviceInfo = (fingerprint) => {
  const parts = [];
  
  if (fingerprint.browser && fingerprint.browser !== 'unknown') {
    parts.push(fingerprint.browser);
    if (fingerprint.browserVersion) {
      parts[parts.length - 1] += ` ${fingerprint.browserVersion}`;
    }
  }
  
  if (fingerprint.os && fingerprint.os !== 'unknown') {
    parts.push(fingerprint.os);
    if (fingerprint.osVersion) {
      parts[parts.length - 1] += ` ${fingerprint.osVersion}`;
    }
  }
  
  if (fingerprint.device && fingerprint.device !== 'unknown') {
    parts.push(fingerprint.device);
  }

  return parts.join(' • ') || 'Unknown Device';
};

module.exports = {
  generateFingerprint,
  parseUserAgent,
  compareFingerprints,
  formatDeviceInfo
};

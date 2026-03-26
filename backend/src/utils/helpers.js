// src/utils/helpers.js

/**
 * Generate a unique referral code
 * @returns {Promise<string>} Unique referral code
 */
const generateReferralCode = async () => {
  const Affiliate = require('../models/Affiliate');
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let code;
  let exists = true;
  
  // Keep generating until we find a unique code
  while (exists) {
    code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Check if code already exists
    const existing = await Affiliate.findOne({
      where: { affiliateCode: code }
    });
    
    exists = existing !== null;
  }
  
  return code;
};

/**
 * Calculate commission amount
 * @param {number} orderAmount - Total order amount
 * @param {number} commissionRate - Commission rate (percentage)
 * @param {string} commissionType - Type of commission ('percentage' or 'fixed')
 * @returns {number} Commission amount
 */
const calculateCommission = (orderAmount, commissionRate, commissionType) => {
  if (commissionType === 'fixed') {
    return parseFloat(commissionRate);
  } else {
    return (orderAmount * parseFloat(commissionRate)) / 100;
  }
};

/**
 * Validate pincode format
 * @param {string} pincode - Pincode to validate
 * @returns {boolean} True if valid, false otherwise
 */
const validatePincode = (pincode) => {
  const pincodeRegex = /^\d{6}$/;
  return pincodeRegex.test(pincode);
};

/**
 * Format currency with localized numbering system
 * @param {number} amount - Amount to format
 * @param {string} currencyCode - Currency code (e.g., 'INR', 'USD')
 * @param {string} locale - Locale for formatting (default: 'en-IN')
 * @returns {string} Formatted currency string
 */
const formatCurrency = (amount, currencyCode = 'INR', locale = 'en-IN') => {
  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    
    return formatter.format(amount);
  } catch (err) {
    // Fallback for invalid currency/locale
    const symbol = currencyCode === 'INR' ? '₹' : (currencyCode === 'USD' ? '$' : currencyCode);
    return `${symbol}${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  }
};

/**
 * Calculate distance between two pincodes (approximate)
 * @param {string} pincode1 - First pincode
 * @param {string} pincode2 - Second pincode
 * @returns {number} Approximate distance in km
 */
const calculateDistance = (pincode1, pincode2) => {
  // This is a simplified calculation - in reality, you'd use geolocation data
  // For now, we'll return a fixed distance based on pincode difference
  const diff = Math.abs(parseInt(pincode1) - parseInt(pincode2));
  return Math.min(diff / 100, 2000); // Cap at 2000km
};

module.exports = {
  generateReferralCode,
  calculateCommission,
  validatePincode,
  formatCurrency,
  calculateDistance
};
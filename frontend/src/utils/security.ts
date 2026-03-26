// src/utils/security.ts
import { JwtPayload } from '../types';

/**
 * Validates JWT token format and basic structure
 * @param token JWT token to validate
 * @returns True if token format is valid, false otherwise
 */
export const isValidJwtToken = (token: string): boolean => {
  if (!token) return false;
  
  // JWT has 3 parts separated by dots
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  
  // Each part should be base64url encoded
  const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/;
  return jwtRegex.test(token);
};

/**
 * Decodes JWT payload without verification (for client-side checks only)
 * @param token JWT token to decode
 * @returns Decoded payload or null if invalid
 */
export const decodeJwtPayload = (token: string): JwtPayload | null => {
  try {
    if (!isValidJwtToken(token)) return null;
    
    const [, payload] = token.split('.');
    // Add padding if needed
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => 
      '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    ).join(''));
    
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT payload:', error);
    return null;
  }
};

/**
 * Checks if JWT token is expired
 * @param token JWT token to check
 * @returns True if token is expired, false otherwise
 */
export const isTokenExpired = (token: string): boolean => {
  const payload = decodeJwtPayload(token);
  if (!payload) return true; // Invalid token is considered expired
  
  const currentTime = Math.floor(Date.now() / 1000);
  return payload.exp < currentTime;
};

/**
 * Sanitizes user input to prevent XSS
 * @param input String to sanitize
 * @returns Sanitized string
 */
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return input;
  
  // Remove potentially dangerous characters
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: urls
    .replace(/vbscript:/gi, '') // Remove vbscript: urls
    .replace(/onload=/gi, '') // Remove onload attributes
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '') // Remove iframe tags
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '') // Remove object tags
    .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '') // Remove embed tags
    .trim();
};

/**
 * Validates email format
 * @param email Email to validate
 * @returns True if email format is valid
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates password strength
 * @param password Password to validate
 * @returns True if password meets strength requirements
 */
export const isValidPassword = (password: string): boolean => {
  // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return strongPasswordRegex.test(password);
};

/**
 * Securely stores sensitive data in localStorage with encryption (basic obfuscation)
 * @param key Storage key
 * @param data Data to store
 */
export const secureLocalStorageSet = (key: string, data: any): void => {
  try {
    const jsonString = JSON.stringify(data);
    // Simple obfuscation - in production, use proper encryption
    const obfuscated = btoa(encodeURIComponent(jsonString));
    localStorage.setItem(key, obfuscated);
  } catch (error) {
    console.error('Error storing data securely:', error);
  }
};

/**
 * Retrieves and decrypts sensitive data from localStorage
 * @param key Storage key
 * @returns Retrieved data or null if not found/invalid
 */
export const secureLocalStorageGet = (key: string): any => {
  try {
    const obfuscated = localStorage.getItem(key);
    if (!obfuscated) return null;
    
    // Decode the obfuscated data
    const jsonString = decodeURIComponent(atob(obfuscated));
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Error retrieving secure data:', error);
    return null;
  }
};

/**
 * Clears all authentication-related data from storage
 */
export const clearAuthStorage = (): void => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  sessionStorage.removeItem('session_active');
  sessionStorage.removeItem('preloader_seen');
};

/**
 * Checks if the user has sufficient permissions for a given role
 * @param userRole User's role
 * @param requiredRole Required role for access
 * @returns True if user has sufficient permissions
 */
export const hasRoleAccess = (userRole: string, requiredRole: string): boolean => {
  const roleHierarchy = {
    'user': 1,
    'instructor': 2,
    'vendor': 2,
    'artist': 2,
    'gaushala_owner': 2,
    'author': 3,
    'editor': 3,
    'admin': 4
  };

  const userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0;
  const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0;

  return userLevel >= requiredLevel;
};

/**
 * Generates a cryptographically secure random string
 * @param length Length of the string to generate
 * @returns Random string
 */
export const generateSecureRandomString = (length: number): string => {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};
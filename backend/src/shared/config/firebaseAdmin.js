/**
 * Firebase Admin Configuration - Database Credentials Only
 * NO fallback to environment variables
 * All credentials must be set via Admin Dashboard → Settings → Credentials
 */

const admin = require('firebase-admin');
const credentialsLoader = require('../services/credentialsLoader');
const logger = require('../utils/logger');

let initialized = false;

/**
 * Initialize Firebase Admin with database credentials
 * CRITICAL: Will fail if credentials not set in database
 */
const initializeFirebase = async () => {
  if (initialized) return true;

  try {
    // Load credentials from database ONLY (no env fallback)
    const projectId = await credentialsLoader.get('FIREBASE_PROJECT_ID');
    const clientEmail = await credentialsLoader.get('FIREBASE_CLIENT_EMAIL');
    const privateKey = await credentialsLoader.get('FIREBASE_PRIVATE_KEY');

    // CRITICAL: Fail if credentials not configured
    if (!projectId || !clientEmail || !privateKey) {
      throw new Error('Firebase credentials not configured in database. Please set them in Admin Dashboard → Settings → Credentials');
    }

    // Initialize Firebase Admin
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey: privateKey.replace(/\\n/g, '\n')
        })
      });
    }

    initialized = true;
    logger.info('✅ Firebase Admin initialized with database credentials');
    return true;

  } catch (error) {
    logger.error('❌ Firebase initialization failed: ' + error.message);
    throw error;
  }
};

module.exports = {
  initializeFirebase,
  admin,
  get initialized() { return initialized; }
};

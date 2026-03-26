import { initializeApp } from "firebase/app";

import {
    getAuth,
    GoogleAuthProvider,
    FacebookAuthProvider,
    signInWithPopup
} from "firebase/auth";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const keys = window.__DYNAMIC_KEYS__?.firebase || {};

const firebaseConfig = {
    apiKey: keys.apiKey || "",
    authDomain: keys.authDomain || "",
    projectId: keys.projectId || "",
    storageBucket: keys.storageBucket || "",
    messagingSenderId: keys.messagingSenderId || "",
    appId: keys.appId || "",
    measurementId: keys.measurementId || ""
};

let app;
let auth;
let messaging;

// Safe initialization to prevent crashes with dummy keys in dev/test
try {
    if (!firebaseConfig.apiKey) {
        console.warn('Firebase Config missing. Initializing mock Firebase.');
        throw new Error('Mocking Firebase');
    }
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    messaging = getMessaging(app);
} catch (e) {
    console.warn('Firebase Initialization Failed or Mocked:', e.message);
    // Mock App
    app = {
        name: '[DEFAULT]',
        options: firebaseConfig,
        automaticDataCollectionEnabled: false
    };
    // Mock Auth
    auth = {
        currentUser: null,
        onAuthStateChanged: (cb) => {
            // Immediately return null user to stop loading state in AuthContext
            cb(null);
            return () => { };
        },
        signOut: async () => { },
        // Add properties to satisfy RecaptchaVerifier
        app: app,
        config: firebaseConfig,
        settings: { appVerificationDisabledForTesting: true }
    };
    // Mock Messaging
    messaging = {
        app: app
    };
}

const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();

// Social Login Functions
export const signInWithGoogle = async () => {
    try {
        if (!auth.currentUser) throw new Error("Firebase Mocked");
        const result = await signInWithPopup(auth, googleProvider);
        return result.user;
    } catch (error) {
        console.error('Google sign-in error:', error);
        throw error;
    }
};

export const signInWithFacebook = async () => {
    try {
        if (!auth.currentUser) throw new Error("Firebase Mocked");
        const result = await signInWithPopup(auth, facebookProvider);
        return result.user;
    } catch (error) {
        console.error('Facebook sign-in error:', error);
        throw error;
    }
};

export { auth, messaging, getToken, onMessage };
export default app;

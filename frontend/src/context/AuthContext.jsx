import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../config/firebase';
import {
    signInWithPopup,
    GoogleAuthProvider,
    FacebookAuthProvider,
    signOut,
    sendPasswordResetEmail,
    RecaptchaVerifier,
    signInWithPhoneNumber
} from 'firebase/auth';
import api from '../services/api';
import { hasPermission, hasRole, hasAnyRole } from '../utils/permissions';
import { sessionManager } from '../services/SessionManager';

const AuthContext = createContext({
    user: null,
    loading: true,
    login: async (email, password) => { return null; },
    signup: async (email, password, name, accountType) => { return null; },
    logout: async () => { },
    hasRole: (role) => Boolean(false),
    hasPermission: (permission) => Boolean(false),
    isAdmin: () => Boolean(false),
    isInstructor: () => Boolean(false),
    isVendor: () => Boolean(false),
    isArtist: () => Boolean(false),
    isEditor: () => Boolean(false),
    isGaushalaOwner: () => Boolean(false),
    setupRecaptcha: (elementId) => { },
    verifyFirebaseToken: async (idToken, provider) => { return null; },
    sendOtp: async (phoneNumber, appVerifier) => { return null; },
    verifyOtp: async (otp) => { return null; },
    isEnrolled: (courseId) => Boolean(false),
    resetPassword: async (email) => { return false; }
});

// eslint-disable-next-line react-refresh/only-export-components
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        console.error("useAuth: AuthContext is undefined. user probably not inside AuthProvider.");
        throw new Error("useAuth must be used within AuthProvider");
    }
    // Debug Log
    if (typeof context.signup !== 'function') {
        console.warn("useAuth: 'signup' is missing or not a function!", context);
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Initialize user and verify token with backend
    useEffect(() => {
        const verifySession = async () => {
            try {
                const response = await api.get('/v1/auth/me');
                if (response.data && response.data.data) {
                    setUser(response.data.data);
                    console.log("[AuthContext] Session verified successfully.");
                } else {
                    setUser(null);
                }
            } catch (error) {
                console.log("[AuthContext] Session verification failed/No active session.");
                setUser(null);
                localStorage.removeItem('user');
            } finally {
                setLoading(false);
            }
        };

        verifySession();
    }, []);

    // Backend API login
    const loginWithBackend = async (email, password) => {
        try {
            const response = await api.post('/v1/auth/login', { email, password });
            const { user: rawUser } = response.data;
            // Normalize: API may return _id (Mongo) or id (Postgres) — ensure both exist
            const user = { ...rawUser, id: rawUser.id || rawUser._id, _id: rawUser._id || rawUser.id };

            localStorage.setItem('user', JSON.stringify(user));

            try {
                sessionManager.login({ userId: user.id, username: user.email });
            } catch (e) {
                console.warn('SessionManager error during login:', e);
            }

            setUser(user);
            return user;
        } catch (error) {
            throw new Error(error.response?.data?.message || error.message || 'Login failed');
        }
    };

    // Backend API signup
    const signupWithBackend = async (email, password, name, accountType = 'Learner') => {
        try {
            const response = await api.post('/v1/auth/register', {
                email,
                password,
                firstName: name.split(' ')[0] || name,
                lastName: name.split(' ')[1] || '',
                accountType
            });

            const { user: rawUser } = response.data;
            const user = { ...rawUser, id: rawUser.id || rawUser._id, _id: rawUser._id || rawUser.id };

            localStorage.setItem('user', JSON.stringify(user));

            try {
                sessionManager.login({ userId: user.id, username: user.email });
            } catch (e) {
                console.warn('SessionManager error during signup:', e);
            }

            setUser(user);
            return user;
        } catch (error) {
            throw new Error(error.response?.data?.message || error.message || 'Signup failed');
        }
    };

    // Generic Firebase Token Verification (Used by both Popup and Redirect flows)
    const verifyFirebaseToken = async (idToken, provider) => {
        try {
            const response = await api.post('/v1/auth/firebase-login', {
                idToken,
                provider
            });

            const { user } = response.data;

            localStorage.setItem('user', JSON.stringify(user));

            // Establish session with session manager (safely)
            try {
                sessionManager.login({
                    userId: user.id,
                    username: user.email
                });
            } catch (error) {
                console.warn('SessionManager error during login:', error);
                // Continue login even if session manager fails
            }

            setUser(user);

            return user;
        } catch (error) {
            console.error(`${provider} verification failed:`, error);
            throw new Error(error.message || `${provider} login failed`);
        }
    };

    // Firebase Google login
    const loginWithGoogle = async () => {
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const firebaseUser = result.user;
            const idToken = await firebaseUser.getIdToken();
            return await verifyFirebaseToken(idToken, 'google');
        } catch (error) {
            throw new Error(error.message || 'Google login failed');
        }
    };

    // Firebase Facebook login
    const loginWithFacebook = async () => {
        try {
            const provider = new FacebookAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const firebaseUser = result.user;
            const idToken = await firebaseUser.getIdToken();
            return await verifyFirebaseToken(idToken, 'facebook');
        } catch (error) {
            throw new Error(error.message || 'Facebook login failed');
        }
    };

    // Auto-Logout on Inactivity (30 Minutes)
    useEffect(() => {
        if (!user) return;

        let inactivityTimer;
        const TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

        const resetTimer = () => {
            clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                console.warn("User inactive for 30 mins - Auto logging out.");
                logout();
            }, TIMEOUT_MS);
        };

        // Listeners for activity
        window.addEventListener('mousemove', resetTimer);
        window.addEventListener('keypress', resetTimer);
        window.addEventListener('click', resetTimer);
        window.addEventListener('scroll', resetTimer);

        resetTimer(); // Start timer immediately

        return () => {
            clearTimeout(inactivityTimer);
            window.removeEventListener('mousemove', resetTimer);
            window.removeEventListener('keypress', resetTimer);
            window.removeEventListener('click', resetTimer);
            window.removeEventListener('scroll', resetTimer);
        };
    }, [user]);

    // Unified login function (tries backend first, falls back to Firebase)
    const login = async (email, password) => {
        return loginWithBackend(email, password);
    };

    // Unified signup function
    const signup = async (email, password, name, accountType) => {
        return signupWithBackend(email, password, name, accountType);
    };

    // Logout
    const logout = async () => {
        try {
            // Call backend logout if needed
            if (user) {
                try {
                    await api.post('/v1/auth/logout');
                } catch (error) {
                    console.error('Backend logout error:', error);
                }
            }

            // Sign out from Firebase
            try {
                await signOut(auth);
            } catch (error) {
                console.error('Firebase logout error:', error);
            }

            // Clear local storage (Tokens are now in HttpOnly Cookies and cleared by API)
            localStorage.removeItem('user');
            localStorage.removeItem('bharat_session');
            localStorage.removeItem('bharat_tab_id');

            // Use session manager to handle logout
            try {
                sessionManager.logout();
            } catch (error) {
                console.warn('SessionManager logout error:', error);
                // Continue with logout even if session manager fails
            }

            setUser(null);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    // Password reset
    // Password reset
    const resetPassword = async (email) => {
        // Try Backend First
        try {
            await api.post("/v1/auth/forgot-password", {
                email,
                clientUrl: window.location.origin
            });
            return true;
        } catch (error) {
            console.warn("Backend reset failed, trying Firebase...", error);
            try {
                await sendPasswordResetEmail(auth, email);
                return true;
            } catch (fbError) {
                console.error("Firebase reset also failed:", fbError);
                return false;
            }
        }
    };

    // Reset Password with Token (Backend)
    const resetPasswordFromBackend = async (token, password) => {
        try {
            const response = await api.post("/v1/auth/reset-password", { token, password });
            const { user } = response.data;

            // Update user record cache
            localStorage.setItem("user", JSON.stringify(user));

            // Update session data if user info changed
            const sessionData = sessionManager.getSessionData();
            if (sessionData) {
                sessionData.username = user.email;
                localStorage.setItem('bharat_session', JSON.stringify(sessionData));
            }

            setUser(user);

            return user;
        } catch (error) {
            throw new Error(error.response?.data?.message || "Password reset failed");
        }
    };

    // Update user profile
    const updateUserProfile = async (updates) => {
        try {
            const response = await api.put('/v1/auth/profile', updates);
            const updatedUser = response.data.user;

            localStorage.setItem('user', JSON.stringify(updatedUser));

            // Update session data if user info changed
            try {
                const sessionData = sessionManager.getSessionData();
                if (sessionData) {
                    sessionData.username = updatedUser.email;
                    localStorage.setItem('bharat_session', JSON.stringify(sessionData));
                }
            } catch (error) {
                console.warn('SessionManager error during profile update:', error);
                // Continue even if session manager fails
            }

            setUser(updatedUser);

            return updatedUser;
        } catch (error) {
            throw new Error(error.message || 'Profile update failed');
        }
    };

    /**
     * Permanent Account Deletion
     * Triggers deep recursive purge of all DB records and Storage files.
     */
    const purgeAccount = async () => {
        try {
            const response = await api.post('/v1/auth/purge-account');
            if (response.data.success) {
                // Logout locally
                setUser(null);
                localStorage.clear();
                sessionStorage.clear();
                return true;
            }
            return false;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to delete account');
        }
    };

    // Permission checking utilities
    const checkPermission = (permission) => {
        return hasPermission(user, permission);
    };

    const checkRole = (role) => {
        return hasRole(user, role);
    };

    const checkAnyRole = (roles) => {
        return hasAnyRole(user, roles);
    };

    // Role checking shortcuts
    const isAdmin = () => checkRole('admin');
    const isInstructor = () => checkRole('instructor');
    const isVendor = () => checkRole('vendor');
    const isArtist = () => checkRole('artist');
    const isEditor = () => checkRole('editor');
    const isGaushalaOwner = () => checkRole('gaushala_owner');

    // Enroll in course
    const enrollCourse = async (courseId) => {
        try {
            const response = await api.post('/users/enroll', { courseId });
            const enrolledCourses = response.data?.data?.enrollments || response.data;

            // Log for debugging
            if (import.meta.env.DEV) {
                console.log('Enrollment Success:', enrolledCourses);
            }

            // Update local user state
            const updatedUser = { ...user, enrolledCourses: Array.isArray(enrolledCourses) ? enrolledCourses : (enrolledCourses.enrollments || []) };
            localStorage.setItem('user', JSON.stringify(updatedUser));

            // Update session data if user info changed
            try {
                const sessionData = sessionManager.getSessionData();
                if (sessionData) {
                    localStorage.setItem('bharat_session', JSON.stringify(sessionData));
                }
            } catch (error) {
                console.warn('SessionManager error during course enrollment:', error);
                // Continue even if session manager fails
            }

            setUser(updatedUser);

            return updatedUser;
        } catch (error) {
            throw new Error(error.message || 'Enrollment failed');
        }
    };

    // Check if enrolled
    const isEnrolled = (courseId) => {
        if (!user || !Array.isArray(user.enrolledCourses)) return false;
        return user.enrolledCourses.some(c => c.courseId == courseId);
    };

    // Update progress
    const updateCourseProgress = async (courseId, lectureId, totalLectures) => {
        try {
            const response = await api.post('/users/progress', { courseId, lectureId, totalLectures });
            const enrolledCourses = response.data;

            // Update local user state
            const updatedUser = { ...user, enrolledCourses };
            localStorage.setItem('user', JSON.stringify(updatedUser)); // Persist

            // Update session data if user info changed
            try {
                const sessionData = sessionManager.getSessionData();
                if (sessionData) {
                    localStorage.setItem('bharat_session', JSON.stringify(sessionData));
                }
            } catch (error) {
                console.warn('SessionManager error during course enrollment:', error);
                // Continue even if session manager fails
            }

            setUser(updatedUser); // Update State
            return updatedUser;
        } catch (error) {
            console.error("Progress update failed:", error);
            // Don't throw, just log usage? Or throw?
            // Throw so UI can revert if needed
            throw error;
        }
    };

    // Mobile Auth (Firebase)
    const setupRecaptcha = (elementId) => {
        // @ts-ignore
        if (window.recaptchaVerifier) {
            try {
                // @ts-ignore
                window.recaptchaVerifier.clear();
            } catch (error) {
                console.warn("Failed to clear old recaptcha", error);
            }
            // @ts-ignore
            window.recaptchaVerifier = null;
        }

        // @ts-ignore
        window.recaptchaVerifier = new RecaptchaVerifier(auth, elementId, {
            'size': 'invisible',
            'callback': (/* response */) => {
                // reCAPTCHA solved, allow signInWithPhoneNumber.
            }
        });
    };

    const sendOtp = async (phoneNumber, appVerifier) => {
        try {
            const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
            // @ts-ignore
            window.confirmationResult = confirmationResult;
            return confirmationResult;
        } catch (error) {
            throw new Error(error.message || 'Failed to send OTP');
        }
    };

    const verifyOtp = async (otp) => {
        try {
            // @ts-ignore
            const result = await window.confirmationResult.confirm(otp);
            const user = result.user;
            const idToken = await user.getIdToken();

            // Backend verification
            const response = await api.post('/v1/auth/mobile-login', {
                idToken,
                phoneNumber: user.phoneNumber
            });

            const { user: backendUserResponse } = response.data;

            localStorage.setItem('user', JSON.stringify(backendUserResponse));

            // Establish session with session manager (safely)
            try {
                sessionManager.login({
                    userId: backendUserResponse.id,
                    username: backendUserResponse.email
                });
            } catch (error) {
                console.warn('SessionManager error during OTP verification:', error);
                // Continue login even if session manager fails
            }

            setUser(backendUserResponse);

            return backendUserResponse;
        } catch (error) {
            throw new Error(error.message || 'OTP verification failed');
        }
    };

    const value = {
        user: user,
        currentUser: user, // Alias for compatibility with components like CourseLearning and PrivateRoute
        loading,

        // Auth functions
        login,
        signup,
        logout,
        loginWithGoogle,
        loginWithFacebook,
        verifyFirebaseToken, // Added
        setupRecaptcha, // Added
        sendOtp, // Added
        verifyOtp, // Added
        resetPassword,
        resetPasswordFromBackend,
        updateUserProfile,
        purgeAccount,
        enrollCourse,
        isEnrolled,
        updateCourseProgress,

        // Permission & role checking
        hasPermission: checkPermission,
        hasRole: checkRole,
        hasAnyRole: checkAnyRole,
        isAdmin,
        isInstructor,
        isVendor,
        isArtist,
        isEditor,
        isGaushalaOwner,

        // Firebase auth instance
        auth
    };

    // Provide a visible loading state to prevent blank screens
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                width: '100vw',
                backgroundColor: '#fff',
                color: '#333',
                flexDirection: 'column',
                gap: '20px'
            }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    border: '5px solid #f3f3f3',
                    borderTop: '5px solid #FFB347',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <h2>Initializing Bharat Auth...</h2>
                <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
            </div>
        );
    }

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

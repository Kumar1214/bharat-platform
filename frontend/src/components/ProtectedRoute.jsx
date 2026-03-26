import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { user, loading, hasRole } = useAuth();
    const location = useLocation();

    // Show loading spinner while checking authentication
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                width: '100vw'
            }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    border: '5px solid #f3f3f3',
                    borderTop: '5px solid #FFB347',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <style>{`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}</style>
            </div>
        );
    }

    if (!user) {
        // Redirect to login with return URL
        return <Navigate to={`/login?returnUrl=${encodeURIComponent(location.pathname)}`} replace />;
    }

    // Role-based authorization if allowedRoles is provided
    if (allowedRoles.length > 0) {
        const userHasRequiredRole = allowedRoles.some(role => hasRole(role));
        if (!userHasRequiredRole) {
            // If logged in but not authorized for this route, redirect to home or an unauthorized page
            // For now, redirecting to home to keep it simple and safe
            return <Navigate to="/" replace />;
        }
    }

    return children;
};

export default ProtectedRoute;

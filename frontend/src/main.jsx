import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import './index.css';

// Base API URL is still required to know where to fetch settings from
const API_URL = import.meta.env.VITE_API_URL || 'https://api.bharatworld.org/api';

const bootstrapApp = async () => {
  // 1. Fetch Dynamic Integration Keys before any module connects
  try {
    console.log("[Bootstrap] Fetching dynamic API keys...");
    const res = await axios.get(`${API_URL}/v1/settings/public-keys`);
    window.__DYNAMIC_KEYS__ = res.data?.data || {};
  } catch (error) {
    console.warn("[Bootstrap] Failed to fetch dynamic API keys:", error);
    window.__DYNAMIC_KEYS__ = {};
  }

  // 2. Dynamically import modules now that window.__DYNAMIC_KEYS__ is populated
  const { default: App } = await import('./App.jsx');
  const { AuthProvider } = await import('./context/AuthContext.jsx');
  const { DataProvider } = await import('./context/DataContext.jsx');
  const { PluginProvider } = await import('./context/PluginContext.jsx');
  const { CurrencyProvider } = await import('./context/CurrencyContext.jsx');
  const { BrowserRouter } = await import('react-router-dom');
  const { default: ErrorBoundary } = await import('./components/ErrorBoundary');
  const { ThemeProvider: AppThemeProvider } = await import('./context/ThemeContext.jsx');
  const { CartProvider } = await import('./context/CartContext.jsx');
  const { WishlistProvider } = await import('./context/WishlistContext.jsx');


  // 3. Mount React App
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <ErrorBoundary>
        <BrowserRouter basename="/">
          <AuthProvider>
            <DataProvider>
              <PluginProvider>
                <CurrencyProvider>
                  <AppThemeProvider>
                    <CartProvider>
                      <WishlistProvider>
                        <App />
                      </WishlistProvider>
                    </CartProvider>
                  </AppThemeProvider>
                </CurrencyProvider>
              </PluginProvider>
            </DataProvider>
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </React.StrictMode>
  );
};

// Start Bootstrap
bootstrapApp();

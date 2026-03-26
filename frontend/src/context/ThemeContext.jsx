import React, { createContext, useContext, useState, useEffect } from 'react';
import { settingsService } from '../services/api';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState({
    // Default colors (Bharat brand)
    colors: {
      primary: '#1F5B6B',
      secondary: '#E8DCC4',
      accent: '#FF6B35',
      success: '#10B981',
      error: '#EF4444',
      warning: '#F59E0B',
      info: '#3B82F6'
    },
    // Default fonts
    fonts: {
      primary: 'Poppins',
      secondary: 'Inter',
      baseSize: 16
    },
    // Layout
    layout: {
      borderRadius: 8,
      headerHeight: 64
    },
    // Logo
    logo: '',
    logoDark: '',
    favicon: ''
  });

  const [loaded, setLoaded] = useState(false);

  // Fetch theme from database on mount
  useEffect(() => {
    fetchTheme();
    
    // Listen for theme updates from admin
    const handleThemeUpdate = (event) => {
      applyTheme(event.detail);
    };
    
    window.addEventListener('theme-updated', handleThemeUpdate);
    return () => window.removeEventListener('theme-updated', handleThemeUpdate);
  }, []);

  const fetchTheme = async () => {
    try {
      const response = await settingsService.getSettings('branding');
      if (response.data?.settings) {
        applyTheme(response.data.settings);
      }
    } catch (error) {
      console.error('Error fetching theme:', error);
    } finally {
      setLoaded(true);
    }
  };

  const applyTheme = (branding) => {
    const newTheme = {
      colors: {
        primary: branding.primaryColor || '#1F5B6B',
        secondary: branding.secondaryColor || '#E8DCC4',
        accent: branding.accentColor || '#FF6B35',
        success: branding.successColor || '#10B981',
        error: branding.errorColor || '#EF4444',
        warning: branding.warningColor || '#F59E0B',
        info: branding.infoColor || '#3B82F6'
      },
      fonts: {
        primary: branding.fontFamilyPrimary || 'Poppins',
        secondary: branding.fontFamilySecondary || 'Inter',
        baseSize: parseInt(branding.fontSizeBase) || 16
      },
      layout: {
        borderRadius: parseInt(branding.borderRadius) || 8,
        headerHeight: parseInt(branding.headerHeight) || 64
      },
      logo: branding.logo || '',
      logoDark: branding.logoDark || '',
      favicon: branding.favicon || ''
    };

    setTheme(newTheme);
    applyCSSVariables(newTheme);
    applyFavicon(newTheme.favicon);
  };

  const applyCSSVariables = (theme) => {
    const root = document.documentElement;
    
    // Colors
    root.style.setProperty('--color-primary', theme.colors.primary);
    root.style.setProperty('--color-secondary', theme.colors.secondary);
    root.style.setProperty('--color-accent', theme.colors.accent);
    root.style.setProperty('--color-success', theme.colors.success);
    root.style.setProperty('--color-error', theme.colors.error);
    root.style.setProperty('--color-warning', theme.colors.warning);
    root.style.setProperty('--color-info', theme.colors.info);
    
    // Fonts
    root.style.setProperty('--font-primary', theme.fonts.primary);
    root.style.setProperty('--font-secondary', theme.fonts.secondary);
    root.style.setProperty('--font-size-base', `${theme.fonts.baseSize}px`);
    
    // Layout
    root.style.setProperty('--border-radius', `${theme.layout.borderRadius}px`);
    root.style.setProperty('--header-height', `${theme.layout.headerHeight}px`);
    
    // Apply font families to body
    document.body.style.fontFamily = theme.fonts.primary;
  };

  const applyFavicon = (faviconUrl) => {
    if (!faviconUrl) return;
    
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = faviconUrl;
  };

  const value = {
    theme,
    loaded,
    colors: theme.colors,
    fonts: theme.fonts,
    layout: theme.layout,
    logo: theme.logo,
    logoDark: theme.logoDark
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;

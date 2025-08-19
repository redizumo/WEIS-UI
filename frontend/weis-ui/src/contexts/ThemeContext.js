import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // 로컬 스토리지에서 테마 설정 로드
    const savedTheme = localStorage.getItem('weis-ui-theme');
    return savedTheme || 'dark';
  });

  // 테마 변경 시 로컬 스토리지에 저장
  useEffect(() => {
    localStorage.setItem('weis-ui-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const themes = {
    dark: {
      name: 'Dark',
      colors: {
        primary: '#61dafb',
        secondary: '#4fa8c5',
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        surface: 'rgba(255, 255, 255, 0.1)',
        surfaceHover: 'rgba(255, 255, 255, 0.2)',
        text: '#ffffff',
        textSecondary: 'rgba(255, 255, 255, 0.7)',
        border: 'rgba(255, 255, 255, 0.2)',
        success: '#4CAF50',
        warning: '#FF9800',
        error: '#F44336',
        accent: '#61dafb'
      }
    },
    light: {
      name: 'Light',
      colors: {
        primary: '#1976d2',
        secondary: '#1565c0',
        background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
        surface: 'rgba(255, 255, 255, 0.9)',
        surfaceHover: 'rgba(255, 255, 255, 1)',
        text: '#212121',
        textSecondary: 'rgba(0, 0, 0, 0.6)',
        border: 'rgba(0, 0, 0, 0.12)',
        success: '#388e3c',
        warning: '#f57c00',
        error: '#d32f2f',
        accent: '#1976d2'
      }
    },
    ocean: {
      name: 'Ocean',
      colors: {
        primary: '#00bcd4',
        secondary: '#0097a7',
        background: 'linear-gradient(135deg, #006064 0%, #00838f 50%, #0097a7 100%)',
        surface: 'rgba(0, 188, 212, 0.15)',
        surfaceHover: 'rgba(0, 188, 212, 0.25)',
        text: '#ffffff',
        textSecondary: 'rgba(255, 255, 255, 0.8)',
        border: 'rgba(0, 188, 212, 0.3)',
        success: '#4CAF50',
        warning: '#FFC107',
        error: '#F44336',
        accent: '#00bcd4'
      }
    },
    wind: {
      name: 'Wind',
      colors: {
        primary: '#8bc34a',
        secondary: '#689f38',
        background: 'linear-gradient(135deg, #33691e 0%, #558b2f 50%, #689f38 100%)',
        surface: 'rgba(139, 195, 74, 0.15)',
        surfaceHover: 'rgba(139, 195, 74, 0.25)',
        text: '#ffffff',
        textSecondary: 'rgba(255, 255, 255, 0.8)',
        border: 'rgba(139, 195, 74, 0.3)',
        success: '#4CAF50',
        warning: '#FF9800',
        error: '#F44336',
        accent: '#8bc34a'
      }
    }
  };

  const currentTheme = themes[theme];

  const value = {
    theme,
    setTheme,
    toggleTheme,
    currentTheme,
    themes,
    isDark: theme === 'dark'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle = () => {
  const { theme, setTheme, themes, currentTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const themeIcons = {
    dark: '🌙',
    light: '☀️',
    ocean: '🌊',
    wind: '💨'
  };

  const handleThemeSelect = (selectedTheme) => {
    setTheme(selectedTheme);
    setIsOpen(false);
  };

  return (
    <div className="theme-toggle">
      <motion.button
        className={`theme-button ${theme}`}
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          background: currentTheme.colors.surface,
          border: `1px solid ${currentTheme.colors.border}`,
          color: currentTheme.colors.text
        }}
      >
        <span className="theme-icon">{themeIcons[theme]}</span>
        <span className="theme-name">{themes[theme].name}</span>
        <span className={`dropdown-arrow ${isOpen ? 'open' : ''}`}>▼</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="theme-dropdown"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{
              background: currentTheme.colors.surface,
              border: `1px solid ${currentTheme.colors.border}`,
              backdropFilter: 'blur(10px)'
            }}
          >
            {Object.entries(themes).map(([key, themeData]) => (
              <motion.button
                key={key}
                className={`theme-option ${key === theme ? 'active' : ''}`}
                onClick={() => handleThemeSelect(key)}
                whileHover={{ 
                  scale: 1.02,
                  backgroundColor: currentTheme.colors.surfaceHover 
                }}
                whileTap={{ scale: 0.98 }}
                style={{
                  color: currentTheme.colors.text,
                  borderBottom: key !== 'wind' ? `1px solid ${currentTheme.colors.border}` : 'none'
                }}
              >
                <span className="option-icon">{themeIcons[key]}</span>
                <div className="option-info">
                  <span className="option-name">{themeData.name}</span>
                  <div 
                    className="option-preview" 
                    style={{ background: themeData.colors.primary }}
                  />
                </div>
                {key === theme && (
                  <motion.span 
                    className="check-mark"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{ color: currentTheme.colors.primary }}
                  >
                    ✓
                  </motion.span>
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 오버레이 클릭 시 드롭다운 닫기 */}
      {isOpen && (
        <div 
          className="theme-overlay" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default ThemeToggle;
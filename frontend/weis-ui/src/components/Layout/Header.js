import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import ThemeToggle from '../ThemeToggle';

const Header = ({ serverStatus }) => {
  const { currentTheme } = useTheme();

  return (
    <header 
      className="app-header-top"
      style={{
        background: currentTheme.colors.surface,
        borderBottom: `1px solid ${currentTheme.colors.border}`,
        color: currentTheme.colors.text
      }}
    >
      <div className="header-left">
        <div className="logo-section">
          <h1 style={{ color: currentTheme.colors.text }}>
            🌊 WEIS UI
          </h1>
          <span 
            className="subtitle"
            style={{ color: currentTheme.colors.textSecondary }}
          >
            NREL 해상풍력 통합 해석 시스템
          </span>
        </div>
      </div>

      <div className="header-right">
        {serverStatus && (
          <div 
            className="server-status-header"
            style={{
              background: 'rgba(76, 175, 80, 0.2)',
              border: '1px solid rgba(76, 175, 80, 0.5)',
              color: currentTheme.colors.success
            }}
          >
            <span className="status-indicator">✅</span>
            <span>서버 연결됨 (v{serverStatus.version})</span>
          </div>
        )}
        
        <ThemeToggle />
      </div>
    </header>
  );
};

export default Header;
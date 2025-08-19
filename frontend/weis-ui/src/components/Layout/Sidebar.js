import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';

const Sidebar = ({ activeView, setActiveView, currentJob, completedJobs }) => {
  const { currentTheme } = useTheme();

  const menuItems = [
    {
      id: 'home',
      label: '홈',
      icon: '🏠',
      description: '메인 대시보드'
    },
    {
      id: 'beginner',
      label: '초보자 해석',
      icon: '🔧',
      description: '간단한 파라미터 설정'
    },
    {
      id: 'expert',
      label: '전문가 해석',
      icon: '⚙️',
      description: '고급 파라미터 설정'
    },
    {
      id: 'status',
      label: '진행 상태',
      icon: '⏳',
      description: '해석 진행 모니터링',
      disabled: !currentJob
    },
    {
      id: 'results',
      label: '결과 보기',
      icon: '📊',
      description: '해석 결과 및 차트',
      disabled: completedJobs.length === 0
    },
    {
      id: 'dashboard',
      label: '고급 대시보드',
      icon: '🎛️',
      description: '3D 시각화 및 통합 분석',
      disabled: completedJobs.length === 0
    },
    {
      id: 'history',
      label: '해석 이력',
      icon: '📂',
      description: '과거 해석 결과들'
    },
    {
      id: 'settings',
      label: '설정',
      icon: '⚙️',
      description: '애플리케이션 설정'
    }
  ];

  return (
    <aside 
      className="sidebar"
      style={{
        background: currentTheme.colors.surface,
        borderRight: `1px solid ${currentTheme.colors.border}`,
        color: currentTheme.colors.text
      }}
    >
      <nav className="sidebar-nav">
        <div className="nav-section">
          <h3 
            className="nav-section-title"
            style={{ color: currentTheme.colors.accent }}
          >
            해석 도구
          </h3>
          
          {menuItems.slice(0, 3).map(item => (
            <MenuItem
              key={item.id}
              item={item}
              activeView={activeView}
              setActiveView={setActiveView}
              currentTheme={currentTheme}
            />
          ))}
        </div>

        <div className="nav-section">
          <h3 
            className="nav-section-title"
            style={{ color: currentTheme.colors.accent }}
          >
            모니터링
          </h3>
          
          {menuItems.slice(3, 6).map(item => (
            <MenuItem
              key={item.id}
              item={item}
              activeView={activeView}
              setActiveView={setActiveView}
              currentTheme={currentTheme}
            />
          ))}
        </div>

        <div className="nav-section">
          <h3 
            className="nav-section-title"
            style={{ color: currentTheme.colors.accent }}
          >
            관리
          </h3>
          
          {menuItems.slice(6).map(item => (
            <MenuItem
              key={item.id}
              item={item}
              activeView={activeView}
              setActiveView={setActiveView}
              currentTheme={currentTheme}
            />
          ))}
        </div>
      </nav>

      {/* 최근 해석 요약 */}
      {completedJobs.length > 0 && (
        <div 
          className="sidebar-footer"
          style={{
            borderTop: `1px solid ${currentTheme.colors.border}`,
            background: currentTheme.colors.surfaceHover
          }}
        >
          <h4 style={{ color: currentTheme.colors.text }}>
            📈 최근 해석
          </h4>
          <div className="recent-summary">
            <span style={{ color: currentTheme.colors.textSecondary }}>
              완료: {completedJobs.length}개
            </span>
            {currentJob && (
              <span style={{ color: currentTheme.colors.warning }}>
                진행 중: 1개
              </span>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};

const MenuItem = ({ item, activeView, setActiveView, currentTheme }) => {
  const isActive = activeView === item.id;
  const isDisabled = item.disabled;

  return (
    <motion.button
      className={`nav-item ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
      onClick={() => !isDisabled && setActiveView(item.id)}
      disabled={isDisabled}
      whileHover={!isDisabled ? { x: 4 } : {}}
      whileTap={!isDisabled ? { scale: 0.98 } : {}}
      style={{
        background: isActive ? currentTheme.colors.primary : 'transparent',
        color: isActive 
          ? currentTheme.colors.text 
          : isDisabled 
            ? currentTheme.colors.textSecondary + '60'
            : currentTheme.colors.text,
        borderLeft: isActive ? `3px solid ${currentTheme.colors.accent}` : '3px solid transparent'
      }}
    >
      <span className="nav-icon">{item.icon}</span>
      <div className="nav-content">
        <span className="nav-label">{item.label}</span>
        <span 
          className="nav-description"
          style={{ color: currentTheme.colors.textSecondary }}
        >
          {item.description}
        </span>
      </div>
    </motion.button>
  );
};

export default Sidebar;
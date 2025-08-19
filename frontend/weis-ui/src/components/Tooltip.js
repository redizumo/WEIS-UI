import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

const Tooltip = ({ 
  children, 
  content, 
  position = 'top', 
  delay = 300,
  maxWidth = '200px',
  disabled = false 
}) => {
  const { currentTheme } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const [showTimeout, setShowTimeout] = useState(null);

  const showTooltip = () => {
    if (disabled || !content) return;
    
    const timeout = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    setShowTimeout(timeout);
  };

  const hideTooltip = () => {
    if (showTimeout) {
      clearTimeout(showTimeout);
      setShowTimeout(null);
    }
    setIsVisible(false);
  };

  const getPositionStyles = () => {
    const positions = {
      top: {
        bottom: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        marginBottom: '8px'
      },
      bottom: {
        top: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        marginTop: '8px'
      },
      left: {
        right: '100%',
        top: '50%',
        transform: 'translateY(-50%)',
        marginRight: '8px'
      },
      right: {
        left: '100%',
        top: '50%',
        transform: 'translateY(-50%)',
        marginLeft: '8px'
      }
    };

    return positions[position] || positions.top;
  };

  const getArrowStyles = () => {
    const arrowSize = '6px';
    const arrows = {
      top: {
        top: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        borderLeft: `${arrowSize} solid transparent`,
        borderRight: `${arrowSize} solid transparent`,
        borderTop: `${arrowSize} solid ${currentTheme.colors.surface}`,
      },
      bottom: {
        bottom: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        borderLeft: `${arrowSize} solid transparent`,
        borderRight: `${arrowSize} solid transparent`,
        borderBottom: `${arrowSize} solid ${currentTheme.colors.surface}`,
      },
      left: {
        left: '100%',
        top: '50%',
        transform: 'translateY(-50%)',
        borderTop: `${arrowSize} solid transparent`,
        borderBottom: `${arrowSize} solid transparent`,
        borderLeft: `${arrowSize} solid ${currentTheme.colors.surface}`,
      },
      right: {
        right: '100%',
        top: '50%',
        transform: 'translateY(-50%)',
        borderTop: `${arrowSize} solid transparent`,
        borderBottom: `${arrowSize} solid transparent`,
        borderRight: `${arrowSize} solid ${currentTheme.colors.surface}`,
      }
    };

    return arrows[position] || arrows.top;
  };

  return (
    <div 
      className="tooltip-container"
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
    >
      {children}
      
      <AnimatePresence>
        {isVisible && content && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className="tooltip-content"
            style={{
              position: 'absolute',
              zIndex: 1000,
              maxWidth,
              padding: '8px 12px',
              background: currentTheme.colors.surface,
              color: currentTheme.colors.text,
              border: `1px solid ${currentTheme.colors.border}`,
              borderRadius: '6px',
              fontSize: '0.8rem',
              lineHeight: '1.3',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              backdropFilter: 'blur(10px)',
              whiteSpace: 'pre-wrap',
              ...getPositionStyles()
            }}
          >
            {content}
            
            {/* 화살표 */}
            <div
              className="tooltip-arrow"
              style={{
                position: 'absolute',
                width: 0,
                height: 0,
                ...getArrowStyles()
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// 도움말 아이콘 컴포넌트
export const HelpIcon = ({ content, size = 16, ...tooltipProps }) => {
  const { currentTheme } = useTheme();
  
  return (
    <Tooltip content={content} {...tooltipProps}>
      <div
        className="help-icon"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
          borderRadius: '50%',
          background: currentTheme.colors.accent,
          color: currentTheme.colors.text,
          fontSize: size * 0.6,
          fontWeight: 'bold',
          cursor: 'help',
          marginLeft: '6px'
        }}
      >
        ?
      </div>
    </Tooltip>
  );
};

// 정보 툴팁 컴포넌트  
export const InfoTooltip = ({ 
  title, 
  description, 
  icon = 'ℹ️', 
  children,
  ...tooltipProps 
}) => {
  const content = (
    <div>
      {title && <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{title}</div>}
      {description && <div>{description}</div>}
    </div>
  );
  
  return (
    <Tooltip content={content} {...tooltipProps}>
      {children || (
        <span style={{ cursor: 'help', marginLeft: '4px' }}>
          {icon}
        </span>
      )}
    </Tooltip>
  );
};

export default Tooltip;
import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

// 파도 로딩 애니메이션
export const WaveLoader = ({ size = 60 }) => {
  const { currentTheme } = useTheme();
  
  return (
    <div className="wave-loader" style={{ width: size, height: size }}>
      <motion.div
        className="wave"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.8, 0.3],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          background: `radial-gradient(circle, ${currentTheme.colors.primary}40, transparent)`,
          width: '100%',
          height: '100%',
          borderRadius: '50%'
        }}
      />
      <motion.div
        className="wave"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.8, 0.3, 0.8],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1
        }}
        style={{
          background: `radial-gradient(circle, ${currentTheme.colors.secondary}60, transparent)`,
          width: '80%',
          height: '80%',
          borderRadius: '50%',
          position: 'absolute',
          top: '10%',
          left: '10%'
        }}
      />
    </div>
  );
};

// 풍력 터빈 회전 로더
export const TurbineLoader = ({ size = 80 }) => {
  const { currentTheme } = useTheme();
  
  return (
    <div className="turbine-loader" style={{ width: size, height: size }}>
      {/* 터빈 타워 */}
      <div 
        className="turbine-tower"
        style={{
          width: '4px',
          height: '60%',
          background: currentTheme.colors.text,
          position: 'absolute',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          borderRadius: '2px'
        }}
      />
      
      {/* 회전하는 블레이드 */}
      <motion.div
        className="turbine-blades"
        animate={{ rotate: 360 }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '60%',
          height: '60%'
        }}
      >
        {[0, 120, 240].map((angle, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '2px',
              height: '45%',
              background: currentTheme.colors.primary,
              transformOrigin: '50% 0%',
              transform: `translate(-50%, 0%) rotate(${angle}deg)`,
              borderRadius: '1px'
            }}
          />
        ))}
      </motion.div>
      
      {/* 허브 */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '8px',
          height: '8px',
          background: currentTheme.colors.accent,
          borderRadius: '50%'
        }}
      />
    </div>
  );
};

// 점 로딩 애니메이션
export const DotsLoader = ({ size = 'medium' }) => {
  const { currentTheme } = useTheme();
  
  const sizes = {
    small: 4,
    medium: 6,
    large: 8
  };
  
  const dotSize = sizes[size] || sizes.medium;
  
  return (
    <div className="dots-loader" style={{ display: 'flex', gap: dotSize }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -dotSize * 2, 0],
            opacity: [0.3, 1, 0.3]
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut"
          }}
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            background: currentTheme.colors.primary
          }}
        />
      ))}
    </div>
  );
};

// 진행률 바 로더
export const ProgressLoader = ({ progress = 0, showPercentage = true }) => {
  const { currentTheme } = useTheme();
  
  return (
    <div className="progress-loader">
      <div 
        className="progress-track"
        style={{
          width: '200px',
          height: '8px',
          background: currentTheme.colors.surface,
          borderRadius: '4px',
          overflow: 'hidden'
        }}
      >
        <motion.div
          className="progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{
            height: '100%',
            background: `linear-gradient(90deg, ${currentTheme.colors.primary}, ${currentTheme.colors.secondary})`,
            borderRadius: '4px'
          }}
        />
      </div>
      {showPercentage && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            color: currentTheme.colors.text,
            fontSize: '0.9rem',
            fontWeight: '500',
            marginLeft: '10px'
          }}
        >
          {progress}%
        </motion.span>
      )}
    </div>
  );
};

// 스켈레톤 로더 (카드용)
export const SkeletonCard = ({ width = '100%', height = '120px' }) => {
  const { currentTheme } = useTheme();
  
  return (
    <div 
      className="skeleton-card"
      style={{
        width,
        height,
        background: currentTheme.colors.surface,
        borderRadius: '12px',
        padding: '20px',
        border: `1px solid ${currentTheme.colors.border}`
      }}
    >
      {/* 헤더 스켈레톤 */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        style={{
          width: '60%',
          height: '16px',
          background: currentTheme.colors.border,
          borderRadius: '8px',
          marginBottom: '12px'
        }}
      />
      
      {/* 컨텐츠 스켈레톤 */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
        style={{
          width: '80%',
          height: '12px',
          background: currentTheme.colors.border,
          borderRadius: '6px',
          marginBottom: '8px'
        }}
      />
      
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
        style={{
          width: '40%',
          height: '12px',
          background: currentTheme.colors.border,
          borderRadius: '6px'
        }}
      />
    </div>
  );
};

// 스피너 로더
export const SpinnerLoader = ({ size = 24 }) => {
  const { currentTheme } = useTheme();
  
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      style={{
        width: size,
        height: size,
        border: `3px solid ${currentTheme.colors.surface}`,
        borderTop: `3px solid ${currentTheme.colors.primary}`,
        borderRadius: '50%'
      }}
    />
  );
};

// 로딩 오버레이
export const LoadingOverlay = ({ isVisible, message = "로딩 중...", type = "turbine" }) => {
  const { currentTheme } = useTheme();
  
  if (!isVisible) return null;
  
  const loaderComponents = {
    wave: <WaveLoader size={80} />,
    turbine: <TurbineLoader size={100} />,
    dots: <DotsLoader size="large" />,
    spinner: <SpinnerLoader size={40} />
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="loading-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        gap: '20px'
      }}
    >
      {loaderComponents[type] || loaderComponents.turbine}
      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        style={{
          color: currentTheme.colors.text,
          fontSize: '1.1rem',
          fontWeight: '500',
          textAlign: 'center'
        }}
      >
        {message}
      </motion.p>
    </motion.div>
  );
};

const LoadingAnimations = {
  WaveLoader,
  TurbineLoader,
  DotsLoader,
  ProgressLoader,
  SkeletonCard,
  SpinnerLoader,
  LoadingOverlay
};

export { WaveLoader, TurbineLoader, DotsLoader, ProgressLoader, SkeletonCard, SpinnerLoader, LoadingOverlay };
export default LoadingAnimations;
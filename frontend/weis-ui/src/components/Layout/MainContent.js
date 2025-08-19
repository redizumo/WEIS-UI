import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../contexts/ThemeContext';
import ParameterForm from '../ParameterForm';
import ExpertParameterForm from '../ExpertParameterForm';
import AnalysisStatus from '../AnalysisStatus';
import ResultsVisualization from '../ResultsVisualization';
import Dashboard from '../Dashboard';

const MainContent = ({ 
  activeView, 
  setActiveView,
  currentJob, 
  completedJobs, 
  handleAnalysisStart, 
  handleAnalysisComplete,
  handleNewAnalysis,
  handleViewResults
}) => {
  const { currentTheme } = useTheme();
  

  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    in: { opacity: 1, x: 0 },
    out: { opacity: 0, x: -20 }
  };

  const pageTransition = {
    type: 'tween',
    ease: 'anticipate',
    duration: 0.4
  };

  return (
    <main 
      className="main-content"
      style={{
        background: currentTheme.colors.background,
        color: currentTheme.colors.text
      }}
    >
      <AnimatePresence mode="wait">
        {activeView === 'home' && (
          <HomePage 
            key="home" 
            variants={pageVariants}
            transition={pageTransition}
            completedJobs={completedJobs}
            currentJob={currentJob}
            setActiveView={setActiveView}
          />
        )}

        {activeView === 'beginner' && (
          <motion.div
            key="beginner"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="page-container"
          >
            <div className="page-header">
              <h2>🔧 초보자 해석</h2>
              <p>기본적인 파라미터로 간단하게 해석을 시작해보세요</p>
            </div>
            <ParameterForm onAnalysisStart={handleAnalysisStart} />
            
            {completedJobs.length > 0 && (
              <RecentJobs 
                completedJobs={completedJobs} 
                handleViewResults={handleViewResults}
              />
            )}
          </motion.div>
        )}

        {activeView === 'expert' && (
          <motion.div
            key="expert"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="page-container"
          >
            <div className="page-header">
              <h2>⚙️ 전문가 해석</h2>
              <p>상세한 파라미터 설정으로 고급 해석을 수행하세요</p>
            </div>
            <ExpertParameterForm onAnalysisStart={handleAnalysisStart} />
          </motion.div>
        )}

        {activeView === 'status' && currentJob && (
          <motion.div
            key="status"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="page-container"
          >
            <div className="page-header">
              <h2>⏳ 해석 진행 상태</h2>
              <p>현재 실행 중인 해석의 진행 상황을 모니터링합니다</p>
            </div>
            <AnalysisStatus 
              jobId={currentJob.jobId} 
              onComplete={handleAnalysisComplete}
            />
            <JobDetails currentJob={currentJob} />
          </motion.div>
        )}

        {activeView === 'results' && completedJobs.length > 0 && (
          <motion.div
            key="results"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="page-container"
          >
            <div className="page-header">
              <h2>📊 해석 결과</h2>
              <p>완료된 해석의 상세 결과를 확인하세요</p>
            </div>
            <ResultsVisualization jobId={completedJobs[0].jobId} />
            <div className="page-actions">
              <button 
                className="new-analysis-btn"
                onClick={handleNewAnalysis}
              >
                🆕 새로운 해석 시작
              </button>
            </div>
          </motion.div>
        )}

        {activeView === 'dashboard' && completedJobs.length > 0 && (
          <motion.div
            key="dashboard"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="page-container"
          >
            <div className="page-header">
              <h2>🎛️ 고급 대시보드</h2>
              <p>3D 시각화와 통합 분석 대시보드</p>
            </div>
            <Dashboard 
              analysisData={completedJobs[0].jobData}
              isLive={false}
            />
          </motion.div>
        )}

        {activeView === 'history' && (
          <HistoryPage 
            key="history" 
            variants={pageVariants}
            transition={pageTransition}
            completedJobs={completedJobs}
          />
        )}

        {activeView === 'settings' && (
          <SettingsPage 
            key="settings" 
            variants={pageVariants}
            transition={pageTransition}
          />
        )}
      </AnimatePresence>
    </main>
  );
};

// 홈페이지 컴포넌트
const HomePage = ({ variants, transition, completedJobs, currentJob, setActiveView }) => {

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={variants}
      transition={transition}
      className="page-container home-page"
    >
      <div className="welcome-section">
        <h1>환영합니다! 🌊</h1>
        <p>NREL WEIS 해상풍력 통합 해석 시스템에 오신 것을 환영합니다.</p>
        
        <div className="quick-actions">
          <div className="action-card">
            <h3>🔧 빠른 시작</h3>
            <p>초보자용 간단한 해석으로 시작해보세요</p>
            <button 
              className="action-btn"
              onClick={() => setActiveView('beginner')}
            >
              초보자 해석 시작
            </button>
          </div>
          
          <div className="action-card">
            <h3>⚙️ 고급 설정</h3>
            <p>전문가용 상세 파라미터 설정</p>
            <button 
              className="action-btn"
              onClick={() => setActiveView('expert')}
            >
              전문가 해석 시작
            </button>
          </div>
        </div>
      </div>

      <div className="status-overview">
        <div className="overview-card">
          <h3>📊 해석 현황</h3>
          <div className="stats">
            <div className="stat-item">
              <span className="stat-value">{completedJobs.length}</span>
              <span className="stat-label">완료된 해석</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{currentJob ? 1 : 0}</span>
              <span className="stat-label">진행 중</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// 최근 작업 컴포넌트
const RecentJobs = ({ completedJobs, handleViewResults }) => {
  const { currentTheme } = useTheme();

  return (
    <div 
      className="recent-jobs-section"
      style={{
        background: currentTheme.colors.surface,
        borderColor: currentTheme.colors.border
      }}
    >
      <h3>📂 최근 완료된 해석</h3>
      <div className="job-list">
        {completedJobs.slice(0, 3).map((job, index) => (
          <div key={job.jobId} className="job-item">
            <div className="job-info">
              <span className="job-id">#{job.jobId.slice(0, 8)}</span>
              <span className="job-time">
                {job.completedTime.toLocaleString('ko-KR')}
              </span>
            </div>
            <button 
              className="view-btn"
              onClick={() => handleViewResults(job.jobId)}
            >
              결과 보기
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 작업 세부정보 컴포넌트
const JobDetails = ({ currentJob }) => {
  const { currentTheme } = useTheme();

  return (
    <div 
      className="job-details-section"
      style={{
        background: currentTheme.colors.surface,
        borderColor: currentTheme.colors.border
      }}
    >
      <h3>🔍 해석 정보</h3>
      <div className="details-grid">
        <div className="detail-item">
          <strong>시작 시간:</strong>
          {currentJob.startTime.toLocaleString('ko-KR')}
        </div>
        <div className="detail-item">
          <strong>로터 직경:</strong>
          {currentJob.parameters.rotor_diameter} m
        </div>
        <div className="detail-item">
          <strong>허브 높이:</strong>
          {currentJob.parameters.hub_height} m
        </div>
        <div className="detail-item">
          <strong>정격 출력:</strong>
          {currentJob.parameters.rated_power} kW
        </div>
      </div>
    </div>
  );
};


// 이력 페이지 (임시)
const HistoryPage = ({ variants, transition, completedJobs }) => {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={variants}
      transition={transition}
      className="page-container"
    >
      <div className="page-header">
        <h2>📂 해석 이력</h2>
        <p>과거에 수행된 모든 해석 결과를 관리합니다</p>
      </div>
      <div className="history-placeholder">
        <p>총 {completedJobs.length}개의 해석 이력이 있습니다.</p>
      </div>
    </motion.div>
  );
};

// 설정 페이지 (임시)
const SettingsPage = ({ variants, transition }) => {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={variants}
      transition={transition}
      className="page-container"
    >
      <div className="page-header">
        <h2>⚙️ 설정</h2>
        <p>애플리케이션 설정을 관리합니다</p>
      </div>
      <div className="settings-placeholder">
        <h3>테마 설정</h3>
        <p>상단 메뉴에서 테마를 변경할 수 있습니다.</p>
        
        <h3>해석 설정</h3>
        <p>기본 해석 파라미터 및 환경설정</p>
      </div>
    </motion.div>
  );
};

export default MainContent;
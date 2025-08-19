import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ThemeProvider } from './contexts/ThemeContext';
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import MainContent from './components/Layout/MainContent';
import './App.css';
import './components/Components.css';
import './styles/themes.css';
import './components/Layout/Layout.css';

const API_BASE_URL = 'http://localhost:8000';

function AppContent() {
  const [serverStatus, setServerStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentJob, setCurrentJob] = useState(null);
  const [completedJobs, setCompletedJobs] = useState([]);
  const [activeView, setActiveView] = useState('home'); // 'home', 'beginner', 'expert', 'status', 'results', 'dashboard', 'history', 'settings'
  

  useEffect(() => {
    checkServerConnection();
  }, []);

  const checkServerConnection = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/`);
      setServerStatus(response.data);
      setError(null);
    } catch (err) {
      setError('백엔드 서버에 연결할 수 없습니다. 서버가 실행 중인지 확인해주세요.');
      console.error('서버 연결 오류:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalysisStart = (jobId, parameters) => {
    setCurrentJob({ jobId, parameters, startTime: new Date() });
    setActiveView('status');
  };

  const handleAnalysisComplete = (jobId, jobData) => {
    const completedJob = {
      jobId,
      jobData,
      completedTime: new Date()
    };
    
    setCompletedJobs(prev => [completedJob, ...prev.slice(0, 4)]); // 최대 5개 유지
    setCurrentJob(null);
    setActiveView('results');
  };

  const handleNewAnalysis = () => {
    setCurrentJob(null);
    setActiveView('beginner');
  };

  const handleViewResults = (jobId) => {
    setActiveView('results');
    // 해당 작업 결과로 전환하는 로직 추가 가능
  };

  if (loading) {
    return (
      <div className="App">
        <div className="app-layout">
          <div 
            className="loading-screen"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100vh',
              background: 'var(--color-background)',
              color: 'var(--color-text)'
            }}
          >
            <div className="spinner"></div>
            <h2>🔄 서버 연결 중...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="App">
        <div className="app-layout">
          <div 
            className="error-screen"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100vh',
              background: 'var(--color-background)',
              color: 'var(--color-text)',
              padding: '40px'
            }}
          >
            <h2>❌ 연결 오류</h2>
            <p style={{ marginBottom: '20px', textAlign: 'center' }}>{error}</p>
            <button 
              onClick={checkServerConnection}
              style={{
                background: 'var(--color-primary)',
                color: 'var(--color-text)',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              다시 시도
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="app-layout">
        <Header serverStatus={serverStatus} />
        
        <div className="app-body">
          <Sidebar 
            activeView={activeView}
            setActiveView={setActiveView}
            currentJob={currentJob}
            completedJobs={completedJobs}
          />
          
          <MainContent 
            activeView={activeView}
            setActiveView={setActiveView}
            currentJob={currentJob}
            completedJobs={completedJobs}
            handleAnalysisStart={handleAnalysisStart}
            handleAnalysisComplete={handleAnalysisComplete}
            handleNewAnalysis={handleNewAnalysis}
            handleViewResults={handleViewResults}
          />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
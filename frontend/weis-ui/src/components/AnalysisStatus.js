import React, { useState, useEffect } from 'react';
import axios from 'axios';
// import { TurbineLoader, ProgressLoader } from './LoadingAnimations';
// import { InfoTooltip } from './Tooltip';
// import { useTheme } from '../contexts/ThemeContext';

const API_BASE_URL = 'http://localhost:8000';

const AnalysisStatus = ({ jobId, onComplete }) => {
  // const { currentTheme } = useTheme();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!jobId) return;

    const checkStatus = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/analysis/${jobId}/status`);
        const jobData = response.data.job;
        
        setStatus(jobData);
        setError(null);

        // 해석이 완료되었으면 상위 컴포넌트에 알림
        if (jobData.status === 'completed') {
          onComplete(jobId, jobData);
        }
      } catch (err) {
        setError('상태 확인 중 오류가 발생했습니다');
        console.error('상태 확인 오류:', err);
      } finally {
        setLoading(false);
      }
    };

    // 초기 상태 확인
    checkStatus();

    // 해석이 진행 중일 때만 폴링
    const interval = setInterval(() => {
      if (status?.status === 'completed' || status?.status === 'failed') {
        clearInterval(interval);
        return;
      }
      checkStatus();
    }, 2000); // 2초마다 상태 확인

    return () => clearInterval(interval);
  }, [jobId, status?.status, onComplete]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'running': return '🔄';
      case 'completed': return '✅';
      case 'failed': return '❌';
      default: return '❓';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffa500';
      case 'running': return '#2196f3';
      case 'completed': return '#4caf50';
      case 'failed': return '#f44336';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return '대기 중';
      case 'running': return '실행 중';
      case 'completed': return '완료';
      case 'failed': return '실패';
      default: return '알 수 없음';
    }
  };

  if (loading) {
    return (
      <div className="analysis-status loading">
        <div className="spinner"></div>
        <p>해석 상태를 확인하는 중...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analysis-status error">
        <p>❌ {error}</p>
      </div>
    );
  }

  if (!status) {
    return null;
  }

  const progress = status.progress || 0;
  const statusColor = getStatusColor(status.status);

  return (
    <div className="analysis-status">
      <div className="status-header">
        <h3>
          {getStatusIcon(status.status)} 해석 상태: {getStatusText(status.status)}
        </h3>
        <div className="job-id">
          작업 ID: <code>{status.job_id}</code>
        </div>
      </div>

      <div className="progress-section">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ 
              width: `${progress}%`, 
              backgroundColor: statusColor 
            }}
          ></div>
        </div>
        <div className="progress-text">{progress.toFixed(1)}%</div>
      </div>

      {status.message && (
        <div className="status-message">
          <p>{status.message}</p>
        </div>
      )}

      <div className="status-details">
        <div className="detail-item">
          <strong>시작 시간:</strong> 
          {new Date(status.created_at).toLocaleString('ko-KR')}
        </div>
        
        {status.completed_at && (
          <div className="detail-item">
            <strong>완료 시간:</strong> 
            {new Date(status.completed_at).toLocaleString('ko-KR')}
          </div>
        )}

        {status.status === 'completed' && status.completed_at && (
          <div className="detail-item">
            <strong>소요 시간:</strong> 
            {Math.round((new Date(status.completed_at) - new Date(status.created_at)) / 1000)}초
          </div>
        )}
      </div>

      {status.status === 'running' && (
        <div className="running-animation">
          <div className="dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p>WEIS 해석이 진행 중입니다...</p>
        </div>
      )}

      {status.status === 'failed' && (
        <div className="error-details">
          <h4>❌ 오류 정보</h4>
          <p>{status.error || '알 수 없는 오류가 발생했습니다.'}</p>
        </div>
      )}
    </div>
  );
};

export default AnalysisStatus;
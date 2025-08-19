import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import axios from 'axios';
import ExpertVisualization from './ExpertVisualization';

const API_BASE_URL = 'http://localhost:8000';

const ResultsVisualization = ({ jobId }) => {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('platform');

  useEffect(() => {
    if (!jobId) return;

    const fetchResults = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/analysis/${jobId}/results`);
        setResults(response.data);
        setError(null);
      } catch (err) {
        setError('결과를 불러오는데 실패했습니다');
        console.error('결과 불러오기 오류:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [jobId]);

  if (loading) {
    return (
      <div className="results-loading">
        <div className="spinner"></div>
        <p>해석 결과를 불러오는 중...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="results-error">
        <p>❌ {error}</p>
      </div>
    );
  }

  if (!results || !results.results) {
    return (
      <div className="results-empty">
        <p>해석 결과가 없습니다.</p>
      </div>
    );
  }

  const { results: data } = results;

  // 전문가 해석 결과인지 확인
  const isExpertAnalysis = results.analysis_type === 'expert' || 
                           results.metadata?.analysis_type === 'expert' ||
                           (data.mooring_tension && data.statistics && data.dlc_results);

  // 전문가 결과인 경우 ExpertVisualization 컴포넌트 사용
  if (isExpertAnalysis) {
    return <ExpertVisualization analysisData={results} analysisType="expert" />;
  }

  // 차트 데이터 준비
  const prepareTimeSeriesData = () => {
    if (!data.time || !data.platform_motion) return [];

    return data.time.slice(0, 100).map((time, index) => ({
      time: time.toFixed(1),
      surge: data.platform_motion.surge[index]?.toFixed(3) || 0,
      heave: data.platform_motion.heave[index]?.toFixed(3) || 0,
      pitch: data.platform_motion.pitch[index]?.toFixed(3) || 0,
    }));
  };

  const prepareMooringData = () => {
    if (!data.time || !data.mooring_tension) return [];

    return data.time.slice(0, 100).map((time, index) => ({
      time: time.toFixed(1),
      line_1: data.mooring_tension.line_1[index]?.toFixed(1) || 0,
      line_2: data.mooring_tension.line_2[index]?.toFixed(1) || 0,
      line_3: data.mooring_tension.line_3[index]?.toFixed(1) || 0,
    }));
  };

  const preparePowerData = () => {
    if (!data.time || !data.turbine_performance) return [];

    return data.time.slice(0, 100).map((time, index) => ({
      time: time.toFixed(1),
      power: data.turbine_performance.power_output[index]?.toFixed(1) || 0,
    }));
  };

  const prepareStatisticsData = () => {
    if (!data.statistics) return [];

    return [
      { name: 'Max Surge', value: data.statistics.max_surge?.toFixed(2) || 0, unit: 'm' },
      { name: 'Max Heave', value: data.statistics.max_heave?.toFixed(2) || 0, unit: 'm' },
      { name: 'Max Pitch', value: data.statistics.max_pitch?.toFixed(2) || 0, unit: 'deg' },
      { name: 'Max Mooring Tension', value: data.statistics.max_mooring_tension?.toFixed(0) || 0, unit: 'kN' },
      { name: 'Capacity Factor', value: data.statistics.capacity_factor?.toFixed(1) || 0, unit: '%' },
    ];
  };

  const timeSeriesData = prepareTimeSeriesData();
  const mooringData = prepareMooringData();
  const powerData = preparePowerData();
  const statisticsData = prepareStatisticsData();

  const tabs = [
    { id: 'platform', label: '플랫폼 움직임', icon: '🌊' },
    { id: 'mooring', label: '무어링 장력', icon: '⚓' },
    { id: 'power', label: '전력 출력', icon: '⚡' },
    { id: 'statistics', label: '통계', icon: '📊' },
  ];

  return (
    <div className="results-visualization">
      <div className="results-header">
        <h2>📈 해석 결과</h2>
        <div className="job-info">
          <span>작업 ID: <code>{jobId}</code></span>
          <span>완료 시간: {new Date().toLocaleString('ko-KR')}</span>
        </div>
      </div>

      <div className="results-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="results-content">
        {activeTab === 'platform' && (
          <div className="chart-section">
            <h3>🌊 플랫폼 움직임 (시간 변화)</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" label={{ value: '시간 (s)', position: 'insideBottom', offset: -10 }} />
                <YAxis label={{ value: '변위 (m)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="surge" stroke="#2196f3" strokeWidth={2} name="Surge" />
                <Line type="monotone" dataKey="heave" stroke="#4caf50" strokeWidth={2} name="Heave" />
                <Line type="monotone" dataKey="pitch" stroke="#ff9800" strokeWidth={2} name="Pitch" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'mooring' && (
          <div className="chart-section">
            <h3>⚓ 무어링 라인 장력 (시간 변화)</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={mooringData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" label={{ value: '시간 (s)', position: 'insideBottom', offset: -10 }} />
                <YAxis label={{ value: '장력 (kN)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="line_1" stroke="#f44336" strokeWidth={2} name="Line 1" />
                <Line type="monotone" dataKey="line_2" stroke="#9c27b0" strokeWidth={2} name="Line 2" />
                <Line type="monotone" dataKey="line_3" stroke="#3f51b5" strokeWidth={2} name="Line 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'power' && (
          <div className="chart-section">
            <h3>⚡ 터빈 전력 출력 (시간 변화)</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={powerData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" label={{ value: '시간 (s)', position: 'insideBottom', offset: -10 }} />
                <YAxis label={{ value: '전력 (kW)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="power" stroke="#4caf50" strokeWidth={2} name="Power Output" />
              </LineChart>
            </ResponsiveContainer>

            <div className="power-summary">
              <div className="summary-card">
                <h4>평균 출력</h4>
                <p>{data.turbine_performance?.avg_power?.toFixed(1) || 0} kW</p>
              </div>
              <div className="summary-card">
                <h4>최대 출력</h4>
                <p>{data.turbine_performance?.max_power?.toFixed(1) || 0} kW</p>
              </div>
              <div className="summary-card">
                <h4>용량 계수</h4>
                <p>{data.statistics?.capacity_factor?.toFixed(1) || 0}%</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'statistics' && (
          <div className="chart-section">
            <h3>📊 해석 결과 통계</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={statisticsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value, name, props) => [`${value} ${props.payload.unit}`, name]} />
                <Bar dataKey="value" fill="#2196f3" />
              </BarChart>
            </ResponsiveContainer>

            <div className="statistics-summary">
              {statisticsData.map((stat, index) => (
                <div key={index} className="stat-item">
                  <span className="stat-name">{stat.name}</span>
                  <span className="stat-value">{stat.value} {stat.unit}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="results-actions">
        <button className="download-btn" onClick={() => {
          const dataStr = JSON.stringify(results, null, 2);
          const dataBlob = new Blob([dataStr], {type: 'application/json'});
          const url = URL.createObjectURL(dataBlob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `weis_results_${jobId}.json`;
          link.click();
        }}>
          💾 결과 다운로드 (JSON)
        </button>
      </div>
    </div>
  );
};

export default ResultsVisualization;
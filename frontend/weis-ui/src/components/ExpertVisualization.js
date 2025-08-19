import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useTheme } from '../contexts/ThemeContext';

const ExpertVisualization = ({ analysisData, analysisType = 'expert' }) => {
  const { currentTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('platform');
  const [timeRange, setTimeRange] = useState([0, 600]);
  
  if (!analysisData || !analysisData.results) {
    return (
      <div className="expert-visualization">
        <div className="no-data-message">
          <h3>📊 전문가 결과 분석</h3>
          <p>해석 결과가 없습니다. 먼저 전문가 해석을 실행해주세요.</p>
        </div>
      </div>
    );
  }

  const results = analysisData.results;
  const statistics = results.statistics || {};
  
  // 시간 범위 필터링
  const getFilteredData = (dataArray, timeArray) => {
    const startIdx = Math.floor((timeRange[0] / 600) * dataArray.length);
    const endIdx = Math.floor((timeRange[1] / 600) * dataArray.length);
    return {
      time: timeArray.slice(startIdx, endIdx),
      data: dataArray.slice(startIdx, endIdx)
    };
  };

  const tabs = [
    { id: 'platform', label: '🌊 플랫폼 운동', description: 'Platform Motion Analysis' },
    { id: 'mooring', label: '⚓ 무어링 장력', description: 'Mooring Tension Analysis' },
    { id: 'power', label: '⚡ 발전 성능', description: 'Power Generation Analysis' },
    { id: 'loads', label: '🔧 하중 분석', description: 'Structural Loads Analysis' },
    { id: 'comparison', label: '📈 종합 비교', description: 'Comparative Analysis' }
  ];

  return (
    <div 
      className="expert-visualization"
      style={{
        background: currentTheme.colors.surface,
        borderColor: currentTheme.colors.border,
        color: currentTheme.colors.text
      }}
    >
      <div className="visualization-header">
        <h3>📊 전문가 해석 결과 분석</h3>
        <div className="analysis-summary">
          <div className="summary-stats">
            <div className="stat-item">
              <span className="stat-label">해석 타입:</span>
              <span className="stat-value">{analysisType === 'expert' ? '전문가' : '초보자'}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">시뮬레이션 시간:</span>
              <span className="stat-value">{results.time?.length ? (results.time[results.time.length - 1]).toFixed(1) : 600}초</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">용량계수:</span>
              <span className="stat-value">{statistics.capacity_factor?.toFixed(1) || 'N/A'}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 시간 범위 선택 */}
      <div className="time-range-control">
        <label>분석 시간 범위 (초):</label>
        <div className="range-inputs">
          <input
            type="number"
            min="0"
            max="600"
            value={timeRange[0]}
            onChange={(e) => setTimeRange([parseInt(e.target.value), timeRange[1]])}
          />
          <span>~</span>
          <input
            type="number"
            min="0"
            max="600"
            value={timeRange[1]}
            onChange={(e) => setTimeRange([timeRange[0], parseInt(e.target.value)])}
          />
        </div>
      </div>

      {/* 탭 네비게이션 */}
      <div className="visualization-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: activeTab === tab.id ? currentTheme.colors.primary : 'transparent',
              color: activeTab === tab.id ? currentTheme.colors.text : currentTheme.colors.textSecondary,
              borderColor: currentTheme.colors.border
            }}
          >
            <div className="tab-content">
              <span className="tab-label">{tab.label}</span>
              <span className="tab-description">{tab.description}</span>
            </div>
          </button>
        ))}
      </div>

      {/* 컨텐츠 영역 */}
      <div className="visualization-content">
        {activeTab === 'platform' && <PlatformMotionCharts results={results} timeRange={timeRange} currentTheme={currentTheme} getFilteredData={getFilteredData} />}
        {activeTab === 'mooring' && <MooringTensionCharts results={results} timeRange={timeRange} currentTheme={currentTheme} getFilteredData={getFilteredData} />}
        {activeTab === 'power' && <PowerGenerationCharts results={results} timeRange={timeRange} currentTheme={currentTheme} getFilteredData={getFilteredData} />}
        {activeTab === 'loads' && <LoadAnalysisCharts results={results} timeRange={timeRange} currentTheme={currentTheme} getFilteredData={getFilteredData} />}
        {activeTab === 'comparison' && <ComparisonCharts results={results} statistics={statistics} currentTheme={currentTheme} />}
      </div>
    </div>
  );
};

// 플랫폼 운동 차트
const PlatformMotionCharts = ({ results, timeRange, currentTheme, getFilteredData }) => {
  const motionData = results.platform_motion || {};
  
  const surgeData = getFilteredData(motionData.surge || [], results.time || []);
  const heaveData = getFilteredData(motionData.heave || [], results.time || []);
  const pitchData = getFilteredData(motionData.pitch || [], results.time || []);

  // Recharts는 별도 설정 불필요

  const motionChartData = surgeData.time.map((time, index) => ({
    time: time,
    surge: surgeData.data[index] || 0,
    heave: heaveData.data[index] || 0,
    pitch: pitchData.data[index] || 0
  }));

  return (
    <div className="motion-charts">
      <div className="chart-section">
        <h4>🌊 플랫폼 6자유도 운동</h4>
        <div className="chart-container large">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={motionChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={currentTheme.colors.border} />
              <XAxis dataKey="time" label={{ value: '시간 (초)', position: 'insideBottom', offset: -10 }} />
              <YAxis label={{ value: '변위 (m)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="surge" stroke="#ff6b6b" strokeWidth={2} name="Surge (전후동요)" />
              <Line type="monotone" dataKey="heave" stroke="#4ecdc4" strokeWidth={2} name="Heave (상하동요)" />
              <Line type="monotone" dataKey="pitch" stroke="#45b7d1" strokeWidth={2} name="Pitch (종동요)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="motion-stats">
        <h4>📊 운동 통계</h4>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-title">최대 Surge</div>
            <div className="stat-value">{Math.max(...surgeData.data).toFixed(2)} m</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">최대 Heave</div>
            <div className="stat-value">{Math.max(...heaveData.data).toFixed(2)} m</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">최대 Pitch</div>
            <div className="stat-value">{Math.max(...pitchData.data).toFixed(2)} rad</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">RMS Surge</div>
            <div className="stat-value">{Math.sqrt(surgeData.data.reduce((sum, x) => sum + x*x, 0) / surgeData.data.length).toFixed(2)} m</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 무어링 장력 차트
const MooringTensionCharts = ({ results, timeRange, currentTheme, getFilteredData }) => {
  const mooringData = results.mooring_tension || {};
  
  const line1Data = getFilteredData(mooringData.line_1 || [], results.time || []);
  const line2Data = getFilteredData(mooringData.line_2 || [], results.time || []);
  const line3Data = getFilteredData(mooringData.line_3 || [], results.time || []);

  const tensionChartData = line1Data.time.map((time, index) => ({
    time: time,
    line1: line1Data.data[index] || 0,
    line2: line2Data.data[index] || 0,
    line3: line3Data.data[index] || 0
  }));

  // Recharts는 별도 설정 불필요

  return (
    <div className="mooring-charts">
      <div className="chart-section">
        <h4>⚓ 무어링 장력 시계열</h4>
        <div className="chart-container large">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={tensionChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={currentTheme.colors.border} />
              <XAxis dataKey="time" label={{ value: '시간 (초)', position: 'insideBottom', offset: -10 }} />
              <YAxis label={{ value: '장력 (kN)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="line1" stroke="#ff9f43" strokeWidth={2} name="무어링 라인 1" />
              <Line type="monotone" dataKey="line2" stroke="#10ac84" strokeWidth={2} name="무어링 라인 2" />
              <Line type="monotone" dataKey="line3" stroke="#5f27cd" strokeWidth={2} name="무어링 라인 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="tension-analysis">
        <h4>🔍 장력 분석</h4>
        <div className="analysis-grid">
          <div className="analysis-card">
            <div className="card-title">최대 장력 분포</div>
            <div className="tension-bars">
              {[line1Data.data, line2Data.data, line3Data.data].map((lineData, idx) => (
                <div key={idx} className="tension-bar">
                  <span>라인 {idx + 1}</span>
                  <div className="bar-container">
                    <div 
                      className="bar-fill"
                      style={{ 
                        width: `${(Math.max(...lineData) / 1200) * 100}%`,
                        background: ['#ff9f43', '#10ac84', '#5f27cd'][idx]
                      }}
                    ></div>
                  </div>
                  <span>{Math.max(...lineData).toFixed(1)} kN</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 발전 성능 차트  
const PowerGenerationCharts = ({ results, timeRange, currentTheme, getFilteredData }) => {
  const powerData = results.turbine_performance || {};
  const powerOutput = getFilteredData(powerData.power_output || [], results.time || []);
  
  const powerChartData = powerOutput.time.map((time, index) => ({
    time: time,
    power: powerOutput.data[index] || 0
  }));

  // Recharts는 별도 설정 불필요

  return (
    <div className="power-charts">
      <div className="chart-section">
        <h4>⚡ 발전량 시계열</h4>
        <div className="chart-container large">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={powerChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={currentTheme.colors.border} />
              <XAxis dataKey="time" label={{ value: '시간 (초)', position: 'insideBottom', offset: -10 }} />
              <YAxis label={{ value: '발전량 (kW)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="power" stroke="#feca57" strokeWidth={2} name="발전량 (kW)" fill="true" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="power-stats">
        <h4>📈 발전 성능 지표</h4>
        <div className="performance-grid">
          <div className="perf-card">
            <div className="perf-title">평균 발전량</div>
            <div className="perf-value">{powerData.avg_power?.toFixed(1) || 'N/A'} kW</div>
          </div>
          <div className="perf-card">
            <div className="perf-title">최대 발전량</div>
            <div className="perf-value">{powerData.max_power?.toFixed(1) || 'N/A'} kW</div>
          </div>
          <div className="perf-card">
            <div className="perf-title">용량계수</div>
            <div className="perf-value">{((powerData.avg_power || 0) / 5000 * 100).toFixed(1)}%</div>
          </div>
          <div className="perf-card">
            <div className="perf-title">총 발전량</div>
            <div className="perf-value">{((powerData.avg_power || 0) * (powerOutput.time.length || 600) / 3600).toFixed(1)} kWh</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 하중 분석 차트
const LoadAnalysisCharts = ({ results, timeRange, currentTheme }) => {
  // 가상의 하중 데이터 (실제로는 WEIS에서 제공되는 데이터 사용)
  const loadData = {
    towerBase: results.time?.map((t, i) => 15000 + 3000 * Math.sin(t * 0.1) + 500 * Math.random()) || [],
    bladeRoot: results.time?.map((t, i) => 8000 + 1500 * Math.sin(t * 0.15) + 300 * Math.random()) || [],
    nacelle: results.time?.map((t, i) => 2000 + 400 * Math.sin(t * 0.2) + 100 * Math.random()) || []
  };

  const loadChartData = results.time?.slice(0, 100).map((time, index) => ({
    time: time,
    towerBase: loadData.towerBase[index] || 0,
    bladeRoot: loadData.bladeRoot[index] || 0,
    nacelle: loadData.nacelle[index] || 0
  })) || [];

  return (
    <div className="load-charts">
      <div className="chart-section">
        <h4>🔧 구조 하중 분석</h4>
        <div className="chart-container large">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={loadChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={currentTheme.colors.border} />
              <XAxis dataKey="time" label={{ value: '시간 (초)', position: 'insideBottom', offset: -10 }} />
              <YAxis label={{ value: '하중 (kN)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="towerBase" stroke="#eb4d4b" strokeWidth={2} name="타워 기저부 (kN)" />
              <Line type="monotone" dataKey="bladeRoot" stroke="#6c5ce7" strokeWidth={2} name="블레이드 루트 (kN)" />
              <Line type="monotone" dataKey="nacelle" stroke="#00b894" strokeWidth={2} name="나셀 (kN)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// 종합 비교 차트
const ComparisonCharts = ({ results, statistics, currentTheme }) => {
  const comparisonData = [
    { name: 'Max Surge', value: statistics.max_surge || 0, unit: 'm' },
    { name: 'Max Heave', value: statistics.max_heave || 0, unit: 'm' },
    { name: 'Max Pitch', value: statistics.max_pitch || 0, unit: 'rad' },
    { name: 'Max Tension', value: (statistics.max_mooring_tension || 0) / 100, unit: 'kN (x100)' },
    { name: 'Capacity Factor', value: (statistics.capacity_factor || 0) / 10, unit: '% (x10)' }
  ];

  return (
    <div className="comparison-charts">
      <div className="chart-section">
        <h4>📈 종합 성능 지표</h4>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke={currentTheme.colors.border} />
              <XAxis dataKey="name" />
              <YAxis label={{ value: '정규화된 값', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value, name, props) => [`${value} ${props.payload.unit}`, name]} />
              <Bar dataKey="value" fill="#61dafb" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ExpertVisualization;
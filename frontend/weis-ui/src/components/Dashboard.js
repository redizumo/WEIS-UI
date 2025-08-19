import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import Platform3D from './Platform3D';

const Dashboard = ({ analysisData, isLive = false }) => {
  const [selectedMetric, setSelectedMetric] = useState('overview');
  const [timeRange, setTimeRange] = useState('full');
  const [isAnimating, setIsAnimating] = useState(false);

  // 실시간 데이터 시뮬레이션
  useEffect(() => {
    if (isLive) {
      const interval = setInterval(() => {
        // 실시간 데이터 업데이트 로직
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isLive]);

  if (!analysisData || !analysisData.results) {
    return (
      <div className="dashboard-empty">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="empty-state"
        >
          <div className="empty-icon">📊</div>
          <h3>대시보드 데이터 없음</h3>
          <p>해석을 완료한 후 대시보드를 확인할 수 있습니다.</p>
        </motion.div>
      </div>
    );
  }

  const { results } = analysisData;
  
  // 데이터 처리
  const processedData = {
    timeSeries: prepareTimeSeriesData(results, timeRange),
    statistics: prepareStatisticsData(results),
    performance: preparePerformanceData(results),
    safety: prepareSafetyData(results)
  };

  return (
    <div className="dashboard">
      {/* 대시보드 헤더 */}
      <DashboardHeader 
        selectedMetric={selectedMetric}
        setSelectedMetric={setSelectedMetric}
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        isAnimating={isAnimating}
        setIsAnimating={setIsAnimating}
        isLive={isLive}
      />

      {/* 메트릭 개요 카드들 */}
      <MetricCards statistics={processedData.statistics} />

      {/* 메인 컨텐츠 영역 */}
      <div className="dashboard-content">
        <AnimatePresence mode="wait">
          {selectedMetric === 'overview' && (
            <OverviewSection 
              key="overview"
              data={processedData}
              isAnimating={isAnimating}
            />
          )}
          {selectedMetric === 'platform' && (
            <PlatformSection 
              key="platform"
              data={processedData}
              analysisData={analysisData}
              isAnimating={isAnimating}
            />
          )}
          {selectedMetric === 'turbine' && (
            <TurbineSection 
              key="turbine"
              data={processedData}
            />
          )}
          {selectedMetric === 'safety' && (
            <SafetySection 
              key="safety"
              data={processedData}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// 대시보드 헤더
const DashboardHeader = ({ selectedMetric, setSelectedMetric, timeRange, setTimeRange, isAnimating, setIsAnimating, isLive }) => {
  const metrics = [
    { id: 'overview', label: '전체 개요', icon: '📊' },
    { id: 'platform', label: '플랫폼', icon: '🌊' },
    { id: 'turbine', label: '터빈', icon: '⚡' },
    { id: 'safety', label: '안전성', icon: '🛡️' }
  ];

  const timeRanges = [
    { value: 'full', label: '전체' },
    { value: '100', label: '최근 100초' },
    { value: '50', label: '최근 50초' },
    { value: '20', label: '최근 20초' }
  ];

  return (
    <div className="dashboard-header">
      <div className="header-left">
        <h2>🎛️ 실시간 대시보드</h2>
        {isLive && (
          <div className="live-indicator">
            <span className="live-dot"></span>
            LIVE
          </div>
        )}
      </div>

      <div className="header-controls">
        {/* 메트릭 선택 */}
        <div className="metric-tabs">
          {metrics.map(metric => (
            <motion.button
              key={metric.id}
              className={`metric-tab ${selectedMetric === metric.id ? 'active' : ''}`}
              onClick={() => setSelectedMetric(metric.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>{metric.icon}</span>
              {metric.label}
            </motion.button>
          ))}
        </div>

        {/* 시간 범위 선택 */}
        <select 
          value={timeRange} 
          onChange={(e) => setTimeRange(e.target.value)}
          className="time-range-select"
        >
          {timeRanges.map(range => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>

        {/* 애니메이션 토글 */}
        <motion.button
          className={`animation-toggle ${isAnimating ? 'active' : ''}`}
          onClick={() => setIsAnimating(!isAnimating)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isAnimating ? '⏸️' : '▶️'} 애니메이션
        </motion.button>
      </div>
    </div>
  );
};

// 메트릭 카드들
const MetricCards = ({ statistics }) => {
  const cards = [
    {
      title: '최대 Surge',
      value: `${statistics.max_surge?.toFixed(2)} m`,
      icon: '📏',
      color: '#2196F3',
      trend: '+2.3%'
    },
    {
      title: '최대 Heave',
      value: `${statistics.max_heave?.toFixed(2)} m`,
      icon: '📐',
      color: '#4CAF50',
      trend: '-1.1%'
    },
    {
      title: '최대 무어링 장력',
      value: `${statistics.max_mooring_tension?.toFixed(0)} kN`,
      icon: '⚓',
      color: '#FF9800',
      trend: '+0.8%'
    },
    {
      title: '용량 계수',
      value: `${statistics.capacity_factor?.toFixed(1)}%`,
      icon: '⚡',
      color: '#9C27B0',
      trend: '+3.2%'
    }
  ];

  return (
    <div className="metric-cards">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          className="metric-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ y: -5, boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}
        >
          <div className="card-header">
            <span className="card-icon" style={{ color: card.color }}>
              {card.icon}
            </span>
            <span className="card-trend positive">
              {card.trend}
            </span>
          </div>
          <div className="card-content">
            <h3>{card.value}</h3>
            <p>{card.title}</p>
          </div>
          <div className="card-progress">
            <div 
              className="progress-bar" 
              style={{ 
                backgroundColor: card.color,
                width: `${Math.random() * 100}%`
              }}
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
};

// 개요 섹션
const OverviewSection = ({ data, isAnimating }) => {
  return (
    <motion.div
      className="overview-section"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="overview-grid">
        {/* 시계열 차트 */}
        <div className="chart-container large">
          <h3>📈 플랫폼 움직임 시계열</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.timeSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="time" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.8)', 
                  border: '1px solid #61dafb',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="surge" stroke="#2196f3" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="heave" stroke="#4caf50" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="pitch" stroke="#ff9800" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 성능 레이더 차트 */}
        <div className="chart-container">
          <h3>🎯 성능 레이더</h3>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={data.performance}>
              <PolarGrid stroke="rgba(255,255,255,0.3)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#fff', fontSize: 12 }} />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                tick={{ fill: '#fff', fontSize: 10 }}
              />
              <Radar
                name="성능"
                dataKey="A"
                stroke="#61dafb"
                fill="#61dafb"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* 안전성 파이 차트 */}
        <div className="chart-container">
          <h3>🛡️ 안전성 분석</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={data.safety}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.safety.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};

// 플랫폼 섹션
const PlatformSection = ({ data, analysisData, isAnimating }) => {
  return (
    <motion.div
      className="platform-section"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="platform-grid">
        {/* 3D 플랫폼 시각화 */}
        <div className="chart-container large-3d">
          <h3>🏗️ 3D 플랫폼 시각화</h3>
          <Platform3D 
            platformData={analysisData.parameters}
            motionData={{
              surge: data.timeSeries.map(d => d.surge),
              heave: data.timeSeries.map(d => d.heave),
              pitch: data.timeSeries.map(d => d.pitch),
              maxSurge: data.statistics.max_surge,
              maxHeave: data.statistics.max_heave,
              maxPitch: data.statistics.max_pitch
            }}
            isAnimating={isAnimating}
          />
        </div>

        {/* 플랫폼 상세 차트 */}
        <div className="chart-container">
          <h3>📊 플랫폼 응답 스펙트럼</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data.timeSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="time" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip />
              <Area type="monotone" dataKey="surge" stackId="1" stroke="#2196f3" fill="#2196f3" fillOpacity={0.3} />
              <Area type="monotone" dataKey="heave" stackId="1" stroke="#4caf50" fill="#4caf50" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};

// 터빈 섹션
const TurbineSection = ({ data }) => {
  return (
    <motion.div
      className="turbine-section"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* 터빈 관련 차트들 */}
      <div className="turbine-grid">
        <div className="chart-container">
          <h3>⚡ 전력 출력</h3>
          {/* 전력 출력 차트 */}
        </div>
      </div>
    </motion.div>
  );
};

// 안전성 섹션
const SafetySection = ({ data }) => {
  return (
    <motion.div
      className="safety-section"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* 안전성 관련 차트들 */}
    </motion.div>
  );
};

// 데이터 처리 함수들
const prepareTimeSeriesData = (results, timeRange) => {
  if (!results.time || !results.platform_motion) return [];

  let dataLength = results.time.length;
  if (timeRange !== 'full') {
    dataLength = Math.min(parseInt(timeRange), results.time.length);
  }

  return results.time.slice(-dataLength).map((time, index) => ({
    time: time.toFixed(1),
    surge: parseFloat(results.platform_motion.surge[results.time.length - dataLength + index]?.toFixed(3)) || 0,
    heave: parseFloat(results.platform_motion.heave[results.time.length - dataLength + index]?.toFixed(3)) || 0,
    pitch: parseFloat(results.platform_motion.pitch[results.time.length - dataLength + index]?.toFixed(3)) || 0,
  }));
};

const prepareStatisticsData = (results) => {
  return results.statistics || {
    max_surge: 0,
    max_heave: 0,
    max_pitch: 0,
    max_mooring_tension: 0,
    capacity_factor: 0
  };
};

const preparePerformanceData = (results) => {
  const stats = results.statistics || {};
  return [
    { subject: '안정성', A: Math.min((stats.max_surge || 0) * 20, 100) },
    { subject: '효율성', A: stats.capacity_factor || 0 },
    { subject: '내구성', A: Math.max(100 - (stats.max_mooring_tension || 0) / 50, 0) },
    { subject: '응답성', A: Math.min((stats.max_heave || 0) * 30, 100) },
    { subject: '제어성', A: Math.max(100 - (stats.max_pitch || 0) * 100, 0) }
  ];
};

const prepareSafetyData = (results) => {
  return [
    { name: '안전', value: 75, color: '#4CAF50' },
    { name: '주의', value: 20, color: '#FF9800' },
    { name: '위험', value: 5, color: '#F44336' }
  ];
};

export default Dashboard;
import React, { useState } from 'react';
import axios from 'axios';
import { useTheme } from '../contexts/ThemeContext';
import { motion } from 'framer-motion';

const API_BASE_URL = 'http://localhost:8000';

const ExpertParameterForm = ({ onAnalysisStart }) => {
  const { currentTheme } = useTheme();
  
  // 전문가 파라미터 상태
  const [parameters, setParameters] = useState({
    // === 터빈 세부 파라미터 ===
    rotor_diameter: 126.0,
    hub_height: 90.0,
    rated_power: 5000.0,
    cut_in_speed: 3.0,
    cut_out_speed: 25.0,
    rated_speed: 12.0,
    num_blades: 3,
    blade_length: 63.0,
    tip_speed_ratio: 7.5,
    max_tip_speed: 80.0,
    blade_mass: 17740.0,
    blade_center_mass: 20.475,
    blade_I_flap: 11776047.0,
    blade_I_edge: 565.48,
    tower_height: 90.0,
    tower_base_diameter: 6.0,
    tower_top_diameter: 3.87,
    tower_wall_thickness: 0.027,
    tower_mass: 347460.0,
    nacelle_mass: 240000.0,
    hub_mass: 56780.0,
    hub_radius: 1.5,
    gearbox_ratio: 97.0,
    generator_efficiency: 0.944,
    gearbox_efficiency: 0.975,
    pitch_control_mode: 'collective',
    yaw_control_mode: 'active',
    max_pitch_rate: 8.0,
    max_yaw_rate: 0.3,
    
    // === 플랫폼 세부 파라미터 ===
    platform_type: 'semisubmersible',
    draft: 20.0,
    displacement: 13917.0,
    platform_length: 40.0,
    platform_width: 40.0,
    platform_height: 30.0,
    platform_mass: 13917000.0,
    center_of_gravity_x: 0.0,
    center_of_gravity_y: 0.0,
    center_of_gravity_z: -13.46,
    I_xx: 6827.397e6,
    I_yy: 6827.397e6,
    I_zz: 1.226e10,
    I_xy: 0.0,
    I_xz: 0.0,
    I_yz: 0.0,
    waterplane_area: 1017.876,
    center_of_buoyancy_z: -10.0,
    
    // === 무어링 시스템 ===
    mooring_lines: 3,
    line_length: 902.2,
    line_diameter: 0.09,
    anchor_radius: 837.6,
    line_mass_density: 113.35,
    line_stiffness: 384.243e6,
    line_damping: -0.8,
    line_drag_coefficient: 2.4,
    anchor_type: 'drag_embedment',
    anchor_mass: 1e5,
    soil_friction_coefficient: 0.65,
    
    // === 환경 조건 ===
    water_depth: 200.0,
    wave_height: 10.8,
    wave_period: 9.8,
    wave_spectrum: 'JONSWAP',
    gamma: 3.3,
    wave_direction: 0.0,
    wave_spreading: 2.0,
    wind_speed: 11.4,
    wind_direction: 0.0,
    turbulence_intensity: 0.14,
    wind_shear_exponent: 0.2,
    wind_spectrum: 'Kaimal',
    current_speed_surface: 1.0,
    current_speed_depth: 0.3,
    current_direction: 0.0,
    current_profile: 'linear',
    
    // === 해석 설정 ===
    simulation_time: 600.0,
    time_step: 0.0125,
    output_frequency: 0.0125,
    dlc_selection: 'IEC61400-3',
    safety_factors: true,
    fatigue_analysis: true,
    ultimate_analysis: true,
    output_tower_base_loads: true,
    output_platform_motion: true,
    output_mooring_tension: true,
    output_power_generation: true,
    output_blade_loads: true
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('turbine');
  
  const handleInputChange = (field, value) => {
    setParameters(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/api/analysis/expert/start`, parameters);
      
      if (response.data.status === 'success') {
        onAnalysisStart(response.data.job_id, parameters);
      }
    } catch (error) {
      console.error('전문가 해석 시작 오류:', error);
      alert('해석 시작 중 오류가 발생했습니다: ' + (error.response?.data?.detail || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const tabs = [
    { id: 'turbine', label: '🏗️ 터빈 시스템', description: '터빈 공기역학 및 구조' },
    { id: 'platform', label: '🌊 플랫폼', description: '플랫폼 질량/부력 특성' },
    { id: 'mooring', label: '⚓ 무어링', description: '무어링 시스템 설계' },
    { id: 'environment', label: '🌀 환경조건', description: '바람/파도/해류 조건' },
    { id: 'analysis', label: '⚙️ 해석설정', description: '시뮬레이션 및 DLC 설정' }
  ];
  
  return (
    <div 
      className="expert-parameter-form"
      style={{
        background: currentTheme.colors.surface,
        borderColor: currentTheme.colors.border,
        color: currentTheme.colors.text
      }}
    >
      <div className="form-header">
        <h3>⚙️ 전문가 해석 파라미터</h3>
        <p>상세한 파라미터 설정으로 고급 WEIS 해석을 수행합니다</p>
      </div>
      
      {/* 탭 네비게이션 */}
      <div className="parameter-tabs">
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
      
      <form onSubmit={handleSubmit}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="parameter-section"
        >
          {activeTab === 'turbine' && <TurbineParameters parameters={parameters} onChange={handleInputChange} />}
          {activeTab === 'platform' && <PlatformParameters parameters={parameters} onChange={handleInputChange} />}
          {activeTab === 'mooring' && <MooringParameters parameters={parameters} onChange={handleInputChange} />}
          {activeTab === 'environment' && <EnvironmentParameters parameters={parameters} onChange={handleInputChange} />}
          {activeTab === 'analysis' && <AnalysisParameters parameters={parameters} onChange={handleInputChange} />}
        </motion.div>
        
        <div className="form-actions">
          <button
            type="submit"
            disabled={isSubmitting}
            className="expert-submit-btn"
            style={{
              background: isSubmitting ? currentTheme.colors.surfaceHover : currentTheme.colors.primary,
              color: currentTheme.colors.text
            }}
          >
            {isSubmitting ? '⏳ 해석 시작 중...' : '🚀 전문가 해석 시작'}
          </button>
        </div>
      </form>
    </div>
  );
};

// 터빈 파라미터 섹션
const TurbineParameters = ({ parameters, onChange }) => (
  <div className="parameters-grid">
    <div className="param-group">
      <h4>🔧 기본 터빈 정보</h4>
      <ParameterInput label="로터 직경 (m)" value={parameters.rotor_diameter} 
        onChange={(v) => onChange('rotor_diameter', v)} type="number" step="0.1" />
      <ParameterInput label="허브 높이 (m)" value={parameters.hub_height} 
        onChange={(v) => onChange('hub_height', v)} type="number" step="0.1" />
      <ParameterInput label="정격 출력 (kW)" value={parameters.rated_power} 
        onChange={(v) => onChange('rated_power', v)} type="number" step="1" />
      <ParameterInput label="컷인 풍속 (m/s)" value={parameters.cut_in_speed} 
        onChange={(v) => onChange('cut_in_speed', v)} type="number" step="0.1" />
      <ParameterInput label="컷아웃 풍속 (m/s)" value={parameters.cut_out_speed} 
        onChange={(v) => onChange('cut_out_speed', v)} type="number" step="0.1" />
      <ParameterInput label="정격 풍속 (m/s)" value={parameters.rated_speed} 
        onChange={(v) => onChange('rated_speed', v)} type="number" step="0.1" />
    </div>
    
    <div className="param-group">
      <h4>🗃️ 블레이드 시스템</h4>
      <ParameterInput label="블레이드 개수" value={parameters.num_blades} 
        onChange={(v) => onChange('num_blades', v)} type="number" />
      <ParameterInput label="블레이드 길이 (m)" value={parameters.blade_length} 
        onChange={(v) => onChange('blade_length', v)} type="number" step="0.1" />
      <ParameterInput label="주속비 (TSR)" value={parameters.tip_speed_ratio} 
        onChange={(v) => onChange('tip_speed_ratio', v)} type="number" step="0.1" />
      <ParameterInput label="최대 끝단속도 (m/s)" value={parameters.max_tip_speed} 
        onChange={(v) => onChange('max_tip_speed', v)} type="number" step="0.1" />
      <ParameterInput label="블레이드 질량 (kg)" value={parameters.blade_mass} 
        onChange={(v) => onChange('blade_mass', v)} type="number" step="1" />
      <ParameterInput label="질량중심 (m)" value={parameters.blade_center_mass} 
        onChange={(v) => onChange('blade_center_mass', v)} type="number" step="0.001" />
    </div>
    
    <div className="param-group">
      <h4>🏗️ 타워 & 나셀</h4>
      <ParameterInput label="타워 질량 (kg)" value={parameters.tower_mass} 
        onChange={(v) => onChange('tower_mass', v)} type="number" step="1" />
      <ParameterInput label="나셀 질량 (kg)" value={parameters.nacelle_mass} 
        onChange={(v) => onChange('nacelle_mass', v)} type="number" step="1" />
      <ParameterInput label="허브 질량 (kg)" value={parameters.hub_mass} 
        onChange={(v) => onChange('hub_mass', v)} type="number" step="1" />
      <ParameterInput label="기어박스 비율" value={parameters.gearbox_ratio} 
        onChange={(v) => onChange('gearbox_ratio', v)} type="number" step="0.1" />
      <ParameterInput label="발전기 효율" value={parameters.generator_efficiency} 
        onChange={(v) => onChange('generator_efficiency', v)} type="number" step="0.001" min="0" max="1" />
    </div>
  </div>
);

// 플랫폼 파라미터 섹션
const PlatformParameters = ({ parameters, onChange }) => (
  <div className="parameters-grid">
    <div className="param-group">
      <h4>🏗️ 기본 플랫폼 정보</h4>
      <ParameterSelect label="플랫폼 타입" value={parameters.platform_type} 
        onChange={(v) => onChange('platform_type', v)} 
        options={[
          { value: 'semisubmersible', label: '반잠수식' },
          { value: 'spar', label: 'Spar 타입' },
          { value: 'TLP', label: 'TLP (Tension Leg Platform)' }
        ]} />
      <ParameterInput label="흘수 (m)" value={parameters.draft} 
        onChange={(v) => onChange('draft', v)} type="number" step="0.1" />
      <ParameterInput label="배수량 (ton)" value={parameters.displacement} 
        onChange={(v) => onChange('displacement', v)} type="number" step="0.1" />
      <ParameterInput label="플랫폼 길이 (m)" value={parameters.platform_length} 
        onChange={(v) => onChange('platform_length', v)} type="number" step="0.1" />
      <ParameterInput label="플랫폼 폭 (m)" value={parameters.platform_width} 
        onChange={(v) => onChange('platform_width', v)} type="number" step="0.1" />
      <ParameterInput label="플랫폼 높이 (m)" value={parameters.platform_height} 
        onChange={(v) => onChange('platform_height', v)} type="number" step="0.1" />
    </div>
    
    <div className="param-group">
      <h4>⚖️ 질량 특성</h4>
      <ParameterInput label="플랫폼 질량 (kg)" value={parameters.platform_mass} 
        onChange={(v) => onChange('platform_mass', v)} type="number" step="1" />
      <ParameterInput label="무게중심 X (m)" value={parameters.center_of_gravity_x} 
        onChange={(v) => onChange('center_of_gravity_x', v)} type="number" step="0.01" />
      <ParameterInput label="무게중심 Y (m)" value={parameters.center_of_gravity_y} 
        onChange={(v) => onChange('center_of_gravity_y', v)} type="number" step="0.01" />
      <ParameterInput label="무게중심 Z (m)" value={parameters.center_of_gravity_z} 
        onChange={(v) => onChange('center_of_gravity_z', v)} type="number" step="0.01" />
    </div>
    
    <div className="param-group">
      <h4>🔄 관성 모멘트</h4>
      <ParameterInput label="I_xx (kg⋅m²)" value={parameters.I_xx} 
        onChange={(v) => onChange('I_xx', v)} type="number" step="1e6" />
      <ParameterInput label="I_yy (kg⋅m²)" value={parameters.I_yy} 
        onChange={(v) => onChange('I_yy', v)} type="number" step="1e6" />
      <ParameterInput label="I_zz (kg⋅m²)" value={parameters.I_zz} 
        onChange={(v) => onChange('I_zz', v)} type="number" step="1e6" />
      <ParameterInput label="수선면적 (m²)" value={parameters.waterplane_area} 
        onChange={(v) => onChange('waterplane_area', v)} type="number" step="0.1" />
      <ParameterInput label="부력중심 Z (m)" value={parameters.center_of_buoyancy_z} 
        onChange={(v) => onChange('center_of_buoyancy_z', v)} type="number" step="0.1" />
    </div>
  </div>
);

// 무어링 파라미터 섹션
const MooringParameters = ({ parameters, onChange }) => (
  <div className="parameters-grid">
    <div className="param-group">
      <h4>⚓ 무어링 시스템</h4>
      <ParameterInput label="무어링 라인 수" value={parameters.mooring_lines} 
        onChange={(v) => onChange('mooring_lines', v)} type="number" min="3" max="8" />
      <ParameterInput label="라인 길이 (m)" value={parameters.line_length} 
        onChange={(v) => onChange('line_length', v)} type="number" step="0.1" />
      <ParameterInput label="라인 직경 (m)" value={parameters.line_diameter} 
        onChange={(v) => onChange('line_diameter', v)} type="number" step="0.001" />
      <ParameterInput label="앵커 반경 (m)" value={parameters.anchor_radius} 
        onChange={(v) => onChange('anchor_radius', v)} type="number" step="0.1" />
    </div>
    
    <div className="param-group">
      <h4>🔗 라인 재료 특성</h4>
      <ParameterInput label="라인 질량밀도 (kg/m)" value={parameters.line_mass_density} 
        onChange={(v) => onChange('line_mass_density', v)} type="number" step="0.1" />
      <ParameterInput label="라인 강성 (N)" value={parameters.line_stiffness} 
        onChange={(v) => onChange('line_stiffness', v)} type="number" step="1e6" />
      <ParameterInput label="라인 댐핑" value={parameters.line_damping} 
        onChange={(v) => onChange('line_damping', v)} type="number" step="0.1" />
      <ParameterInput label="항력계수" value={parameters.line_drag_coefficient} 
        onChange={(v) => onChange('line_drag_coefficient', v)} type="number" step="0.1" />
    </div>
    
    <div className="param-group">
      <h4>🏠 앵커 특성</h4>
      <ParameterSelect label="앵커 타입" value={parameters.anchor_type} 
        onChange={(v) => onChange('anchor_type', v)} 
        options={[
          { value: 'drag_embedment', label: '드래그 매입형' },
          { value: 'suction_caisson', label: '석션 케이슨' },
          { value: 'gravity', label: '중력식' }
        ]} />
      <ParameterInput label="앵커 질량 (kg)" value={parameters.anchor_mass} 
        onChange={(v) => onChange('anchor_mass', v)} type="number" step="1000" />
      <ParameterInput label="토양 마찰계수" value={parameters.soil_friction_coefficient} 
        onChange={(v) => onChange('soil_friction_coefficient', v)} type="number" step="0.01" min="0" max="1" />
    </div>
  </div>
);

// 환경 파라미터 섹션
const EnvironmentParameters = ({ parameters, onChange }) => (
  <div className="parameters-grid">
    <div className="param-group">
      <h4>🌊 파랑 조건</h4>
      <ParameterInput label="수심 (m)" value={parameters.water_depth} 
        onChange={(v) => onChange('water_depth', v)} type="number" step="1" />
      <ParameterInput label="유의파고 (m)" value={parameters.wave_height} 
        onChange={(v) => onChange('wave_height', v)} type="number" step="0.1" />
      <ParameterInput label="첨두주기 (s)" value={parameters.wave_period} 
        onChange={(v) => onChange('wave_period', v)} type="number" step="0.1" />
      <ParameterSelect label="파랑 스펙트럼" value={parameters.wave_spectrum} 
        onChange={(v) => onChange('wave_spectrum', v)} 
        options={[
          { value: 'JONSWAP', label: 'JONSWAP' },
          { value: 'Pierson-Moskowitz', label: 'Pierson-Moskowitz' },
          { value: 'TMA', label: 'TMA' }
        ]} />
      <ParameterInput label="감마 값" value={parameters.gamma} 
        onChange={(v) => onChange('gamma', v)} type="number" step="0.1" />
      <ParameterInput label="파향 (도)" value={parameters.wave_direction} 
        onChange={(v) => onChange('wave_direction', v)} type="number" step="1" min="0" max="360" />
    </div>
    
    <div className="param-group">
      <h4>💨 바람 조건</h4>
      <ParameterInput label="풍속 (m/s)" value={parameters.wind_speed} 
        onChange={(v) => onChange('wind_speed', v)} type="number" step="0.1" />
      <ParameterInput label="풍향 (도)" value={parameters.wind_direction} 
        onChange={(v) => onChange('wind_direction', v)} type="number" step="1" min="0" max="360" />
      <ParameterInput label="난류강도" value={parameters.turbulence_intensity} 
        onChange={(v) => onChange('turbulence_intensity', v)} type="number" step="0.01" min="0" max="1" />
      <ParameterInput label="풍속 전단지수" value={parameters.wind_shear_exponent} 
        onChange={(v) => onChange('wind_shear_exponent', v)} type="number" step="0.01" />
      <ParameterSelect label="풍속 스펙트럼" value={parameters.wind_spectrum} 
        onChange={(v) => onChange('wind_spectrum', v)} 
        options={[
          { value: 'Kaimal', label: 'Kaimal' },
          { value: 'von Karman', label: 'von Karman' },
          { value: 'IEC', label: 'IEC' }
        ]} />
    </div>
    
    <div className="param-group">
      <h4>🌊 해류 조건</h4>
      <ParameterInput label="표면 해류속도 (m/s)" value={parameters.current_speed_surface} 
        onChange={(v) => onChange('current_speed_surface', v)} type="number" step="0.1" />
      <ParameterInput label="심층 해류속도 (m/s)" value={parameters.current_speed_depth} 
        onChange={(v) => onChange('current_speed_depth', v)} type="number" step="0.1" />
      <ParameterInput label="해류 방향 (도)" value={parameters.current_direction} 
        onChange={(v) => onChange('current_direction', v)} type="number" step="1" min="0" max="360" />
      <ParameterSelect label="해류 프로필" value={parameters.current_profile} 
        onChange={(v) => onChange('current_profile', v)} 
        options={[
          { value: 'linear', label: '선형' },
          { value: 'power', label: '멱법칙' },
          { value: 'constant', label: '일정' }
        ]} />
    </div>
  </div>
);

// 해석 설정 섹션
const AnalysisParameters = ({ parameters, onChange }) => (
  <div className="parameters-grid">
    <div className="param-group">
      <h4>⏱️ 시뮬레이션 설정</h4>
      <ParameterInput label="시뮬레이션 시간 (s)" value={parameters.simulation_time} 
        onChange={(v) => onChange('simulation_time', v)} type="number" step="1" />
      <ParameterInput label="시간 간격 (s)" value={parameters.time_step} 
        onChange={(v) => onChange('time_step', v)} type="number" step="0.001" />
      <ParameterInput label="출력 빈도 (s)" value={parameters.output_frequency} 
        onChange={(v) => onChange('output_frequency', v)} type="number" step="0.001" />
    </div>
    
    <div className="param-group">
      <h4>📋 Design Load Cases (DLC)</h4>
      <ParameterSelect label="DLC 선택" value={parameters.dlc_selection} 
        onChange={(v) => onChange('dlc_selection', v)} 
        options={[
          { value: 'IEC61400-3', label: 'IEC 61400-3 (해상풍력)' },
          { value: 'IEC61400-1', label: 'IEC 61400-1 (육상풍력)' },
          { value: 'custom', label: '사용자 정의' }
        ]} />
      <ParameterCheckbox label="안전계수 적용" checked={parameters.safety_factors} 
        onChange={(v) => onChange('safety_factors', v)} />
      <ParameterCheckbox label="피로도 해석" checked={parameters.fatigue_analysis} 
        onChange={(v) => onChange('fatigue_analysis', v)} />
      <ParameterCheckbox label="극한하중 해석" checked={parameters.ultimate_analysis} 
        onChange={(v) => onChange('ultimate_analysis', v)} />
    </div>
    
    <div className="param-group">
      <h4>📊 출력 채널</h4>
      <ParameterCheckbox label="타워 기저부 하중" checked={parameters.output_tower_base_loads} 
        onChange={(v) => onChange('output_tower_base_loads', v)} />
      <ParameterCheckbox label="플랫폼 운동" checked={parameters.output_platform_motion} 
        onChange={(v) => onChange('output_platform_motion', v)} />
      <ParameterCheckbox label="무어링 장력" checked={parameters.output_mooring_tension} 
        onChange={(v) => onChange('output_mooring_tension', v)} />
      <ParameterCheckbox label="발전량" checked={parameters.output_power_generation} 
        onChange={(v) => onChange('output_power_generation', v)} />
      <ParameterCheckbox label="블레이드 하중" checked={parameters.output_blade_loads} 
        onChange={(v) => onChange('output_blade_loads', v)} />
    </div>
  </div>
);

// 개별 파라미터 입력 컴포넌트들
const ParameterInput = ({ label, value, onChange, type = "text", step, min, max }) => (
  <div className="parameter-input">
    <label>{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
      step={step}
      min={min}
      max={max}
    />
  </div>
);

const ParameterSelect = ({ label, value, onChange, options }) => (
  <div className="parameter-input">
    <label>{label}</label>
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

const ParameterCheckbox = ({ label, checked, onChange }) => (
  <div className="parameter-checkbox">
    <label>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  </div>
);

export default ExpertParameterForm;
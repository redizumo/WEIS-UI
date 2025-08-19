import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FileUploader from './FileUploader';
import { useTheme } from '../contexts/ThemeContext';

const API_BASE_URL = 'http://localhost:8000';

const ParameterForm = ({ onAnalysisStart }) => {
  const { currentTheme } = useTheme();
  const [parameters, setParameters] = useState({
    // 터빈 파라미터
    rotor_diameter: 126.0,
    hub_height: 90.0,
    rated_power: 5000.0,
    cut_in_speed: 3.0,
    cut_out_speed: 25.0,
    rated_speed: 12.0,
    
    // 플랫폼 파라미터
    platform_type: "semisubmersible",
    draft: 20.0,
    displacement: 13000.0,
    
    // 무어링 파라미터
    mooring_lines: 3,
    line_length: 902.2,
    line_diameter: 0.09,
    anchor_radius: 837.6,
    
    // 환경 파라미터
    water_depth: 200.0,
    wave_height: 10.8,
    wave_period: 9.8,
    wind_speed: 11.4
  });

  const [parameterConfig, setParameterConfig] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchParameterConfig();
  }, []);

  const fetchParameterConfig = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/parameters`);
      setParameterConfig(response.data.parameters);
    } catch (error) {
      console.error('파라미터 설정 정보를 가져오는데 실패했습니다:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    const processedValue = type === 'number' ? parseFloat(value) || 0 : value;
    
    setParameters(prev => ({
      ...prev,
      [name]: processedValue
    }));

    // 에러 제거
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const validateParameters = () => {
    const newErrors = {};
    
    if (!parameterConfig) return newErrors;

    // 각 섹션별 검증
    Object.entries(parameterConfig).forEach(([section, params]) => {
      Object.entries(params).forEach(([paramName, config]) => {
        const value = parameters[paramName];
        
        if (config.range && typeof value === 'number') {
          const [min, max] = config.range;
          if (value < min || value > max) {
            newErrors[paramName] = `값은 ${min}과 ${max} 사이여야 합니다`;
          }
        }
        
        if (value === null || value === undefined || value === '') {
          newErrors[paramName] = '필수 입력 값입니다';
        }
      });
    });

    return newErrors;
  };

  const handleFilesUploaded = (fileData) => {
    console.log('업로드된 파일:', fileData);
    
    try {
      if (fileData.type === 'json') {
        // JSON 파일에서 파라미터 로드
        const loadedParams = {};
        Object.keys(parameters).forEach(key => {
          if (fileData.content.hasOwnProperty(key)) {
            loadedParams[key] = fileData.content[key];
          }
        });
        
        if (Object.keys(loadedParams).length > 0) {
          setParameters(prev => ({
            ...prev,
            ...loadedParams
          }));
          
          // 에러 초기화
          setErrors({});
          
          console.log('파라미터가 파일에서 로드되었습니다:', loadedParams);
        }
      } else if (fileData.type === 'yaml') {
        console.log('YAML 파일이 업로드되었습니다. 파싱 기능은 향후 구현될 예정입니다.');
      }
    } catch (error) {
      console.error('파일에서 파라미터를 로드하는데 실패했습니다:', error);
      setErrors({ submit: '파일에서 파라미터를 로드하는데 실패했습니다.' });
    }
  };

  const exportParameters = () => {
    const dataStr = JSON.stringify(parameters, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `weis_parameters_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateParameters();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await axios.post(`${API_BASE_URL}/api/analysis/start`, parameters);
      
      if (response.data.status === 'success') {
        onAnalysisStart(response.data.job_id, parameters);
      } else {
        setErrors({ submit: '해석 시작에 실패했습니다' });
      }
    } catch (error) {
      setErrors({ 
        submit: `해석 시작 중 오류가 발생했습니다: ${error.response?.data?.detail || error.message}` 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderInputField = (sectionName, paramName, config) => {
    const value = parameters[paramName];
    const error = errors[paramName];
    
    if (config.type === 'select') {
      return (
        <div key={paramName} className="form-group">
          <label>{paramName.replace(/_/g, ' ').toUpperCase()}</label>
          <select 
            name={paramName} 
            value={value} 
            onChange={handleInputChange}
            className={error ? 'error' : ''}
          >
            {config.options.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          {error && <span className="error-message">{error}</span>}
        </div>
      );
    }

    return (
      <div key={paramName} className="form-group">
        <label>
          {paramName.replace(/_/g, ' ').toUpperCase()}
          {config.unit && <span className="unit">({config.unit})</span>}
        </label>
        <input
          type={config.type === 'int' ? 'number' : 'number'}
          name={paramName}
          value={value}
          onChange={handleInputChange}
          step={config.type === 'int' ? '1' : '0.1'}
          min={config.range ? config.range[0] : undefined}
          max={config.range ? config.range[1] : undefined}
          className={error ? 'error' : ''}
        />
        {config.range && (
          <span className="range-info">
            범위: {config.range[0]} - {config.range[1]}
          </span>
        )}
        {error && <span className="error-message">{error}</span>}
      </div>
    );
  };

  if (!parameterConfig) {
    return <div className="loading">파라미터 설정을 불러오는 중...</div>;
  }

  return (
    <div className="parameter-form" style={{
      background: currentTheme.colors.surface,
      borderColor: currentTheme.colors.border,
      color: currentTheme.colors.text
    }}>
      <div className="form-header">
        <h2 style={{ color: currentTheme.colors.text }}>🔧 WEIS 해석 파라미터 설정</h2>
        <div className="form-actions-header">
          <button
            type="button"
            onClick={exportParameters}
            className="export-button"
            style={{
              background: currentTheme.colors.success,
              color: currentTheme.colors.text
            }}
          >
            📥 파라미터 내보내기
          </button>
        </div>
      </div>

      {/* 파일 업로드 섹션 */}
      <div className="parameter-section">
        <h3 style={{ 
          color: currentTheme.colors.accent,
          borderBottomColor: currentTheme.colors.border 
        }}>
          📂 파라미터 파일 업로드
        </h3>
        <FileUploader 
          onFilesUploaded={handleFilesUploaded}
          acceptedTypes={['.json', '.yaml', '.yml']}
          maxSize={2 * 1024 * 1024} // 2MB
        />
      </div>
      
      <form onSubmit={handleSubmit}>
        {Object.entries(parameterConfig).map(([sectionName, params]) => (
          <div key={sectionName} className="parameter-section">
            <h3>{sectionName.charAt(0).toUpperCase() + sectionName.slice(1)} 파라미터</h3>
            <div className="form-grid">
              {Object.entries(params).map(([paramName, config]) => 
                renderInputField(sectionName, paramName, config)
              )}
            </div>
          </div>
        ))}

        {errors.submit && (
          <div className="error-banner">
            ❌ {errors.submit}
          </div>
        )}

        <div className="form-actions">
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="submit-button"
          >
            {isSubmitting ? (
              <>
                <span className="spinner"></span>
                해석 시작 중...
              </>
            ) : (
              '🚀 WEIS 해석 시작'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ParameterForm;
import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

const FileUploader = ({ onFilesUploaded, acceptedTypes = ['.json', '.yaml', '.yml'], maxSize = 5 * 1024 * 1024 }) => {
  const { currentTheme } = useTheme();
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [error, setError] = useState(null);

  const acceptedTypesString = acceptedTypes.join(',');
  const acceptedTypesDisplay = acceptedTypes.join(', ');

  const validateFile = useCallback((file) => {
    // 파일 크기 검증
    if (file.size > maxSize) {
      return `파일 크기가 너무 큽니다. 최대 ${(maxSize / 1024 / 1024).toFixed(1)}MB까지 가능합니다.`;
    }

    // 파일 확장자 검증
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    if (!acceptedTypes.includes(fileExtension)) {
      return `지원하지 않는 파일 형식입니다. (${acceptedTypesDisplay})`;
    }

    return null;
  }, [maxSize, acceptedTypes, acceptedTypesDisplay]);

  const processFiles = useCallback((files) => {
    const fileList = Array.from(files);
    const validFiles = [];
    const errors = [];

    fileList.forEach(file => {
      const error = validateFile(file);
      if (error) {
        errors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push(file);
      }
    });

    if (errors.length > 0) {
      setError(errors.join('\n'));
      return;
    }

    setError(null);
    setUploadedFiles(prev => [...prev, ...validFiles]);

    // 파일 읽기 및 콜백 실행
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          let content;
          if (file.name.endsWith('.json')) {
            content = JSON.parse(e.target.result);
          } else {
            content = e.target.result; // YAML 파일은 문자열로 처리
          }
          
          if (onFilesUploaded) {
            onFilesUploaded({
              file: file,
              content: content,
              type: file.name.endsWith('.json') ? 'json' : 'yaml'
            });
          }
        } catch (parseError) {
          setError(`${file.name} 파일을 읽을 수 없습니다: ${parseError.message}`);
        }
      };
      reader.readAsText(file);
    });
  }, [onFilesUploaded, validateFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
  }, [processFiles]);

  const handleFileInput = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFiles(files);
    }
  };

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <div className="file-uploader">
      <motion.div
        className={`drop-zone ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          background: isDragOver 
            ? currentTheme.colors.surfaceHover 
            : currentTheme.colors.surface,
          borderColor: isDragOver 
            ? currentTheme.colors.primary 
            : currentTheme.colors.border,
          color: currentTheme.colors.text
        }}
        animate={{
          scale: isDragOver ? 1.02 : 1,
          borderColor: isDragOver ? currentTheme.colors.primary : currentTheme.colors.border
        }}
        transition={{ duration: 0.2 }}
      >
        <div className="drop-zone-content">
          <motion.div
            className="upload-icon"
            animate={{ y: isDragOver ? -5 : 0 }}
            transition={{ duration: 0.2 }}
          >
            📁
          </motion.div>
          <h3>파일을 드래그하여 업로드</h3>
          <p>또는 클릭하여 파일 선택</p>
          <div className="file-info">
            <small>지원 형식: {acceptedTypesDisplay}</small>
            <small>최대 크기: {(maxSize / 1024 / 1024).toFixed(1)}MB</small>
          </div>
        </div>

        <input
          type="file"
          multiple
          accept={acceptedTypesString}
          onChange={handleFileInput}
          className="file-input"
        />
      </motion.div>

      {/* 에러 메시지 */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="upload-error"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              background: `rgba(244, 67, 54, 0.1)`,
              borderColor: currentTheme.colors.error,
              color: currentTheme.colors.error
            }}
          >
            <div className="error-content">
              <span>❌</span>
              <pre>{error}</pre>
              <button 
                onClick={clearError}
                style={{ color: currentTheme.colors.error }}
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 업로드된 파일 목록 */}
      <AnimatePresence>
        {uploadedFiles.length > 0 && (
          <motion.div
            className="uploaded-files"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            style={{
              background: currentTheme.colors.surface,
              borderColor: currentTheme.colors.border
            }}
          >
            <h4 style={{ color: currentTheme.colors.text }}>
              📂 업로드된 파일 ({uploadedFiles.length})
            </h4>
            <div className="file-list">
              {uploadedFiles.map((file, index) => (
                <motion.div
                  key={`${file.name}-${index}`}
                  className="file-item"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                  style={{
                    background: currentTheme.colors.surfaceHover,
                    borderColor: currentTheme.colors.border
                  }}
                >
                  <div className="file-info-item">
                    <span className="file-icon">
                      {file.name.endsWith('.json') ? '📄' : '📝'}
                    </span>
                    <div className="file-details">
                      <span 
                        className="file-name"
                        style={{ color: currentTheme.colors.text }}
                      >
                        {file.name}
                      </span>
                      <span 
                        className="file-size"
                        style={{ color: currentTheme.colors.textSecondary }}
                      >
                        {(file.size / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  </div>
                  <motion.button
                    className="remove-file"
                    onClick={() => removeFile(index)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    style={{ color: currentTheme.colors.error }}
                  >
                    ×
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FileUploader;
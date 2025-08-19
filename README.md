# 🌊 WEIS-UI: 해상풍력 통합 해석 시스템

NREL WEIS (Wind Energy with Integrated Servo-aero-hydro-elastic Simulation)를 위한 웹 기반 사용자 인터페이스

## 📋 프로젝트 개요

해상풍력 발전 시스템의 통합 해석을 위한 직관적이고 강력한 웹 인터페이스를 제공합니다.

### 🎯 주요 기능

- **🔧 초보자/전문가 해석 모드**: 사용 수준에 맞는 파라미터 설정
- **🌊 3D 플랫폼 시각화**: 실시간 해상풍력 플랫폼 애니메이션
- **📊 고급 결과 분석**: 5개 탭 기반 상세 해석 결과 표시
- **🎛️ 실시간 대시보드**: 해석 진행상황 모니터링
- **🎨 테마 시스템**: 다크/라이트 모드 지원

## 🏗️ 시스템 아키텍처

```
frontend/weis-ui/          # React.js 프론트엔드
├── src/
│   ├── components/        # UI 컴포넌트
│   ├── contexts/         # React 컨텍스트
│   └── styles/          # 스타일 시트
│
backend/                  # FastAPI 백엔드
├── main.py              # API 서버
├── weis_wrapper.py      # WEIS 연동 모듈
└── models/              # 데이터 모델
```

## 🚀 빠른 시작

### 사전 요구사항

- Node.js 16+ 
- Python 3.8+
- NREL WEIS (설치 가이드 별도)

### 설치 및 실행

1. **저장소 클론**
```bash
git clone https://github.com/[username]/WEIS-UI.git
cd WEIS-UI
```

2. **백엔드 설정**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

3. **프론트엔드 설정**
```bash
cd frontend/weis-ui
npm install
npm start
```

4. **접속**
- 프론트엔드: http://localhost:3000
- 백엔드 API: http://localhost:8000

## 📊 현재 개발 상태

### ✅ 완료된 기능
- [x] 기본 UI/UX 프레임워크
- [x] 3D 플랫폼 시각화 (Three.js)
- [x] 초보자/전문가 해석 모드
- [x] 실시간 결과 대시보드
- [x] 테마 시스템
- [x] 코드 품질 최적화

### 🚧 개발 예정 (Phase 1-6)
- [ ] **Phase 1**: 비동기 처리 시스템 (Celery + Redis)
- [ ] **Phase 2**: 시간 예측 & 고급 UI
- [ ] **Phase 3**: 분산 처리 시스템
- [ ] **Phase 4**: WEIS 연동 최적화
- [ ] **Phase 5**: 모니터링 & 운영 도구
- [ ] **Phase 6**: 사용자 경험 고도화

## 🛠️ 기술 스택

### Frontend
- **React.js** - 메인 프레임워크
- **Three.js + React Three Fiber** - 3D 시각화
- **Recharts** - 차트 및 데이터 시각화
- **Framer Motion** - 애니메이션
- **Context API** - 상태 관리

### Backend
- **FastAPI** - REST API 서버
- **NREL WEIS** - 해상풍력 해석 엔진
- **Pydantic** - 데이터 검증
- **Uvicorn** - ASGI 서버

### 향후 추가 예정
- **Celery + Redis** - 비동기 작업 처리
- **WebSocket** - 실시간 통신
- **Docker** - 컨테이너화
- **Prometheus + Grafana** - 모니터링

## 📈 성능 최적화

### 대용량 해석 처리 전략
- **비동기 작업 큐**: Celery 기반 장시간 해석 처리
- **실시간 모니터링**: WebSocket 기반 진행상황 추적
- **분산 처리**: 멀티프로세싱 및 클러스터 지원
- **스마트 시간 예측**: 과거 데이터 기반 완료 시간 예측

## 🔧 개발 환경 설정

### 개발 서버 실행
```bash
# 백엔드 (터미널 1)
cd backend && source venv/bin/activate && python main.py

# 프론트엔드 (터미널 2)  
cd frontend/weis-ui && npm start
```

### 빌드 및 배포
```bash
# 프론트엔드 빌드
cd frontend/weis-ui && npm run build

# 백엔드 프로덕션 실행
cd backend && uvicorn main:app --host 0.0.0.0 --port 8000
```

## 📝 개발 가이드

### 컴포넌트 구조
```
src/components/
├── Layout/              # 레이아웃 컴포넌트
├── Platform3D.js        # 3D 플랫폼 시각화
├── Dashboard.js         # 실시간 대시보드
├── ExpertVisualization.js # 전문가 결과 분석
└── UI/                  # 재사용 UI 컴포넌트
```

### API 엔드포인트
```
GET  /                          # 헬스체크
GET  /api/parameters           # 기본 파라미터 조회
POST /api/analysis/expert/start # 전문가 해석 시작
GET  /api/analysis/{job_id}/status # 해석 상태 조회
GET  /api/analysis/{job_id}/results # 해석 결과 조회
```

## 🤝 기여 가이드

1. 이슈 등록 또는 기존 이슈 확인
2. 기능 브랜치 생성 (`git checkout -b feature/amazing-feature`)
3. 변경사항 커밋 (`git commit -m 'Add amazing feature'`)
4. 브랜치에 푸시 (`git push origin feature/amazing-feature`)
5. Pull Request 생성

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 🙏 감사의 말

- **NREL (National Renewable Energy Laboratory)** - WEIS 개발
- **React Three Fiber** 커뮤니티
- **FastAPI** 커뮤니티

## 📞 연락처

프로젝트 관련 문의사항이 있으시면 이슈를 등록해 주세요.

---

**🌊 지속 가능한 해상풍력 에너지를 위한 도구 개발에 함께해주세요!**
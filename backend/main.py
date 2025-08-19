"""
FastAPI 백엔드 서버
WEIS UI를 위한 REST API 서버
"""
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, Optional, List
import uvicorn
import asyncio
import uuid
from datetime import datetime
import json

from weis_wrapper import WEISWrapper

app = FastAPI(
    title="WEIS UI API",
    description="NREL WEIS를 위한 웹 인터페이스 API",
    version="1.0.0"
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 개발용, 프로덕션에서는 제한 필요
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WEIS 래퍼 인스턴스
weis_wrapper = WEISWrapper()

# 실행 상태 저장소 (실제로는 데이터베이스 사용 권장)
job_storage = {}

# Pydantic 모델들
class AnalysisParameters(BaseModel):
    """기본 해석 파라미터 모델 (초보자용)"""
    # 터빈 파라미터
    rotor_diameter: Optional[float] = 126.0
    hub_height: Optional[float] = 90.0
    rated_power: Optional[float] = 5000.0
    cut_in_speed: Optional[float] = 3.0
    cut_out_speed: Optional[float] = 25.0
    rated_speed: Optional[float] = 12.0
    
    # 플랫폼 파라미터
    platform_type: Optional[str] = "semisubmersible"
    draft: Optional[float] = 20.0
    displacement: Optional[float] = 13000.0
    
    # 무어링 파라미터
    mooring_lines: Optional[int] = 3
    line_length: Optional[float] = 902.2
    line_diameter: Optional[float] = 0.09
    anchor_radius: Optional[float] = 837.6
    
    # 환경 파라미터
    water_depth: Optional[float] = 200.0
    wave_height: Optional[float] = 10.8
    wave_period: Optional[float] = 9.8
    wind_speed: Optional[float] = 11.4

class ExpertAnalysisParameters(BaseModel):
    """전문가용 확장 해석 파라미터 모델"""
    
    # === 터빈 세부 파라미터 ===
    # 기본 터빈 정보
    rotor_diameter: Optional[float] = 126.0
    hub_height: Optional[float] = 90.0
    rated_power: Optional[float] = 5000.0
    cut_in_speed: Optional[float] = 3.0
    cut_out_speed: Optional[float] = 25.0
    rated_speed: Optional[float] = 12.0
    
    # 블레이드 공기역학
    num_blades: Optional[int] = 3
    blade_length: Optional[float] = 63.0
    tip_speed_ratio: Optional[float] = 7.5
    max_tip_speed: Optional[float] = 80.0
    
    # 블레이드 구조
    blade_mass: Optional[float] = 17740.0
    blade_center_mass: Optional[float] = 20.475
    blade_I_flap: Optional[float] = 11776047.0
    blade_I_edge: Optional[float] = 565.48
    
    # 타워 파라미터
    tower_height: Optional[float] = 90.0
    tower_base_diameter: Optional[float] = 6.0
    tower_top_diameter: Optional[float] = 3.87
    tower_wall_thickness: Optional[float] = 0.027
    tower_mass: Optional[float] = 347460.0
    
    # 나셀 & 허브
    nacelle_mass: Optional[float] = 240000.0
    hub_mass: Optional[float] = 56780.0
    hub_radius: Optional[float] = 1.5
    
    # 드라이브트레인
    gearbox_ratio: Optional[float] = 97.0
    generator_efficiency: Optional[float] = 0.944
    gearbox_efficiency: Optional[float] = 0.975
    
    # 제어 시스템
    pitch_control_mode: Optional[str] = "collective"
    yaw_control_mode: Optional[str] = "active"
    max_pitch_rate: Optional[float] = 8.0
    max_yaw_rate: Optional[float] = 0.3
    
    # === 플랫폼 세부 파라미터 ===
    platform_type: Optional[str] = "semisubmersible"
    draft: Optional[float] = 20.0
    displacement: Optional[float] = 13917.0
    
    # 플랫폼 기하학
    platform_length: Optional[float] = 40.0
    platform_width: Optional[float] = 40.0
    platform_height: Optional[float] = 30.0
    
    # 질량 특성
    platform_mass: Optional[float] = 13917000.0
    center_of_gravity_x: Optional[float] = 0.0
    center_of_gravity_y: Optional[float] = 0.0
    center_of_gravity_z: Optional[float] = -13.46
    
    # 관성 모멘트
    I_xx: Optional[float] = 6827.397e6
    I_yy: Optional[float] = 6827.397e6
    I_zz: Optional[float] = 1.226e10
    I_xy: Optional[float] = 0.0
    I_xz: Optional[float] = 0.0
    I_yz: Optional[float] = 0.0
    
    # 부력 특성
    waterplane_area: Optional[float] = 1017.876
    center_of_buoyancy_z: Optional[float] = -10.0
    
    # === 무어링 시스템 세부 파라미터 ===
    mooring_lines: Optional[int] = 3
    line_length: Optional[float] = 902.2
    line_diameter: Optional[float] = 0.09
    anchor_radius: Optional[float] = 837.6
    
    # 라인 재료 특성
    line_mass_density: Optional[float] = 113.35
    line_stiffness: Optional[float] = 384.243e6
    line_damping: Optional[float] = -0.8
    line_drag_coefficient: Optional[float] = 2.4
    
    # 앵커 특성
    anchor_type: Optional[str] = "drag_embedment"
    anchor_mass: Optional[float] = 1e5
    soil_friction_coefficient: Optional[float] = 0.65
    
    # Fairlead 위치 (3개 라인)
    fairlead_x_1: Optional[float] = 20.434
    fairlead_y_1: Optional[float] = 0.0
    fairlead_z_1: Optional[float] = -14.0
    fairlead_x_2: Optional[float] = -10.217
    fairlead_y_2: Optional[float] = 17.699
    fairlead_z_2: Optional[float] = -14.0
    fairlead_x_3: Optional[float] = -10.217
    fairlead_y_3: Optional[float] = -17.699
    fairlead_z_3: Optional[float] = -14.0
    
    # 앵커 위치
    anchor_x_1: Optional[float] = 837.6
    anchor_y_1: Optional[float] = 0.0
    anchor_z_1: Optional[float] = -200.0
    anchor_x_2: Optional[float] = -418.8
    anchor_y_2: Optional[float] = 725.383
    anchor_z_2: Optional[float] = -200.0
    anchor_x_3: Optional[float] = -418.8
    anchor_y_3: Optional[float] = -725.383
    anchor_z_3: Optional[float] = -200.0
    
    # === 환경 조건 세부 파라미터 ===
    water_depth: Optional[float] = 200.0
    
    # 파랑 조건
    wave_height: Optional[float] = 10.8
    wave_period: Optional[float] = 9.8
    wave_spectrum: Optional[str] = "JONSWAP"
    gamma: Optional[float] = 3.3
    wave_direction: Optional[float] = 0.0
    wave_spreading: Optional[float] = 2.0
    
    # 바람 조건  
    wind_speed: Optional[float] = 11.4
    wind_direction: Optional[float] = 0.0
    turbulence_intensity: Optional[float] = 0.14
    wind_shear_exponent: Optional[float] = 0.2
    wind_spectrum: Optional[str] = "Kaimal"
    
    # 해류 조건
    current_speed_surface: Optional[float] = 1.0
    current_speed_depth: Optional[float] = 0.3
    current_direction: Optional[float] = 0.0
    current_profile: Optional[str] = "linear"
    
    # === 해석 설정 ===
    # 시뮬레이션 설정
    simulation_time: Optional[float] = 600.0
    time_step: Optional[float] = 0.0125
    output_frequency: Optional[float] = 0.0125
    
    # Load Cases (DLC)
    dlc_selection: Optional[str] = "IEC61400-3"
    safety_factors: Optional[bool] = True
    fatigue_analysis: Optional[bool] = True
    ultimate_analysis: Optional[bool] = True
    
    # 출력 채널
    output_tower_base_loads: Optional[bool] = True
    output_platform_motion: Optional[bool] = True
    output_mooring_tension: Optional[bool] = True
    output_power_generation: Optional[bool] = True
    output_blade_loads: Optional[bool] = True

class JobStatus(BaseModel):
    """작업 상태 모델"""
    job_id: str
    status: str  # "pending", "running", "completed", "failed"
    created_at: datetime
    completed_at: Optional[datetime] = None
    progress: Optional[float] = 0.0
    message: Optional[str] = None

class AnalysisResult(BaseModel):
    """해석 결과 모델"""
    job_id: str
    status: str
    parameters: Dict[str, Any]
    results: Optional[Dict[str, Any]] = None
    error: Optional[str] = None

# API 엔드포인트들

@app.get("/")
async def root():
    """루트 엔드포인트"""
    return {
        "message": "WEIS UI API Server",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/api/parameters")
async def get_available_parameters():
    """설정 가능한 파라미터 목록 반환"""
    try:
        parameters = weis_wrapper.get_available_parameters()
        return {
            "status": "success",
            "parameters": parameters
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/parameters/expert")
async def get_expert_parameters():
    """전문가용 파라미터 목록 반환"""
    try:
        parameters = weis_wrapper.get_expert_parameters()
        return {
            "status": "success",
            "parameters": parameters
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analysis/start")
async def start_analysis(parameters: AnalysisParameters, background_tasks: BackgroundTasks):
    """기본 해석 시작 (초보자용)"""
    try:
        # 작업 ID 생성
        job_id = str(uuid.uuid4())
        
        # 작업 상태 초기화
        job_storage[job_id] = {
            "job_id": job_id,
            "status": "pending",
            "created_at": datetime.now(),
            "parameters": parameters.dict(),
            "progress": 0.0,
            "analysis_type": "basic"
        }
        
        # 백그라운드에서 해석 실행
        background_tasks.add_task(run_weis_analysis, job_id, parameters.dict())
        
        return {
            "status": "success",
            "job_id": job_id,
            "message": "기본 해석이 시작되었습니다."
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analysis/expert/start")
async def start_expert_analysis(parameters: ExpertAnalysisParameters, background_tasks: BackgroundTasks):
    """전문가용 해석 시작"""
    try:
        # 작업 ID 생성
        job_id = str(uuid.uuid4())
        
        # 작업 상태 초기화
        job_storage[job_id] = {
            "job_id": job_id,
            "status": "pending",
            "created_at": datetime.now(),
            "parameters": parameters.dict(),
            "progress": 0.0,
            "analysis_type": "expert"
        }
        
        # 백그라운드에서 전문가 해석 실행
        background_tasks.add_task(run_weis_analysis, job_id, parameters.dict())
        
        return {
            "status": "success",
            "job_id": job_id,
            "message": "해석이 시작되었습니다."
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/analysis/{job_id}/status")
async def get_job_status(job_id: str):
    """작업 상태 조회"""
    if job_id not in job_storage:
        raise HTTPException(status_code=404, detail="작업을 찾을 수 없습니다.")
    
    job_info = job_storage[job_id]
    return {
        "status": "success",
        "job": job_info
    }

@app.get("/api/analysis/{job_id}/results")
async def get_analysis_results(job_id: str):
    """해석 결과 조회"""
    if job_id not in job_storage:
        raise HTTPException(status_code=404, detail="작업을 찾을 수 없습니다.")
    
    job_info = job_storage[job_id]
    
    if job_info["status"] != "completed":
        raise HTTPException(status_code=400, detail="해석이 아직 완료되지 않았습니다.")
    
    return {
        "status": "success",
        "job_id": job_id,
        "results": job_info.get("results"),
        "parameters": job_info.get("parameters")
    }

@app.get("/api/analysis/jobs")
async def list_jobs():
    """모든 작업 목록 조회"""
    jobs = [
        {
            "job_id": job_id,
            "status": job_info["status"],
            "created_at": job_info["created_at"],
            "progress": job_info.get("progress", 0.0)
        }
        for job_id, job_info in job_storage.items()
    ]
    
    return {
        "status": "success",
        "jobs": jobs
    }

@app.delete("/api/analysis/{job_id}")
async def delete_job(job_id: str):
    """작업 삭제"""
    if job_id not in job_storage:
        raise HTTPException(status_code=404, detail="작업을 찾을 수 없습니다.")
    
    del job_storage[job_id]
    
    return {
        "status": "success",
        "message": "작업이 삭제되었습니다."
    }

# 백그라운드 작업 함수
async def run_weis_analysis(job_id: str, parameters: Dict[str, Any]):
    """백그라운드에서 WEIS 해석 실행"""
    try:
        # 상태 업데이트: 실행 중
        job_storage[job_id].update({
            "status": "running",
            "progress": 10.0,
            "message": "입력 파일 생성 중..."
        })
        
        # 입력 파일 생성
        input_file = weis_wrapper.create_input_file(parameters)
        
        # 상태 업데이트: 해석 진행
        job_storage[job_id].update({
            "progress": 30.0,
            "message": "WEIS 해석 실행 중..."
        })
        
        # 해석 실행 시뮬레이션 (실제로는 시간이 오래 걸림)
        await asyncio.sleep(5)  # 5초 대기 (실제 해석 시뮬레이션)
        
        # WEIS 실행
        results = weis_wrapper.run_analysis(input_file)
        
        if results["status"] == "success":
            # 상태 업데이트: 완료
            job_storage[job_id].update({
                "status": "completed",
                "progress": 100.0,
                "message": "해석이 완료되었습니다.",
                "completed_at": datetime.now(),
                "results": results["results"]
            })
        else:
            # 상태 업데이트: 실패
            job_storage[job_id].update({
                "status": "failed",
                "progress": 0.0,
                "message": f"해석 실패: {results.get('error', '알 수 없는 오류')}",
                "completed_at": datetime.now(),
                "error": results.get("error")
            })
            
    except Exception as e:
        # 상태 업데이트: 오류
        job_storage[job_id].update({
            "status": "failed",
            "progress": 0.0,
            "message": f"해석 중 오류 발생: {str(e)}",
            "completed_at": datetime.now(),
            "error": str(e)
        })

# 헬스 체크 엔드포인트
@app.get("/health")
async def health_check():
    """서버 상태 확인"""
    return {
        "status": "healthy",
        "timestamp": datetime.now(),
        "active_jobs": len([j for j in job_storage.values() if j["status"] == "running"])
    }

if __name__ == "__main__":
    # 개발 서버 실행
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Box, Cylinder, Sphere } from '@react-three/drei';
import * as THREE from 'three';

// 해상풍력 플랫폼 3D 컴포넌트
const Platform3D = ({ platformData, motionData, isAnimating = false }) => {
  return (
    <div className="platform-3d-container">
      <Canvas 
        camera={{ position: [50, 30, 50], fov: 60 }}
        style={{ height: '500px', background: 'linear-gradient(to bottom, #87CEEB 0%, #4682B4 70%, #191970 100%)' }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[10, 10, 10]} />
        
        {/* 해상 플랫폼 */}
        <FloatingPlatform 
          platformData={platformData}
          motionData={motionData}
          isAnimating={isAnimating}
        />
        
        {/* 무어링 라인들 */}
        <MooringLines 
          platformData={platformData}
          motionData={motionData}
        />
        
        {/* 해수면 */}
        <Ocean />
        
        {/* 바람 터빈 */}
        <WindTurbine 
          platformData={platformData}
          motionData={motionData}
          isAnimating={isAnimating}
        />
        
        {/* 좌표계 및 스케일 */}
        <CoordinateSystem />
        
        <OrbitControls 
          enablePan={true} 
          enableZoom={true} 
          enableRotate={true}
          maxDistance={200}
          minDistance={20}
        />
      </Canvas>
      
      <div className="platform-controls">
        <div className="control-info">
          <h4>🎮 3D 컨트롤</h4>
          <p>마우스: 회전, 확대/축소, 이동</p>
          <p>휠: 확대/축소</p>
        </div>
      </div>
    </div>
  );
};

// 부유식 플랫폼 컴포넌트
const FloatingPlatform = ({ platformData, motionData, isAnimating }) => {
  const platformRef = useRef();
  const deckRef = useRef();
  
  useFrame((state) => {
    if (platformRef.current && isAnimating && motionData) {
      const time = state.clock.elapsedTime;
      
      // 플랫폼 전체 움직임 (surge, heave만) - 현실적인 범위로 제한
      // 해상풍력 플랫폼의 일반적인 움직임: surge ±5m, heave ±2m
      const maxSurgeMeters = Math.min(Math.abs(motionData.maxSurge || 2), 5);
      const maxHeaveMeters = Math.min(Math.abs(motionData.maxHeave || 1), 2);
      
      const surge = motionData.surge ? Math.sin(time * 0.1) * maxSurgeMeters : 0;
      const heave = motionData.heave ? Math.cos(time * 0.08) * maxHeaveMeters : 0;
      
      platformRef.current.position.x = surge;
      platformRef.current.position.y = heave;
    }
    
    // 상부 데크만 pitch 회전 (현실적인 범위로 제한)
    if (deckRef.current && isAnimating && motionData) {
      const time = state.clock.elapsedTime;
      // pitch 값을 현실적인 범위로 제한 (최대 ±3도 = ±0.052 라디안)
      const maxPitchRadians = Math.min(Math.abs(motionData.maxPitch || 0.02), 0.052);
      // 더 느린 주기로 변경 (약 10초 주기)
      const pitch = motionData.pitch ? Math.sin(time * 0.1) * maxPitchRadians : 0;
      deckRef.current.rotation.x = pitch;
    }
  });

  const platformType = platformData?.platform_type || 'semisubmersible';
  
  return (
    <group ref={platformRef} position={[0, 0, 0]}>
      {platformType === 'semisubmersible' && <SemiSubmersible platformData={platformData} deckRef={deckRef} />}
      {platformType === 'spar' && <SparPlatform platformData={platformData} deckRef={deckRef} />}
      {platformType === 'TLP' && <TLPPlatform platformData={platformData} deckRef={deckRef} />}
      
      {/* 플랫폼 라벨 */}
      <Text
        position={[0, 15, 0]}
        fontSize={3}
        color="#61dafb"
        anchorX="center"
        anchorY="middle"
      >
        {platformType.toUpperCase()}
      </Text>
    </group>
  );
};

// 세미서브머시블 플랫폼
const SemiSubmersible = ({ platformData, deckRef }) => {
  const draft = platformData?.draft || 20;
  // const displacement = platformData?.displacement || 13000;
  
  return (
    <group>
      {/* 메인 플랫폼 데크 (pitch 회전 적용) */}
      <group ref={deckRef}>
        <Box 
          position={[0, 5, 0]} 
          args={[30, 2, 30]} 
          material={new THREE.MeshLambertMaterial({ color: '#4169E1' })}
        />
      </group>
      
      {/* 플로터 (4개 코너) - 회전하지 않음 */}
      {[-10, 10].map((x, i) => 
        [-10, 10].map((z, j) => (
          <Cylinder
            key={`floater-${i}-${j}`}
            position={[x, -draft/2, z]}
            args={[3, 3, draft, 8]}
            material={new THREE.MeshLambertMaterial({ color: '#FF6347' })}
          />
        ))
      )}
      
      {/* 연결 브레이스 - 회전하지 않음 */}
      {[-10, 10].map((x, i) => (
        <Box 
          key={`brace-x-${i}`}
          position={[x, -5, 0]} 
          args={[2, draft-10, 20]} 
          material={new THREE.MeshLambertMaterial({ color: '#4169E1' })}
        />
      ))}
      {[-10, 10].map((z, i) => (
        <Box 
          key={`brace-z-${i}`}
          position={[0, -5, z]} 
          args={[20, draft-10, 2]} 
          material={new THREE.MeshLambertMaterial({ color: '#4169E1' })}
        />
      ))}
    </group>
  );
};

// 스파 플랫폼
const SparPlatform = ({ platformData, deckRef }) => {
  const draft = platformData?.draft || 100;
  
  return (
    <group>
      {/* 스파 본체 - 회전하지 않음 */}
      <Cylinder
        position={[0, -draft/2 + 5, 0]}
        args={[8, 8, draft, 12]}
        material={new THREE.MeshLambertMaterial({ color: '#32CD32' })}
      />
      
      {/* 상부 플랫폼 (pitch 회전 적용) */}
      <group ref={deckRef}>
        <Cylinder
          position={[0, 8, 0]}
          args={[12, 12, 4, 12]}
          material={new THREE.MeshLambertMaterial({ color: '#4169E1' })}
        />
      </group>
      
      {/* 하부 가중체 - 회전하지 않음 */}
      <Cylinder
        position={[0, -draft + 10, 0]}
        args={[6, 6, 15, 8]}
        material={new THREE.MeshLambertMaterial({ color: '#696969' })}
      />
    </group>
  );
};

// TLP 플랫폼
const TLPPlatform = ({ platformData, deckRef }) => {
  return (
    <group>
      {/* 메인 데크 (pitch 회전 적용) */}
      <group ref={deckRef}>
        <Box 
          position={[0, 5, 0]} 
          args={[25, 3, 25]} 
          material={new THREE.MeshLambertMaterial({ color: '#4169E1' })}
        />
      </group>
      
      {/* 텐던 컬럼들 (4개) - 회전하지 않음 */}
      {[-8, 8].map((x, i) => 
        [-8, 8].map((z, j) => (
          <Cylinder
            key={`tendon-${i}-${j}`}
            position={[x, -12, z]}
            args={[2, 2, 20, 8]}
            material={new THREE.MeshLambertMaterial({ color: '#FF6347' })}
          />
        ))
      )}
    </group>
  );
};

// 무어링 라인
const MooringLines = ({ platformData, motionData }) => {
  const mooringLines = platformData?.mooring_lines || 3;
  const anchorRadius = platformData?.anchor_radius || 80;
  // const lineLength = platformData?.line_length || 90;
  
  return (
    <group>
      {Array.from({ length: mooringLines }, (_, i) => {
        const angle = (i * 2 * Math.PI) / mooringLines;
        const anchorX = Math.cos(angle) * anchorRadius;
        const anchorZ = Math.sin(angle) * anchorRadius;
        
        // 무어링 라인을 곡선으로 표현
        const points = [];
        for (let j = 0; j <= 20; j++) {
          const t = j / 20;
          const x = t * anchorX;
          const z = t * anchorZ;
          const y = -t * t * 30; // 포물선 모양
          points.push(new THREE.Vector3(x, y, z));
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        
        return (
          <group key={`mooring-${i}`}>
            {/* 무어링 라인 */}
            <line geometry={geometry}>
              <lineBasicMaterial color="#FFD700" linewidth={2} />
            </line>
            
            {/* 앵커 */}
            <Box
              position={[anchorX, -35, anchorZ]}
              args={[3, 2, 3]}
              material={new THREE.MeshLambertMaterial({ color: '#8B4513' })}
            />
          </group>
        );
      })}
    </group>
  );
};

// 바람 터빈
const WindTurbine = ({ platformData, isAnimating }) => {
  const rotorRef = useRef();
  const hubHeight = platformData?.hub_height || 90;
  const rotorDiameter = platformData?.rotor_diameter || 126;
  
  useFrame((state) => {
    if (rotorRef.current && isAnimating) {
      rotorRef.current.rotation.z += 0.02; // 로터 회전
    }
  });
  
  return (
    <group position={[0, 10, 0]}>
      {/* 타워 */}
      <Cylinder
        position={[0, hubHeight/2, 0]}
        args={[2.5, 3.5, hubHeight, 12]}
        material={new THREE.MeshLambertMaterial({ color: '#FFFFFF' })}
      />
      
      {/* 나셀 */}
      <Box
        position={[0, hubHeight, 0]}
        args={[12, 4, 6]}
        material={new THREE.MeshLambertMaterial({ color: '#C0C0C0' })}
      />
      
      {/* 허브 */}
      <Sphere
        position={[0, hubHeight, 3]}
        args={[2, 16, 16]}
        material={new THREE.MeshLambertMaterial({ color: '#808080' })}
      />
      
      {/* 로터 블레이드 */}
      <group ref={rotorRef} position={[0, hubHeight, 3]}>
        {[0, 120, 240].map((angle, i) => (
          <group key={`blade-${i}`} rotation={[0, 0, (angle * Math.PI) / 180]}>
            <Box
              position={[0, rotorDiameter/4, 0]}
              args={[0.5, rotorDiameter/2, 2]}
              material={new THREE.MeshLambertMaterial({ color: '#FFFFFF' })}
            />
          </group>
        ))}
      </group>
    </group>
  );
};

// 해수면
const Ocean = () => {
  const oceanRef = useRef();
  
  useFrame((state) => {
    if (oceanRef.current) {
      // 회전 대신 미세한 Y축 위치 변화로 파도 효과 구현
      oceanRef.current.position.y = -2 + Math.sin(state.clock.elapsedTime * 0.3) * 0.3;
    }
  });
  
  return (
    <Box
      ref={oceanRef}
      position={[0, -2, 0]}
      args={[200, 1, 200]}
      material={new THREE.MeshLambertMaterial({ 
        color: '#006994', 
        transparent: true, 
        opacity: 0.7 
      })}
    />
  );
};

// 좌표계
const CoordinateSystem = () => {
  return (
    <group>
      {/* X축 (빨간색) */}
      <Box position={[15, -30, 0]} args={[30, 0.2, 0.2]}>
        <meshBasicMaterial color="red" />
      </Box>
      <Text position={[25, -30, 0]} fontSize={2} color="red">X</Text>
      
      {/* Y축 (녹색) */}
      <Box position={[0, -15, 0]} args={[0.2, 30, 0.2]}>
        <meshBasicMaterial color="green" />
      </Box>
      <Text position={[0, -5, 0]} fontSize={2} color="green">Y</Text>
      
      {/* Z축 (파란색) */}
      <Box position={[0, -30, 15]} args={[0.2, 0.2, 30]}>
        <meshBasicMaterial color="blue" />
      </Box>
      <Text position={[0, -30, 25]} fontSize={2} color="blue">Z</Text>
    </group>
  );
};

export default Platform3D;
import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Preload, useGLTF } from '@react-three/drei';
import CanvasLoader from '../Loader';
import CanvasErrorBoundary from '../CanvasErrorBoundary';
import { isWebGLSupported } from '../../utils/webgl';

const ComputersFallback = () => (
  <div className="computers-fallback w-full h-full flex items-end justify-end pr-10 pb-20 pointer-events-none select-none">
    <div className="relative w-[360px] xl:w-[440px] opacity-90">
      <svg viewBox="0 0 420 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-xl" aria-hidden="true">
        {/* Desk surface */}
        <rect x="28" y="218" width="364" height="14" rx="7" fill="#151030" stroke="#74ee15" strokeWidth="1.5" strokeOpacity="0.6" />
        <rect x="64" y="232" width="12" height="36" rx="4" fill="#151030" />
        <rect x="344" y="232" width="12" height="36" rx="4" fill="#151030" />

        {/* Monitor stand */}
        <rect x="198" y="190" width="24" height="28" rx="4" fill="#1f1a3d" />
        <rect x="166" y="210" width="88" height="8" rx="4" fill="#2a2452" />

        {/* Monitor frame */}
        <rect x="86" y="54" width="248" height="142" rx="12" fill="#0e1026" stroke="#74ee15" strokeWidth="2.5" />
        <rect x="98" y="66" width="224" height="118" rx="6" fill="#050816" />

        {/* Code lines inside monitor */}
        <rect x="114" y="84" width="52" height="7" rx="3.5" fill="#74ee15" opacity="0.85" />
        <rect x="174" y="84" width="86" height="7" rx="3.5" fill="#aaa6c3" opacity="0.55" />
        <rect x="128" y="102" width="110" height="7" rx="3.5" fill="#915edd" opacity="0.85" />
        <rect x="128" y="120" width="76" height="7" rx="3.5" fill="#38bdf8" opacity="0.7" />
        <rect x="212" y="120" width="64" height="7" rx="3.5" fill="#aaa6c3" opacity="0.45" />
        <rect x="128" y="138" width="142" height="7" rx="3.5" fill="#74ee15" opacity="0.5" />
        <rect x="114" y="156" width="44" height="7" rx="3.5" fill="#915edd" opacity="0.75" />

        {/* Subtle keyboard */}
        <rect x="148" y="205" width="124" height="6" rx="3" fill="#aaa6c3" opacity="0.4" />

        {/* Decorative floating nodes */}
        <circle cx="56" cy="96" r="6" fill="#74ee15" opacity="0.7" />
        <circle cx="364" cy="78" r="8" fill="#915edd" opacity="0.65" />
        <circle cx="352" cy="148" r="4" fill="#38bdf8" opacity="0.65" />
      </svg>
    </div>
  </div>
);

const Computers = ({ isMobile }) => {
  const computer = useGLTF('./desktop_pc/scene.gltf')
  return (
    <mesh>
      <hemisphereLight intensity={2} groundColor="black" />
      <pointLight intensity={1} />
      <spotLight
        position={[-20, 50, 10]}
        angle={0.12}
        penumbra={1}
        intensity={1}
        castShadow
        shadow-mapSize={1024}
      />

      <primitive
        object={computer.scene}
        scale={isMobile ? 0.6 : 0.75}
        position={isMobile ? [0, -3, -2.2] : [0, -3.25, -1.5]}
        rotation={[-0.01, -0.2, -0.1]}
      />
    </mesh>
  )
}

const ComputerCanvas = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(isWebGLSupported());

    const mediaQuery = window.matchMedia('(max-width: 768px)');
    setIsMobile(mediaQuery.matches);
    const handleMediaQueryChange = (event) => {
      setIsMobile(event.matches);
    };
    mediaQuery.addEventListener('change', handleMediaQueryChange);
    return () => {
      mediaQuery.removeEventListener('change', handleMediaQueryChange);
    };
  }, []);

  const fallback = <ComputersFallback />;

  if (!webglOk) {
    return fallback;
  }

  return (
    <CanvasErrorBoundary fallback={fallback}>
      <Canvas
        frameloop="demand"
        shadows
        camera={{ position: [20, 3, 5], fov: 25 }}
        gl={{ preserveDrawingBuffer: true }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setWebglOk(false);
          });
        }}
      >
        <Suspense fallback={<CanvasLoader />}>
          <OrbitControls
            enableZoom={false}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 2}
          />
          <Computers isMobile={isMobile} />
        </Suspense>
        <Preload all />
      </Canvas>
    </CanvasErrorBoundary>
  );
};

export default ComputerCanvas;
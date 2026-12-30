import React, { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Decal, Float, OrbitControls, Preload, useTexture } from '@react-three/drei'
import CanvasLoader from '../Loader'
import CanvasErrorBoundary from '../CanvasErrorBoundary'
import { isWebGLSupported } from '../../utils/webgl'

const BallFallback = ({ icon, name }) => (
  <div
    className="tech-fallback-icon w-24 h-24 mx-auto rounded-full bg-tertiary border border-neon/40 flex items-center justify-center p-4 shadow-md transition-transform duration-300 hover:-translate-y-1"
    title={name}
  >
    <img
      src={icon}
      alt={name || 'Technology icon'}
      className="w-full h-full object-contain"
      loading="lazy"
    />
  </div>
)

const Ball = (props) => {
  const [decal] = useTexture([props.imgUrl])
  return (
    <Float speed={1.75} rotationIntensity={1} floatIntensity={2}>
      <ambientLight intensity={0.25} />
      <directionalLight position={[0, 0, 0.05]} />
      <mesh castShadow receiveShadow scale={2.75}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#fff8eb" polygonOffset polygonOffsetFactor={-5} flatShading />
        <Decal
          map={decal}
          position={[0, 0, 1]}
          rotation={[2 * Math.PI, 0, 6.25]}
          flatShading
        />
        <Decal
          position={[0, 0, 1]}
          map={decal}
          rotation={[2 * Math.PI, 0, 6.25]}
          flatShading
        />
      </mesh>
    </Float>
  )
}

const BallCanvas = ({ icon, name }) => {
  const [webglOk, setWebglOk] = useState(true)

  useEffect(() => {
    setWebglOk(isWebGLSupported())
  }, [])

  const fallback = <BallFallback icon={icon} name={name} />

  if (!webglOk) {
    return fallback
  }

  return (
    <CanvasErrorBoundary fallback={fallback}>
      <Canvas
        frameloop="demand"
        gl={{ preserveDrawingBuffer: true }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            setWebglOk(false)
          })
        }}
      >
        <Suspense fallback={<CanvasLoader />}>
          <OrbitControls
            enableZoom={false}
            maxPolarAngle={Math.PI / 2}
            minPolarAngle={Math.PI / 2}
          />
          <Ball imgUrl={icon} />
        </Suspense>
        <Preload all />
      </Canvas>
    </CanvasErrorBoundary>
  )
}

export default BallCanvas
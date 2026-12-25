import { Suspense, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls, ContactShadows } from '@react-three/drei'
import HeartModel from './HeartModel'

function FallbackHeart() {
  return (
    <mesh>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial color="#D92345" roughness={0.4} metalness={0.2} />
    </mesh>
  )
}

export default function HeartScene() {
  const pointer = useRef({ x: 0, y: 0 })
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <div
      className="w-full h-full min-h-[420px]"
      onMouseMove={(e) => {
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
        pointer.current.x = ((e.clientX - r.left) / r.width - 0.5) * 2
        pointer.current.y = -((e.clientY - r.top) / r.height - 0.5) * 2
      }}
      onMouseLeave={() => { pointer.current = {x:0,y:0} }}
    >
      <Canvas camera={{ position: [0, 0.2, 4.2], fov: 42 }} dpr={[1, 1.8]} gl={{ antialias: true, alpha: true, premultipliedAlpha: false }} style={{ background: 'transparent' }} onCreated={({ gl }) => { gl.setClearColor(0x000000, 0) }}>
        <ambientLight intensity={0.45} color="#ffd6de" />
        <directionalLight position={[4, 5, 4]} intensity={2.2} color="#ff8fa1" />
        <directionalLight position={[-4, 2, -3]} intensity={1.2} color="#873DAD" />
        <pointLight position={[0, -2, 3]} intensity={1.5} color="#D92345" />
        <spotLight position={[2, 4, 3]} angle={0.5} penumbra={0.8} intensity={2} color="#ffb3c1" />
        <Suspense fallback={<FallbackHeart />}>
          {!reduced ? <HeartModel pointer={pointer} /> : <FallbackHeart />}
          <Environment preset="city" />
        </Suspense>
        <ContactShadows position={[0, -1.8, 0]} opacity={0.35} scale={8} blur={2.4} far={4} color="#1a0010" />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={reduced} autoRotateSpeed={0.8} maxPolarAngle={Math.PI/1.7} minPolarAngle={Math.PI/3} />
      </Canvas>
    </div>
  )
}

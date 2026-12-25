
import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, Float } from '@react-three/drei'
import * as THREE from 'three'

export default function HeartModel({ pointer }: { pointer: React.MutableRefObject<{x:number;y:number}> }) {
  const group = useRef<THREE.Group>(null)
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/anatomical-heart.glb`)
  const clone = useMemo(() => {
    const c = scene.clone(true)
    const box = new THREE.Box3().setFromObject(c)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    c.position.sub(center)
    const maxDim = Math.max(size.x, size.y, size.z) || 1
    const s = 2.2 / maxDim
    c.scale.setScalar(s)
    c.traverse((o: any) => {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.material.needsUpdate = true }
    })
    return c
  }, [scene])

  useFrame((state, delta) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    const beat = 1 + Math.sin(t * 5.2) * 0.035 + Math.sin(t * 10.4) * 0.015
    group.current.scale.setScalar(beat)
    group.current.position.x = Math.sin(t * 0.35) * 0.35 + pointer.current.x * 0.25
    group.current.position.y = Math.cos(t * 0.5) * 0.18 + pointer.current.y * 0.15
    group.current.rotation.y += delta * 0.25
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, pointer.current.y * 0.25 + 0.15, 0.03)
    group.current.rotation.z = Math.sin(t * 0.4) * 0.05
  })

  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4}>
      <group ref={group}>
        <primitive object={clone} />
      </group>
    </Float>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}models/anatomical-heart.glb`)

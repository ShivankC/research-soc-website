import { installScene } from './deskScene'
import { Component, useEffect, useRef, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei'
import type { Points } from 'three'
import { useDesk } from '../store'

const motes = new Float32Array(Array.from({ length: 105 }, (_, i) => {
  const offset = Math.sin(i * 298.71) * 0.5 + 0.5
  return i % 3 === 2 ? offset : (offset - 0.5) * 1600
}))

function Dust({ reducedMotion }: { reducedMotion: boolean }) {
  const points = useRef<Points>(null)
  useFrame(({ clock }, delta) => {
    const scene = points.current
    if (!scene) return
    const focus = useDesk.getState().focusMode
    const turn = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.16) * 0.018
    scene.rotation.z += ((focus ? 0 : turn) - scene.rotation.z) * Math.min(delta * 2, 1)
  })
  const dust = getComputedStyle(document.documentElement).getPropertyValue('--dust').trim()

  return (
    <>
      <OrthographicCamera makeDefault position={[0, 0, 10]} />
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[motes, 3]} />
        </bufferGeometry>
        <pointsMaterial color={dust} size={2} sizeAttenuation={false} opacity={0.44} transparent depthWrite={false} />
      </points>
    </>
  )
}

class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function Atmosphere({ reducedMotion }: { reducedMotion: boolean }) {
  useEffect(()=>{
    if(reducedMotion) return
    return installScene()
  },[reducedMotion])
  return (
    <div className="atmosphere" aria-hidden="true">
      <CanvasBoundary>
        <Canvas dpr={1} gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }} frameloop={reducedMotion ? 'demand' : 'always'}>
          <Dust reducedMotion={reducedMotion} />
        </Canvas>
      </CanvasBoundary>
    </div>
  )
}

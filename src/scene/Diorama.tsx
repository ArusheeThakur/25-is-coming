import { Canvas, useThree } from '@react-three/fiber'
import { Component, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { PerspectiveCamera, Vector3 } from 'three'
import { Contact } from './clay'
import { Chase, StillChase } from './chase/Chase'
import type { SoundCue } from '../audio/chaseAudio'

type DioramaProps = {
  reducedMotion: boolean
  playSound: (cue: SoundCue, strength?: number) => void
}

const focus = new Vector3(0.51, 1.11, 0.13)
const view = new Vector3(-0.161, 0.305, 0.921).normalize()
const up = new Vector3(0, 1, 0)
const right = up.clone().cross(view).normalize()
const cameraUp = view.clone().cross(right)
const bounds = [
  [-5.11, -0.38, -6.37], [5.11, -0.38, -6.37],
  [-5.11, -0.38, 6.37], [5.11, -0.38, 6.37],
  [-5.11, 2.72, -2.9], [5.11, 2.72, -3.88],
  [-2.47, 6.04, -3.47], [1.53, 6.02, -3.46], [3.30, 5.42, -3.46],
  [-2.47, 6.00, -0.96], [1.53, 6.00, -0.96], [3.67, 3.85, 4.08],
].map((point) => new Vector3(...point).sub(focus))

function CameraRig({ cameraRest }: { cameraRest: RefObject<Vector3> }) {
  const camera = useThree((state) => state.camera)
  const { width, height } = useThree((state) => state.size)
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || width === 0 || height === 0) return
    camera.fov = 46
    camera.aspect = width / height
    const vertical = Math.tan(camera.fov * Math.PI / 360)
    const horizontal = vertical * camera.aspect
    const distance = Math.max(...bounds.map((point) => point.dot(view) + Math.max(
      Math.abs(point.dot(right)) / (horizontal * 0.94),
      Math.abs(point.dot(cameraUp)) / (vertical * 0.93),
    )))
    cameraRest.current.copy(focus).addScaledVector(view, distance)
    camera.position.copy(cameraRest.current)
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, cameraRest, width, height, invalidate])
  return null
}

function Studio() {
  const compact = useThree((state) => state.size.width < 680)
  const shadowSize = compact ? 1024 : 1536
  return (
    <>
      <hemisphereLight args={['#fff2e2', '#c6a28a', 1.69]} />
      <directionalLight
        position={[-6.4, 10.5, 3.7]}
        color="#fff0d7"
        intensity={2.69}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-8.4}
        shadow-camera-right={8.4}
        shadow-camera-top={8.9}
        shadow-camera-bottom={-8.9}
        shadow-camera-far={29}
        shadow-normalBias={0.031}
        shadow-bias={-0.00025}
        shadow-radius={compact ? 7 : 11}
        shadow-intensity={0.75}
      />
      <directionalLight position={[7, 7, -7]} color="#ffe2c7" intensity={0.94} />
      <directionalLight position={[2, 4, 10]} color="#e4e9ff" intensity={0.33} />
      <mesh position-y={-0.381} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[180, 180]} />
        <shadowMaterial opacity={0.20} />
      </mesh>
      <Contact position={[0.23, -0.378, 0.25]} size={[12.38, 14.5]} opacity={0.50} />
    </>
  )
}

function World({ reducedMotion, playSound }: DioramaProps) {
  const cameraRest = useRef(new Vector3())
  return (
    <>
      <CameraRig cameraRest={cameraRest} />
      <Studio />
      {reducedMotion ? <StillChase /> : <Chase cameraRest={cameraRest} playSound={playSound} />}
    </>
  )
}

function unavailable() {
  return <p className="scene-message" role="status">The 3D scene needs WebGL 2 to display.</p>
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? unavailable() : this.props.children
  }
}

export default function Diorama({ reducedMotion, playSound }: DioramaProps) {
  return (
    <SceneBoundary>
      <Canvas
        aria-label="A clay diorama of a young runner with a 2002 sign fleeing a giant red 25 along a garden path."
        role="img"
        frameloop={reducedMotion ? 'demand' : 'always'}
        dpr={[1, 1.35]}
        shadows="percentage"
        camera={{ fov: 46, near: 0.1, far: 120 }}
        gl={{ alpha: true, antialias: true, localClippingEnabled: true }}
        fallback={unavailable()}
      >
        <World reducedMotion={reducedMotion} playSound={playSound} />
      </Canvas>
    </SceneBoundary>
  )
}

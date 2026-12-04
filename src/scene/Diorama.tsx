import { BakeShadows } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Component, useLayoutEffect, type ReactNode } from 'react'
import { PerspectiveCamera, Vector3 } from 'three'
import { Contact, Lump, seeded, type Point } from './clay'
import { Garden } from './Garden'
import { Monster } from './Monster'
import { Obstacle, type ObstacleKind } from './Obstacles'
import { Runner } from './Runner'

const runnerPosition: Point = [0.34, 0.27, 4.76]
const monsterPosition: Point = [-0.55, 0.168, -3.65]
const obstacles: { kind: ObstacleKind; position: Point; yaw: number; scale?: number }[] = [
  { kind: 'career', position: [-2.73, 0.16, 0.56], yaw: -0.30, scale: 1.03 },
  { kind: 'taxes', position: [-2.70, 0.16, 4.68], yaw: -0.23, scale: 1.00 },
  { kind: 'rent', position: [3.53, 0.16, 1.89], yaw: -0.34, scale: 1.15 },
]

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
].map((point) => new Vector3(...point).sub(focus))

function CameraRig() {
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
    camera.position.copy(focus).addScaledVector(view, distance)
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, width, height, invalidate])
  return null
}

function Studio() {
  return (
    <>
      <hemisphereLight args={['#fff2e2', '#c6a28a', 1.69]} />
      <directionalLight
        position={[-6.4, 10.5, 3.7]}
        color="#fff0d7"
        intensity={2.69}
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-8.4}
        shadow-camera-right={8.4}
        shadow-camera-top={8.9}
        shadow-camera-bottom={-8.9}
        shadow-camera-far={29}
        shadow-normalBias={0.031}
        shadow-bias={-0.00025}
        shadow-radius={11}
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

function DustPuff({ position, scale, seed }: { position: Point; scale: number; seed: number }) {
  const random = seeded(seed)
  return (
    <group position={position} scale={scale}>
      <Contact position={[0, 0.003, 0]} size={[1.64, 0.99]} opacity={0.31} />
      {Array.from({ length: 9 }, (_, i) => {
        const radius = (0.124 + random() * 0.16) * (1 - i * 0.044)
        return <Lump key={i} color={['#e8caa5', '#f2d9b9', '#ead0af'][i % 3]}
          size={[radius, radius * 0.87, radius * 0.94]} position={[(random() - 0.53) * 0.76, radius * (0.53 + random() * 1.52), (random() - 0.54) * 0.65]} variant={i} />
      })}
    </group>
  )
}

function World() {
  return (
    <>
      <CameraRig />
      <Studio />
      <BakeShadows />
      <group scale-x={1.09}><Garden /></group>
      <group name="obstacles">
        {obstacles.map((obstacle) => <Obstacle key={obstacle.kind} {...obstacle} />)}
      </group>
      <Contact position={[-0.48, 0.169, -3.55]} size={[4.28, 2.87]} opacity={0.77} />
      <Contact position={[0.43, 0.17, 5.00]} size={[1.82, 1.60]} opacity={0.72} />
      <Monster position={monsterPosition} />
      <Runner position={runnerPosition} />
      <group name="dust">
        <DustPuff position={[-1.53, 0.17, -2.21]} scale={1.05} seed={173} />
        <DustPuff position={[1.15, 0.17, -3.39]} scale={0.88} seed={357} />
        <DustPuff position={[-1.05, 0.17, -4.63]} scale={0.70} seed={237} />
        <DustPuff position={[-0.31, 0.17, 3.63]} scale={0.88} seed={137} />
        <DustPuff position={[-0.75, 0.17, 2.94]} scale={0.56} seed={493} />
      </group>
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

export default function Diorama() {
  return (
    <SceneBoundary>
      <Canvas
        aria-label="A clay diorama of a young runner with a 2002 sign fleeing a giant red 25 along a garden path."
        role="img"
        frameloop="demand"
        dpr={[1, 1.5]}
        shadows="percentage"
        camera={{ fov: 46, near: 0.1, far: 120 }}
        gl={{ alpha: true, antialias: true }}
        fallback={unavailable()}
      >
        <World />
      </Canvas>
    </SceneBoundary>
  )
}

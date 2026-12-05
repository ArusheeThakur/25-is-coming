import { gsap } from 'gsap'
import { DynamicDrawUsage, InstancedMesh, Object3D, Vector3 } from 'three'
import { Lump, Strand, clay, seeded, type Point } from '../clay'
import { clamp, neutralAction, smooth, type RunnerAction } from './choreography'

export const crisisStart = -3.32
export const crisisEnd = 4.12
export const suctionCue = -1.66
export const gripStart = -0.87
export const escapeCue = 0.14
export const crisisLanding = 1.44

type CrisisPose = RunnerAction & {
  pace: number
  lock: number
  grip: number
  storm: number
  pursuit: number
  reach: number
  forward: number
}

const idle: CrisisPose = { ...neutralAction, pace: 1, lock: 0, grip: 0, storm: 0, pursuit: 0, reach: 0, forward: 0 }

export function makeCrisis() {
  const value = { ...idle }
  const timeline = gsap.timeline({ paused: true })
  const brace = { x: -0.59, lift: 0.48, bank: -1.09, pitch: 0.17, panic: 0.97, pace: 0.40, lock: 1, grip: 1, storm: 1, pursuit: 1, reach: 0.90 }
  const beats: [number, Partial<CrisisPose>, string][] = [
    [-2.31, { x: 0.12, bank: 0.10, panic: 0.22, pace: 0.88, storm: 0.35, pursuit: 0.70 }, 'sine.inOut'],
    [suctionCue, { x: 0.05, bank: 0.22, pitch: -0.13, tuck: 0.10, panic: 0.70, pace: 0.59, lock: 0.32, storm: 0.72, pursuit: 1, reach: 0.26 }, 'sine.inOut'],
    [gripStart, brace, 'power2.inOut'],
    [-0.38, { ...brace, x: -0.65, lift: 0.47, pitch: 0.13, bank: -1.14, reach: 1 }, 'sine.inOut'],
    [escapeCue, { ...brace, x: -0.61, lift: 0.50, pitch: 0.14, bank: -1.06, reach: 0.97 }, 'sine.inOut'],
    [0.65, { x: 1.72, lift: 1.00, bank: -0.34, turn: 0.34, tuck: 0.34, panic: 1, pace: 1.65, storm: 0.72, pursuit: 0.68, reach: 0.23, forward: 0.42 }, 'power2.out'],
    [1.08, { x: 1.81, lift: 0.36, bank: 0.24, pitch: 0.16, turn: -0.20, panic: 0.88, pace: 1.58, storm: 0.37, pursuit: 0.30, forward: 0.46 }, 'sine.in'],
    [crisisLanding, { x: 1.54, lift: -0.12, bank: 0.28, pitch: 0.34, turn: -0.22, tuck: 0.16, panic: 0.69, pace: 1.36, storm: 0.21, forward: 0.26 }, 'sine.out'],
    [2.12, { x: 0.84, lift: 0.09, bank: -0.15, pitch: 0.19, turn: -0.19, panic: 0.70, pace: 1.58, forward: 0.56 }, 'sine.inOut'],
    [2.90, { x: 0.19, pitch: 0.085, panic: 0.36, pace: 1.39, forward: 0.45 }, 'sine.inOut'],
    [crisisEnd, idle, 'sine.inOut'],
  ]
  let previous = crisisStart
  for (const [at, pose, ease] of beats) {
    timeline.to(value, { ...idle, ...pose, duration: at - previous, ease })
    previous = at
  }
  return {
    scan(offset: number) {
      timeline.progress(clamp((offset - crisisStart) / (crisisEnd - crisisStart)), true)
      return value
    },
    dispose() { timeline.kill() },
  }
}

const particleCount = 26
const swirls = ['#9a708a', '#785076', '#5c3c64', '#825d83'].map((color, arm) => ({
  color,
  points: Array.from({ length: 21 }, (_, i): Point => {
    const t = i / 20
    const angle = t * 5.1 + arm * Math.PI / 2
    const radius = 0.73 - t * 0.66
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.91, 0.13 + Math.sin(t * 1.8) * 0.19]
  }),
}))

export function Vortex() {
  return (
    <group name="crisis-vortex" position={[0, 0.88, 0]} rotation={[-0.17, 0.06, -0.14]}>
      <Lump size={[0.72, 0.65, 0.26]} color="#403046" />
      <Lump size={[0.396, 0.362, 0.055]} color="#281e32" position-z={0.251} smoothSurface />
      <group name="crisis-spirals">
        {swirls.map(({ color, points }) => (
          <Strand key={color} color={color} points={points} radii={[0.004, 0.071, 0.068, 0.036, 0.002]} steps={32} />
        ))}
      </group>
      <Lump name="crisis-core" size={[0.212, 0.171, 0.022]} color="#211724" position={[0, 0, 0.327]} smoothSurface castShadow={false} />
      <instancedMesh name="crisis-motes" args={[undefined, clay('#a089b1'), particleCount]} frustumCulled={false} visible={false}>
        <icosahedronGeometry args={[1, 1]} />
      </instancedMesh>
    </group>
  )
}

export function bindVortex(model: Object3D) {
  const vortex = model.getObjectByName('crisis-vortex')!
  const spirals = vortex.getObjectByName('crisis-spirals')!
  const core = vortex.getObjectByName('crisis-core')!
  const motes = vortex.getObjectByName('crisis-motes') as InstancedMesh
  const coreScale = core.scale.clone()
  const gripTarget = new Vector3()
  const dummy = new Object3D()
  const random = seeded(65522)
  const particles = Array.from({ length: particleCount }, () => ({ phase: random(), tilt: random(), scale: 0.022 + random() * 0.036 }))
  let spin = 0
  motes.instanceMatrix.setUsage(DynamicDrawUsage)
  return {
    gripTarget(time: number) {
      return vortex.localToWorld(gripTarget.set(0.57, 0.17 + 0.025 * Math.sin(time * 19), 0.36))
    },
    update(delta: number, activity: number, time: number) {
      if (!model.visible) return
      spin = (spin - (0.65 + activity * 5.5) * delta) % (Math.PI * 2)
      spirals.rotation.z = spin
      const distortion = activity * Math.sin(time * 12) * 0.055
      spirals.scale.set(1 + distortion, 1 - distortion, 1 + activity * 0.13)
      core.scale.copy(coreScale).multiplyScalar(1 + activity * 0.56 + distortion)
      motes.visible = activity > 0.04
      if (!motes.visible) return
      let drawn = 0
      for (const particle of particles) {
        const t = (particle.phase + time * 0.72) % 1
        const radius = (0.85 + particle.tilt * 0.27) * (1 - t * 0.83)
        const angle = particle.phase * 11 + spin * 1.15 - t * 3.8
        const size = particle.scale * activity * smooth(0, 0.14, t) * (1 - smooth(0.76, 1, t))
        dummy.position.set(radius * Math.cos(angle), radius * Math.sin(angle) * 0.91, 0.35 + (1 - t) * particle.tilt * 0.45)
        dummy.scale.set(size, size * 0.72, size * 0.85)
        dummy.updateMatrix()
        motes.setMatrixAt(drawn++, dummy.matrix)
      }
      motes.count = drawn
      motes.instanceMatrix.needsUpdate = true
    },
  }
}

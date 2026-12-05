import { MeshStandardMaterial, Object3D, Vector3 } from 'three'
import type { ObstacleKind } from '../Obstacles'
import { Block, Lump, Plaque, palette, type Point } from '../clay'
import { chaseSettings, clamp, mix, pulse, smooth, trackTop } from './choreography'
import { requireNode } from './rig'

const sides = [-1, 1] as const
const tau = Math.PI * 2
export const transformationTime = 0.42

type MiniProfile = {
  slot: [x: number, z: number]
  convert: number
  scale: number
  rise: number
  stride: number
  bounce: number
  sway: number
  feet: number
  shoulder: Point
  face: Point
  eye: number
  color: string
  shoe: string
  weight: number
  exitDelay: number
}

export const miniProfiles: Partial<Record<ObstacleKind, MiniProfile>> = {
  jobMarket: { slot: [-3.83, 0.58], convert: 2.18, scale: 1.00, rise: 0.36, stride: 3.28, bounce: 0.08, sway: 0.15, feet: 0.29, shoulder: [0.65, 0.43, 0.03], face: [0.10, 0.79, 0.43], eye: 0.16, color: '#829589', shoe: '#5b7667', weight: 0.16, exitDelay: 1.95 },
  taxes: { slot: [3.78, -2.22], convert: 2.20, scale: 1.00, rise: 0.35, stride: 3.52, bounce: 0.07, sway: 0.19, feet: 0.28, shoulder: [0.60, 0.43, 0.05], face: [-0.08, 0.82, 0.49], eye: 0.155, color: '#8296a3', shoe: '#546c7e', weight: 0.10, exitDelay: 0.08 },
  rent: { slot: [-3.94, -2.09], convert: 2.16, scale: 0.82, rise: 0.44, stride: 1.83, bounce: 0.075, sway: 0.10, feet: 0.48, shoulder: [0.72, 0.63, 0.07], face: [-0.06, 1.26, 0.60], eye: 0.19, color: '#c18762', shoe: '#9d6548', weight: 0.94, exitDelay: 0 },
  marriage: { slot: [3.68, 1.03], convert: 0.61, scale: 0.98, rise: 0.38, stride: 2.85, bounce: 0.13, sway: 0.20, feet: 0.32, shoulder: [0.57, 0.66, 0.005], face: [0, 0.88, 0.145], eye: 0.15, color: '#d6a456', shoe: '#ad7536', weight: 0.44, exitDelay: 1.89 },
  responsibilities: { slot: [-1.43, 1.20], convert: 2.10, scale: 0.92, rise: 0.39, stride: 2.33, bounce: 0.09, sway: 0.15, feet: 0.41, shoulder: [0.73, 0.42, 0.045], face: [-0.11, 0.75, 0.47], eye: 0.155, color: '#c59768', shoe: '#926139', weight: 0.67, exitDelay: 0.59 },
  existentialCrisis: { slot: [1.92, -0.41], convert: 2.38, scale: 0.95, rise: 0.32, stride: 3.02, bounce: 0.10, sway: 0.14, feet: 0.34, shoulder: [0.62, 0.78, 0.04], face: [0, 0.99, 0.421], eye: 0.143, color: '#866285', shoe: '#573a63', weight: 0.28, exitDelay: 0.86 },
}

const glowingEye = new MeshStandardMaterial({ color: '#ffe1a7', emissive: '#ed8bde', emissiveIntensity: 0.43, roughness: 0.63 })

export function MiniBody({ kind, profile }: { kind: ObstacleKind; profile: MiniProfile }) {
  const { face, shoulder, eye, color } = profile
  const purple = kind === 'existentialCrisis'
  return (
    <group name="mini-features" visible={false}>
      <group name="mini-face" position={face}>
        {sides.map((side) => (
          <group key={side} position={[side * eye * 1.02, 0, Math.abs(face[0]) * side * 0.14]}>
            {purple ? (
              <mesh material={glowingEye} scale={[eye, eye * 0.93, eye * 0.48]} rotation-z={side * 0.18}>
                <sphereGeometry args={[1, 16, 12]} />
              </mesh>
            ) : <Lump size={[eye, eye * 1.04, eye * 0.58]} color={palette.ivory} smoothSurface castShadow={false} />}
            <Lump size={[eye * 0.43, eye * 0.59, eye * 0.39]} color={purple ? '#49283e' : '#493026'} position={[side * -eye * 0.18, -eye * 0.075, eye * 0.47]} smoothSurface castShadow={false} />
            <Lump name={'mini-brow-' + side} size={[eye * 0.97, eye * 0.30, eye * 0.27]} color={purple ? '#b77d9f' : '#674534'}
              position={[0, eye * 0.78, eye * 0.51]} rotation-z={side * 0.38} castShadow={false} />
          </group>
        ))}
        <group name="mini-mouth" position={[0, -eye * 0.87, eye * 0.53]} rotation-z={0.13}>
          <Lump size={[eye * 0.56, eye * 0.35, eye * 0.24]} color={purple ? '#241629' : '#62392d'} castShadow={false} />
          <Lump size={[eye * 0.21, eye * 0.115, eye * 0.095]} color={palette.ivory} position={[-eye * 0.15, eye * 0.13, eye * 0.20]} castShadow={false} />
        </group>
      </group>
      {sides.map((side) => (
        <group name={'mini-arm-' + side} key={side} position={[side * shoulder[0], shoulder[1], shoulder[2]]}>
          <Lump size={[0.12, 0.19, 0.12]} position={[side * 0.09, -0.10, 0.01]} rotation-z={side * 0.62} color={color} />
          <group name={'mini-elbow-' + side} position={[side * 0.17, -0.21, 0.07]}>
            <Lump size={[0.11, 0.16, 0.11]} position={[side * 0.016, -0.06, 0.055]} rotation-x={-0.5} color={color} />
            <Lump size={[0.133, 0.117, 0.127]} position={[side * 0.043, -0.15, 0.10]} color={color} />
          </group>
        </group>
      ))}
      {kind === 'marriage' && <Plaque label="MARRIAGE" width={1.22} height={0.29} position={[0, 0.28, 0.22]} rotation={[-0.16, 0, 0.05]} />}
    </group>
  )
}

export function MiniLegs({ profile }: { profile: MiniProfile }) {
  const segment = (profile.rise + 0.09) / 2
  const chunky = mix(0.085, 0.145, profile.weight)
  return (
    <group name="mini-legs" visible={false}>
      {sides.map((side) => (
        <group name={'mini-hip-' + side} key={side} position-x={side * profile.feet}>
          <Lump size={[chunky, segment * 0.78, chunky]} position-y={-segment / 2} color={profile.color} />
          <group name={'mini-knee-' + side} position-y={-segment}>
            <Lump size={[chunky * 0.94, segment * 0.68, chunky]} position-y={-segment / 2} color={profile.color} />
            <group name={'mini-foot-' + side} position-y={-segment}>
              <Lump size={[chunky * 1.23, 0.096, chunky + 0.09]} position={[0, -0.027, 0.066]} color={profile.shoe} />
              <Block size={[chunky * 2.04, 0.035, chunky * 2 + 0.11]} position={[0, -0.099, 0.055]} color={profile.color} radius={0.016} />
            </group>
          </group>
        </group>
      ))}
    </group>
  )
}

export function bindMini(root: Object3D, kind: ObstacleKind, profile: MiniProfile, floorScale: number, yaw: number) {
  const body = requireNode(root, 'army-body')
  const features = requireNode(body, 'mini-features')
  const face = requireNode(features, 'mini-face')
  const mouth = requireNode(features, 'mini-mouth')
  const legs = requireNode(root, 'mini-legs')
  const shadow = requireNode(root, 'mini-contact')
  const hoop = kind === 'marriage' ? requireNode(body, 'marriage-hoop') : null
  const hoopRest = hoop?.position.clone()
  const feet = sides.map((side) => ({
    side, hip: requireNode(legs, 'mini-hip-' + side), knee: requireNode(legs, 'mini-knee-' + side), foot: requireNode(legs, 'mini-foot-' + side),
    arm: requireNode(features, 'mini-arm-' + side), elbow: requireNode(features, 'mini-elbow-' + side), brow: requireNode(face, 'mini-brow-' + side),
  }))
  const floorParts = kind === 'marriage' ? ['marriage-stand', 'marriage-ground-label'].map((name) => {
    const node = requireNode(body, name)
    return { node, size: node.scale.clone() }
  }) : []
  const loose: { node: Object3D; rest: Vector3; tilt: number; roll: number }[] = []
  body.traverse((node) => {
    if (node.name.startsWith('paper-flight-') || node.name.startsWith('responsibility-box-')) {
      loose.push({ node, rest: node.position.clone(), tilt: node.rotation.x, roll: node.rotation.z })
    }
  })
  const seed = profile.stride * 3.59
  const phaseShift = seed % 1
  const [lane, rank] = profile.slot
  const side = Math.sign(lane)
  let born = Infinity
  let lastStep = -1
  let announced = false

  return {
    get active() { return Number.isFinite(born) },
    start(time: number) { born = time; announced = false; lastStep = -1 },
    effectAnchor: hoop ?? root,
    followRing() {
      if (!hoop || !hoopRest) return
      features.position.copy(hoop.position).sub(hoopRest)
      legs.position.set(features.position.x, 0, features.position.z)
      shadow.position.copy(legs.position)
    },
    reset() {
      born = Infinity
      body.position.y = 0
      body.rotation.set(0, 0, 0)
      shadow.position.set(0, 0, 0)
      body.scale.setScalar(1)
      legs.visible = features.visible = false
      for (const { node, size } of floorParts) { node.visible = true; node.scale.copy(size) }
    },
    update(time: number, x: number, z: number, leaving: number) {
      const age = time - born
      const grow = smooth(0.025, transformationTime, age)
      const slide = smooth(0, kind === 'marriage' ? 0.60 : kind === 'existentialCrisis' ? 0.48 : 0.76, age)
      const slideX = kind === 'marriage' ? slide : smooth(0, kind === 'existentialCrisis' ? 0.40 : 0.52, age)
      const run = smooth(0.18, 0.55, age)
      const depart = Math.max(0, leaving - profile.exitDelay)
      const nextZ = rank - depart * 4.2
      const rear = smooth(-6.95, -5.58, nextZ)
      // The boxes fall back a step before crossing the Job Market's lane on the exit.
      const release = kind === 'responsibilities' ? smooth(0.24, 0.80, depart) : smooth(-0.12, 0.58, leaving - profile.exitDelay)
      const drift = Math.sin(time * 2.8 + seed) * 0.092 + Math.sin(time * 5.2 + seed) * 0.039
      const laneExit = Math.abs(lane) < 2 ? side * 3.63 : lane
      root.position.set(mix(x, mix(lane + drift, laneExit, release), slideX), trackTop, mix(z, nextZ, slide))
      root.rotation.set(0, mix(yaw, drift * 0.55 + Math.sin(seed) * 0.10, grow) - side * pulse(depart, 0, 0.22, 0.66) * 0.54, 0)
      root.scale.setScalar(mix(floorScale, profile.scale, grow) * Math.max(0.001, rear))
      root.visible = rear > 0.006
      if (!root.visible) return null

      const pop = pulse(age, 0, 0.12, 0.26)
      const stretch = pulse(age, 0.10, 0.26, 0.46)
      const phase = age * profile.stride + phaseShift
      const beat = phase * tau
      const stumble = pulse(Math.max(0, age - 0.75 + phaseShift * 0.53) % 5.8, 0.48, 0.63, 1.02) * run
      const bounce = Math.sin(beat) ** 2 * profile.bounce * run
      const hipY = (profile.rise + 0.03) * grow + bounce
      body.position.y = hipY + stretch * 0.10 - pop * 0.022
      body.scale.set(1 + pop * 0.13 - stretch * 0.065, 1 - pop * 0.16 + stretch * 0.15, 1 + pop * 0.09)
      body.rotation.set(run * (0.10 + Math.cos(beat * 2) * 0.046) + stumble * 0.24, Math.sin(beat) * 0.09 * run, (Math.sin(beat) * profile.sway + stumble * side * 0.20) * run)
      features.visible = legs.visible = age > 0.045
      const featurePop = smooth(0.045, 0.26, age) * (1 + stretch * 0.16)
      face.scale.setScalar(featurePop)
      mouth.scale.y = 0.81 + Math.sin(beat * 2) * 0.27 + stumble * 0.70
      for (const { node, tilt, roll, rest } of loose) {
        const box = kind === 'responsibilities'
        const flutter = Math.sin(beat * (box ? 2 : 3.1) - rest.y * 4)
        node.position.y = rest.y + run * (box ? (0.03 + rest.y * 0.064) * flutter ** 2 : 0.105 * (1 + flutter))
        node.position.x = rest.x + run * flutter * (box ? 0.09 : 0.055)
        node.rotation.x = tilt + run * flutter * (box ? 0.075 : 0.24)
        node.rotation.z = roll + run * Math.sin(beat - rest.y * 4) * (box ? 0.17 : 0.24)
      }
      for (const { node, size } of floorParts) {
        node.visible = grow < 0.97
        node.scale.copy(size).multiplyScalar(1 - grow)
      }

      const segment = (profile.rise + 0.09) / 2
      const stroke = Math.min(0.40, chaseSettings.trackSpeed * 0.49 / profile.stride / profile.scale)
      feet.forEach(({ side, hip, knee, foot, arm, elbow, brow }, i) => {
        const s = (phase + i * 0.5) % 1
        const recovery = smooth(0.5, 1, s)
        const stepZ = (s <= 0.5 ? mix(stroke * 0.5, -stroke * 0.5, s * 2) : mix(-stroke * 0.5, stroke * 0.5, recovery)) * run
        const lift = s > 0.5 ? Math.sin((s - 0.5) * tau) * (0.12 + profile.bounce) * run : 0
        const y = 0.116 + lift - hipY
        const length = clamp(Math.hypot(stepZ, y), 0.015, segment * 1.98)
        const bend = Math.acos(length / (2 * segment))
        hip.position.y = hipY
        hip.scale.setScalar(featurePop)
        hip.rotation.x = (Math.atan2(-stepZ, -y) - bend) * run
        knee.rotation.x = bend * 2 * run
        foot.rotation.x = -hip.rotation.x - knee.rotation.x + lift * 1.35
        arm.scale.setScalar(featurePop)
        arm.rotation.set(side * Math.cos(beat) * 0.75 * run - stretch * 0.88 - stumble * 0.58, 0.08 * side, side * (0.15 + stretch * 0.67 + stumble * 0.42))
        elbow.rotation.x = -0.61 + Math.cos(beat + i * Math.PI) * 0.29 * run
        brow.rotation.z = side * (0.37 + 0.17 * Math.sin(beat * 0.54) - stumble * 0.31)
      })

      const mark = Math.floor(phase * 2)
      const step = mark !== lastStep && grow > 0.99 && rear > 0.60
      lastStep = mark
      const popCue = !announced && age >= 0.14
      if (popCue) announced = true
      return { pop: popCue, step, ringRecovery: slide, vortexActivity: kind === 'existentialCrisis' ? 0.47 + grow * 0.36 : 0 }
    },
  }
}

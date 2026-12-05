import { gsap } from 'gsap'
import { Euler, Object3D, Quaternion, Vector3 } from 'three'
import { briefcaseHandle } from '../Obstacles'
import { clamp, mix, neutralAction, smooth, type RunnerAction } from './choreography'
import { aimRunnerArm, requireNode, type RunnerRig } from './rig'

export const pickupBeat = -0.56
export const kickBeat = -0.55

type FeaturedPose = RunnerAction & { reach: number }
const idle: FeaturedPose = { ...neutralAction, reach: 0 }
type Keyframe = [offset: number, pose: Partial<FeaturedPose>, ease: string]

function makeBeat(start: number, frames: Keyframe[]) {
  const value = { ...idle }
  const end = frames[frames.length - 1][0]
  const timeline = gsap.timeline({ paused: true })
  let previous = start
  for (const [at, pose, ease] of frames) {
    timeline.to(value, { ...idle, ...pose, duration: at - previous, ease })
    previous = at
  }
  return {
    scan(offset: number) {
      if (offset < start || offset >= end) return null
      timeline.progress(clamp((offset - start) / (end - start)), true)
      return value
    },
    dispose() { timeline.kill() },
  }
}

export function makeCareerBeat() {
  return makeBeat(-3.38, [
    [-2.03, { x: -0.10, turn: 0.13, lookDown: 0.47, mood: -0.46 }, 'sine.inOut'],
    [-1.15, { x: -0.16, lift: -0.13, pitch: 0.39, bank: -0.11, lookDown: 0.96, mood: -0.71, reach: 0.57 }, 'sine.inOut'],
    [pickupBeat, { x: -0.15, lift: -0.16, pitch: 0.43, bank: -0.14, lookDown: 1, mood: -0.92, reach: 1 }, 'power1.out'],
    [0.25, { lift: -0.077, pitch: 0.19, turn: 0.11, lookDown: 0.62, mood: -1 }, 'power2.out'],
    [1.33, { mood: -0.86, bank: 0.057, lookDown: 0.29 }, 'sine.inOut'],
    [3.50, idle, 'sine.inOut'],
  ])
}

export function makeMarriageBeat() {
  return makeBeat(-3.42, [
    [-2.18, { x: -0.17, bank: 0.12, lookDown: 0.35, mood: 0.78, kick: -0.04 }, 'sine.inOut'],
    [-1.22, { x: -0.38, pitch: -0.20, bank: 0.22, lift: -0.082, lookDown: 0.51, mood: 1, kick: -1 }, 'power1.inOut'],
    [kickBeat, { x: -0.48, pitch: -0.15, bank: 0.21, turn: 0.075, lift: 0.105, lookDown: 0.46, mood: 1, kick: 1, reach: 1 }, 'power2.in'],
    [-0.13, { x: -0.37, pitch: 0.035, bank: 0.17, lift: 0.14, lookDown: 0.23, mood: 0.94, kick: 0.95, reach: 0.70 }, 'sine.out'],
    [0.58, { x: -0.11, pitch: 0.12, bank: 0.05, lookDown: 0.04, mood: 0.61, kick: 0.31 }, 'power2.out'],
    [1.35, { mood: 0.46 }, 'sine.out'],
    [3.25, idle, 'sine.inOut'],
  ])
}

export function bindBriefcase(floor: Object3D, shadow: Object3D, carried: Object3D) {
  const floorHandle = requireNode(floor, 'briefcase-handle')
  const handle = new Vector3(...briefcaseHandle)
  const initialHandle = new Vector3()
  const initialRotation = new Quaternion()
  const initialScale = new Vector3()
  const rotation = new Quaternion()
  const hand = new Vector3()
  const anchor = new Vector3()
  const angles = new Euler()
  let pickupTime = -Infinity

  return {
    pickup(time: number) {
      floorHandle.getWorldPosition(initialHandle)
      floor.getWorldQuaternion(initialRotation)
      floor.getWorldScale(initialScale)
      pickupTime = time
    },
    update(runner: RunnerRig, carrying: boolean, reach: number, phase: number, time: number, crisisGrip: number, kick: number) {
      floor.visible = shadow.visible = !carrying
      carried.visible = carrying
      if (!carrying) {
        if (reach > 0 && floor.parent?.parent?.visible) aimRunnerArm(runner, 1, floorHandle.getWorldPosition(anchor), reach)
        return
      }
      const swing = Math.cos(phase * Math.PI * 2)
      const blend = smooth(0, 0.30, time - pickupTime)
      const brace = Math.abs(kick)
      runner.root.localToWorld(anchor.set(0.57, 0.84 + brace * 0.18 + 0.039 * Math.sin(phase * Math.PI * 4), 0.17 + 0.22 * swing - brace * 0.32))
      if (crisisGrip > 0) {
        anchor.x = mix(anchor.x, runner.root.position.x + 1.33, crisisGrip)
        anchor.y = Math.max(anchor.y, 0.83 + crisisGrip * 0.12)
        anchor.z += 0.29 * crisisGrip
      }
      anchor.y = Math.max(anchor.y, 0.78)
      anchor.lerpVectors(initialHandle, anchor, blend)
      aimRunnerArm(runner, 1, anchor, 0.94 + (1 - blend) * 0.06)
      runner.arms[1].hand.getWorldPosition(hand)
      const scale = mix(initialScale.x, 0.405, blend)
      const yaw = runner.root.rotation.y * 0.48 - 0.13
      rotation.setFromEuler(angles.set(0.07 + swing * 0.25 * (1 - crisisGrip * 0.7), yaw, 0.13 + Math.sin(phase * Math.PI * 2) * 0.14))
      carried.quaternion.copy(initialRotation).slerp(rotation, blend)
      carried.scale.setScalar(scale)
      carried.position.copy(hand).sub(anchor.copy(handle).multiplyScalar(scale).applyQuaternion(carried.quaternion))
    },
  }
}

export function bindKickedRing(model: Object3D) {
  const hoop = requireNode(model, 'marriage-hoop')
  const rest = hoop.position.clone()
  const tilt = hoop.rotation.clone()
  const strikePoint = new Vector3()
  const followTarget = new Vector3()
  const rimPoint = new Vector3(-0.43, -0.344, -0.09)
  let timeOfKick = -Infinity
  return {
    kick(time: number) {
      timeOfKick = time
      return hoop.localToWorld(strikePoint.copy(rimPoint))
    },
    target(pastKick: boolean, follow: number) {
      if (!pastKick) return hoop.localToWorld(followTarget.copy(rimPoint))
      return followTarget.set(0.21 * follow, 0.095 * follow, 0.13 * follow).add(strikePoint)
    },
    age(time: number) { return time - timeOfKick },
    update(kicked: boolean, time: number, recovery = 0) {
      const age = time - timeOfKick
      hoop.visible = true
      hoop.position.copy(rest)
      hoop.rotation.copy(tilt)
      if (!kicked || recovery >= 1) return
      const bounce = Math.max(0, Math.sin(age / 0.42 * Math.PI)) * 0.36 * (1 - smooth(0.18, 0.43, age))
      const second = age > 0.41 && age < 0.72 ? Math.sin((age - 0.41) / 0.31 * Math.PI) * 0.20 : 0
      const settle = smooth(0.15, 0.82, age)
      const skid = Math.min(age, 0.68)
      hoop.position.set(rest.x + skid * (2.8 + skid * 0.38) * (1 - recovery), rest.y + (bounce + second - settle * 0.28) * (1 - recovery), rest.z + skid * 0.35 * (1 - recovery))
      hoop.rotation.set(tilt.x + skid * 3.0 * (1 - recovery), tilt.y - skid * 4.6 * (1 - recovery), tilt.z + mix(-skid * 6.5, -Math.PI * 2, recovery))
    },
  }
}

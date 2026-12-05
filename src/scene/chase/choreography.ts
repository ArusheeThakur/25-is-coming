import { gsap } from 'gsap'
import type { ObstacleKind } from '../Obstacles'

export const chaseSettings = {
  trackSpeed: 3.14,
  runnerStrideRate: 2.91,
  monsterStrideRate: 1.86,
  laneWidth: 1.76,
  animationIntensity: 1,
  particleDensity: 1,
  cameraShake: 0.028,
}

export const trackTop = 0.162
export const runnerLane = 0.34
export const runnerMark = 3.20
export const pursuitDistance = 7.00
export const minimumGap = 4.92
const firstCrossing = 2.72
const encounterSpacing = [7.55, 7.48, 7.40, 7.31, 7.18, 7.10, 7.04]

type Prop = {
  kind: ObstacleKind
  x: number
  yaw: number
  scale: number
  halfWidth: number
  halfDepth: number
  height: number
}

export const obstaclePlan: Prop[] = [
  { kind: 'career', x: 0.85, yaw: -0.16, scale: 0.75, halfWidth: 1.38, halfDepth: 0.54, height: 1.46 },
  { kind: 'jobMarket', x: 0.20, yaw: -0.13, scale: 0.93, halfWidth: 0.85, halfDepth: 0.62, height: 0.98 },
  { kind: 'taxes', x: 0.23, yaw: -0.18, scale: 0.90, halfWidth: 1.16, halfDepth: 0.89, height: 0.82 },
  { kind: 'rent', x: 0.78, yaw: -0.19, scale: 1.06, halfWidth: 1.12, halfDepth: 0.89, height: 1.96 },
  { kind: 'marriage', x: 0.72, yaw: 0.02, scale: 1.49, halfWidth: 0.76, halfDepth: 0.52, height: 1.55 },
  { kind: 'responsibilities', x: -0.12, yaw: -0.16, scale: 0.94, halfWidth: 1.02, halfDepth: 0.52, height: 1.44 },
  { kind: 'existentialCrisis', x: 0.21, yaw: -0.20, scale: 1.10, halfWidth: 0.94, halfDepth: 0.53, height: 1.55 },
]

export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

export function smooth(start: number, end: number, value: number) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

export function pulse(value: number, start: number, peak: number, end: number) {
  return smooth(start, peak, value) * (1 - smooth(peak, end, value))
}

export function wrap(value: number, interval: number, offset = 0) {
  return ((value - offset) % interval + interval) % interval + offset
}

const planLength = encounterSpacing.reduce((distance, spacing) => distance + spacing, 0)
let nextCrossing = firstCrossing
const crossings = encounterSpacing.map((spacing) => {
  const crossing = nextCrossing
  nextCrossing += spacing
  return crossing
})
const recycleDistance = runnerMark + 7.3

// A negative offset is ahead of the runner. As distance advances, the prop moves toward -Z.
export function obstacleOffset(index: number, travel: number, copy?: number) {
  const offset = travel - crossings[index] - (copy ?? 0) * planLength
  const period = copy === undefined ? planLength : planLength * 2
  const cutoff = copy === undefined ? recycleDistance : planLength + recycleDistance
  return offset < 0 ? offset : wrap(offset, period, cutoff - period)
}

export function distanceToFinale(index: number) {
  return crossings[crossings.length - 1] - crossings[index]
}

export function obstacleDepth(offset: number) {
  // Stage in the foreground early, then ease onto the lane's regular travel before contact.
  const lead = Math.max(0, -1.85 - offset)
  return runnerMark - offset - 0.75 * lead ** 2 / (lead + 0.65)
}

export function crossfadePose(from: RunnerAction, to: RunnerAction, weight: number): RunnerAction {
  return {
    x: mix(from.x, to.x, weight), lift: mix(from.lift, to.lift, weight),
    pitch: mix(from.pitch, to.pitch, weight), bank: mix(from.bank, to.bank, weight),
    turn: mix(from.turn, to.turn, weight), tuck: mix(from.tuck, to.tuck, weight),
    glance: mix(from.glance, to.glance, weight), panic: mix(from.panic, to.panic, weight),
    mood: mix(from.mood, to.mood, weight), lookDown: mix(from.lookDown, to.lookDown, weight),
    kick: mix(from.kick, to.kick, weight),
  }
}

export type RunnerAction = {
  x: number
  lift: number
  pitch: number
  bank: number
  turn: number
  tuck: number
  glance: number
  panic: number
  mood: number
  lookDown: number
  kick: number
}

export const neutralAction: RunnerAction = {
  x: 0, lift: 0, pitch: 0, bank: 0, turn: 0, tuck: 0, glance: 0, panic: 0, mood: 0, lookDown: 0, kick: 0,
}

function avoidancePoses(kind: 'jobMarket' | 'taxes' | 'rent' | 'responsibilities', wide: number) {
  switch (kind) {
    case 'jobMarket':
      return { anticipate: { x: 0.14, glance: 0.11, bank: -0.10 }, enter: { x: -wide, bank: 0.23, turn: -0.26 }, peak: { x: -wide - 0.04, bank: -0.04, turn: 0.09 }, exit: { x: -wide, bank: -0.17, turn: 0.22 } }
    case 'taxes':
      return { anticipate: { x: -0.12, bank: 0.12 }, enter: { x: wide, bank: -0.24, turn: 0.34 }, peak: { x: wide + 0.10, bank: 0.05, turn: 0.08 }, exit: { x: wide, bank: 0.14, turn: -0.20 } }
    case 'rent':
      return { anticipate: { x: 0.13, glance: 0.24, bank: -0.09 }, enter: { x: -wide, bank: 0.25, turn: -0.36 }, peak: { x: -wide - 0.18, bank: 0.04, turn: -0.03 }, exit: { x: -wide, bank: -0.17, turn: 0.14 } }
    case 'responsibilities':
      return { anticipate: { x: -0.21, bank: 0.15, turn: -0.19 }, enter: { x: wide, bank: -0.25, turn: 0.34 }, peak: { x: wide + 0.18, bank: 0.03, turn: -0.10 }, exit: { x: wide, bank: 0.21, turn: -0.34 }, cross: { x: -0.52, bank: 0.14, turn: -0.18 } }
  }
}

export function makeAvoidance(prop: Prop) {
  if (prop.kind !== 'jobMarket' && prop.kind !== 'taxes' && prop.kind !== 'rent' && prop.kind !== 'responsibilities') return null
  const value = { ...neutralAction }
  const wide = Math.max(chaseSettings.laneWidth, prop.halfWidth * prop.scale + 0.55)
  const poses = avoidancePoses(prop.kind, wide)
  const front = prop.halfDepth * prop.scale + 0.78
  const back = prop.halfDepth * prop.scale + 0.56
  const windup = prop.kind === 'rent' || prop.kind === 'jobMarket' ? 2.01 : 1.76
  const anticipation = 0.35
  const start = -front - windup
  const recovery = poses.cross ? 0.80 : prop.kind === 'taxes' ? 1.73 : prop.kind === 'jobMarket' ? 2.22 : 1.50
  const end = back + recovery + (poses.cross ? 1.23 : 0)
  const timeline = gsap.timeline({ paused: true })
  timeline
    .to(value, { ...neutralAction, ...poses.anticipate, duration: anticipation, ease: 'sine.inOut' })
    .to(value, { ...neutralAction, ...poses.enter, duration: windup - anticipation, ease: 'power2.inOut' })
    .to(value, { ...neutralAction, ...poses.enter, ...poses.peak, duration: front, ease: 'sine.inOut' })
    .to(value, { ...neutralAction, ...poses.exit, duration: back, ease: 'sine.inOut' })
  if (poses.cross) timeline.to(value, { ...neutralAction, ...poses.cross, duration: 1.23, ease: 'sine.inOut' })
  timeline.to(value, { ...neutralAction, duration: recovery, ease: 'power2.out' })
  return { value, start, end, timeline }
}

export function makeComedy() {
  const value = { ...neutralAction, burst: 0, reach: 0 }
  const timeline = gsap.timeline({ paused: true })
    .to(value, { glance: 1, panic: 0.38, reach: 0.65, duration: 0.33, ease: 'sine.inOut' })
    .to(value, { glance: 0.77, panic: 0.9, reach: 1, duration: 0.22, ease: 'sine.inOut' })
    .to(value, { glance: 0.1, pitch: 0.31, bank: -0.14, tuck: 0.18, burst: 0.83, reach: 0.40, duration: 0.17, ease: 'power2.out' })
    .to(value, { ...neutralAction, panic: 0.70, burst: 1, reach: 0, duration: 0.18, ease: 'sine.inOut' })
    .to(value, { ...neutralAction, burst: 0, reach: 0, duration: 0.32, ease: 'sine.out' })
  return { value, timeline }
}

import { Euler, Mesh, MeshStandardMaterial, Object3D, Quaternion, Vector3 } from 'three'
import { clay } from '../clay'
import { formalFabric } from '../Runner'
import { chaseSettings, clamp, mix, smooth, type RunnerAction } from './choreography'

const sides = [-1, 1] as const
const tau = Math.PI * 2

export function requireNode(root: Object3D, name: string) {
  const node = root.getObjectByName(name)
  if (!node) throw new Error('Missing chase rig node ' + name)
  return node
}

function joint(root: Object3D, name: string) {
  const node = requireNode(root, name)
  return { node, rest: node.rotation.clone(), height: node.position.y, depth: node.position.z }
}

function leg(root: Object3D, prefix: string, side: number) {
  const hip = requireNode(root, prefix + '-hip-' + side)
  const knee = requireNode(root, prefix + '-knee-' + side)
  const ankle = requireNode(root, prefix + (prefix === 'runner' ? '-ankle-' : '-foot-') + side)
  const shoe = prefix === 'runner' ? requireNode(ankle, 'runner-sneaker') : ankle
  if (shoe !== ankle) shoe.rotation.set(0, 0, 0)
  return {
    hip, knee, ankle,
    hipHeight: hip.position.y,
    upper: knee.position.clone().normalize(),
    lower: ankle.position.clone().normalize(),
    upperLength: knee.position.length(),
    lowerLength: ankle.position.length(),
    pole: new Vector3(side * 0.19, 0, 1),
    side,
  }
}

function bindArm(root: Object3D, side: number) {
  const shoulder = joint(root, 'runner-shoulder-' + side)
  const elbow = joint(root, 'runner-elbow-' + side)
  const hand = requireNode(root, 'runner-hand-' + side)
  return {
    side, shoulder, elbow, hand,
    upper: elbow.node.position.clone().normalize(), lower: hand.position.clone().normalize(),
    upperLength: elbow.node.position.length(), lowerLength: hand.position.length(),
    pole: new Vector3(side * 0.76, -0.80, 0.52),
  }
}

type Leg = ReturnType<typeof leg>
const goal = new Vector3()
const direction = new Vector3()
const bend = new Vector3()
const upperAxis = new Vector3()
const lowerAxis = new Vector3()
const combined = new Quaternion()
const solvedUpper = new Quaternion()
const solvedLower = new Quaternion()
const footRotation = new Quaternion()
const footAngles = new Euler()
const savedHip = new Quaternion()
const savedKnee = new Quaternion()
const savedAnkle = new Quaternion()
const localKick = new Vector3()

function solveLimb(leg: Pick<Leg, 'upper' | 'lower' | 'upperLength' | 'lowerLength' | 'pole'>) {
  const distance = clamp(goal.length(), 0.13, leg.upperLength + leg.lowerLength - 0.003)
  direction.copy(goal).normalize()
  bend.copy(leg.pole).addScaledVector(direction, -leg.pole.dot(direction)).normalize()
  const projected = (leg.upperLength ** 2 - leg.lowerLength ** 2 + distance ** 2) / (2 * distance)
  const height = Math.sqrt(Math.max(0, leg.upperLength ** 2 - projected ** 2))
  upperAxis.copy(direction).multiplyScalar(projected).addScaledVector(bend, height)
  lowerAxis.copy(direction).multiplyScalar(distance).sub(upperAxis).normalize()
  solvedUpper.setFromUnitVectors(leg.upper, upperAxis.normalize())
  combined.copy(solvedUpper).invert()
  solvedLower.setFromUnitVectors(leg.lower, lowerAxis.applyQuaternion(combined))
}

function poseLeg(leg: Leg, y: number, z: number, pitch: number, splay: number) {
  goal.set(leg.side * splay, y - leg.hip.position.y, z - leg.hip.position.z)
  solveLimb(leg)
  leg.hip.quaternion.copy(solvedUpper)
  leg.knee.quaternion.copy(solvedLower)
  combined.copy(leg.hip.quaternion).multiply(leg.knee.quaternion).invert()
  footRotation.setFromEuler(footAngles.set(pitch, leg.side * 0.07, leg.side * 0.025))
  leg.ankle.quaternion.copy(combined).multiply(footRotation)
}

const runnerStance = 0.42
const monsterStance = 0.47

function gait(phase: number, stroke: number, stance: number, lift: number) {
  const front = stroke * 0.47
  if (phase < stance) {
    const along = phase / stance
    // The stance advances linearly with track distance. The lifted foot returns forward.
    const pitch = mix(-0.13, 0, smooth(0, 0.30, along)) + 0.26 * smooth(0.64, 1, along)
    return { z: front - stroke * along, lift: 0, pitch }
  }
  const along = (phase - stance) / (1 - stance)
  const carry = (1 - stance) / stance * along * (1 - along) * (1 - 2 * along)
  const pitch = mix(0.26, -0.13, smooth(0, 1, along)) - 0.46 * Math.sin(Math.PI * along)
  return {
    z: front - stroke + stroke * (smooth(0, 1, along) - carry),
    lift: Math.sin(Math.PI * along) ** 1.30 * lift,
    pitch,
  }
}

function rollSole({ z, lift, pitch }: ReturnType<typeof gait>, depth: number, heel: number, toe: number) {
  const edge = pitch < 0 ? heel : toe
  return {
    y: depth * Math.cos(pitch) + edge * Math.sin(pitch) + lift,
    z: z + depth * Math.sin(pitch) + edge * (1 - Math.cos(pitch)),
  }
}

const newSteps = () => [{ land: -1, push: -1 }, { land: -1, push: -1 }]

export function bindRunner(root: Object3D) {
  return {
    root,
    torso: joint(root, 'runner-torso'),
    head: joint(root, 'runner-head'),
    hair: joint(root, 'runner-hair'),
    backpack: joint(root, 'runner-backpack'),
    plaque: joint(root, 'runner-plaque'),
    sweat: joint(root, 'runner-sweat'),
    mouth: requireNode(root, 'runner-mouth'),
    grimace: requireNode(root, 'runner-grimace'),
    eyes: sides.map((side) => requireNode(root, 'runner-eye-' + side)),
    brows: sides.map((side) => joint(root, 'runner-brow-' + side)),
    hairLocks: Array.from({ length: 8 }, (_, i) => joint(root, 'runner-hair-lock-' + i)),
    arms: sides.map((side) => bindArm(root, side)),
    legs: sides.map((side) => leg(root, 'runner', side)),
    steps: newSteps(),
  }
}

export function bindWardrobe(root: Object3D) {
  const sweater = requireNode(root, 'runner-casual-knit')
  const jacket = requireNode(root, 'runner-office-jacket')
  const fabrics: { mesh: Mesh; casual: MeshStandardMaterial; office: MeshStandardMaterial }[] = []
  for (const side of sides) {
    for (const prefix of ['runner-shoulder-', 'runner-hip-']) {
      requireNode(root, prefix + side).traverse((node) => {
        if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return
        const color = formalFabric['#' + node.material.color.getHexString()]
        if (color) fabrics.push({ mesh: node, casual: node.material, office: clay(color) })
      })
    }
  }
  let previous: boolean | undefined
  return (office: boolean) => {
    if (office === previous) return
    previous = office
    sweater.visible = !office
    jacket.visible = office
    for (const { mesh, casual, office: fabric } of fabrics) mesh.material = office ? fabric : casual
  }
}

export function bindMonster(root: Object3D) {
  return {
    root,
    body: joint(root, 'monster-body'),
    mouth: requireNode(root, 'monster-mouth'),
    brows: sides.map((side) => joint(root, 'monster-brow-' + side)),
    arms: sides.map((side) => ({ side, shoulder: joint(root, 'monster-shoulder-' + side), elbow: joint(root, 'monster-elbow-' + side) })),
    legs: sides.map((side) => leg(root, 'monster', side)),
    steps: newSteps(),
  }
}

export type RunnerRig = ReturnType<typeof bindRunner>
type MonsterRig = ReturnType<typeof bindMonster>

type Footfall = (foot: Object3D, heavy: boolean, event: 'land' | 'push') => void

function steps(legs: Leg[], counters: ReturnType<typeof newSteps>, phase: number, stance: number, active: boolean, heavy: boolean, footfall: Footfall) {
  for (let i = 0; i < legs.length; i++) {
    const beat = phase + i * 0.5
    const land = Math.floor(beat)
    const push = Math.floor(beat - stance)
    if (land !== counters[i].land && active && counters[i].land >= 0) footfall(legs[i].ankle, heavy, 'land')
    if (push !== counters[i].push && active && counters[i].push >= 0) footfall(legs[i].ankle, heavy, 'push')
    counters[i].land = land
    counters[i].push = push
  }
}

export function poseRunner(rig: RunnerRig, phase: number, time: number, action: RunnerAction, footfall: Footfall, grip = 0) {
  const intensity = chaseSettings.animationIntensity
  const shift = Math.cos(phase * tau)
  const beat = (0.5 - 0.5 * Math.cos(phase * tau * 2))
  const bob = beat * 0.060 * intensity
  const dive = smooth(0.52, 0.9, action.pitch)
  const air = smooth(0.10, 0.61, action.lift)
  const tuck = action.tuck
  const groundCorrection = Math.min(bob + action.lift, 0.14) * (1 - air)

  rig.root.position.y += bob
  rig.root.rotation.set(action.pitch, action.turn, action.bank)
  rig.root.scale.set(1 + dive * 0.025, 1 - tuck * 0.20 - grip * 0.05, 1)
  rig.torso.node.rotation.set(rig.torso.rest.x + beat * 0.045 + action.panic * 0.11 - dive * 0.21, shift * 0.105 * intensity, rig.torso.rest.z - shift * 0.055 * intensity)
  rig.head.node.rotation.set(rig.head.rest.x + (beat - 0.5) * 0.13 - dive * 0.49 + action.lookDown * 0.27, mix(-0.08 - shift * 0.055, rig.head.rest.y, dive) - action.glance * 1.85 - grip * 0.19, rig.head.rest.z + shift * 0.055 + action.glance * 0.16 + grip * 0.37)
  rig.head.node.position.y = rig.head.height - tuck * 0.09 + Math.sin(phase * tau * 2 - 0.75) * 0.024
  rig.hair.node.rotation.set(-0.082 + Math.sin(phase * tau * 2 - 0.8) * 0.075 - action.panic * 0.12, shift * 0.05 + action.glance * 0.58, 0)
  rig.hair.node.scale.x = 1 - dive * 0.09
  rig.hairLocks.forEach(({ node }, i) => {
    node.rotation.z = Math.sin(phase * tau * 2 - i * 0.29) * (0.035 + i * 0.004)
    node.rotation.x = Math.sin(phase * tau - i * 0.19) * 0.055 + grip * (0.30 + Math.sin(time * 19 - i * 0.47) * 0.13)
    node.rotation.y = (i < 5 ? -1 : 1) * (0.14 + 0.045 * Math.sin(phase * tau * 2 - i * 0.29)) * (1 - dive) - grip * 0.18
  })
  rig.backpack.node.position.y = rig.backpack.height + Math.sin(phase * tau * 2 - 0.7) * 0.037 + air * 0.04
  rig.backpack.node.position.z = rig.backpack.depth - grip * (0.065 + 0.02 * Math.sin(time * 18))
  rig.backpack.node.rotation.x = -0.085 + Math.sin(phase * tau * 2 - 0.92) * 0.075 - grip * 0.24
  rig.plaque.node.rotation.set(rig.plaque.rest.x - dive * 0.52, rig.plaque.rest.y - action.turn * 0.75, rig.plaque.rest.z + shift * 0.12 - action.bank * grip * 0.78)
  rig.plaque.node.position.y = rig.plaque.height - tuck * 0.54 - dive * 0.17
  const blinkPhase = time % 3.17
  const blink = 1 - 0.85 * (1 - smooth(0, 0.080, Math.abs(blinkPhase - 1.75)))
  const mood = Math.abs(action.mood)
  for (const eye of rig.eyes) eye.scale.y = blink * (1 + action.panic * 0.12 - mood * 0.29)
  rig.brows.forEach(({ node, rest, height }, i) => {
    node.rotation.z = rest.z + (i ? 1 : -1) * (action.mood > 0 ? mood * 0.84 : -mood * 0.24)
    node.position.y = height + (action.mood < 0 && i === 0 ? 0.036 * mood : 0)
  })
  rig.mouth.visible = mood < 0.38
  rig.grimace.visible = mood >= 0.38
  rig.grimace.rotation.z = action.mood < 0 ? -0.13 : 0.12
  rig.mouth.scale.set(1 - action.panic * 0.16, 0.86 + beat * 0.15 + action.panic * 0.32, 1)
  const alarm = Math.max(action.glance * 0.95, action.panic * 0.86)
  const droplets = alarm * (0.60 + 0.40 * Math.sin(time * 20) ** 2)
  rig.sweat.node.visible = droplets > 0.13
  rig.sweat.node.scale.setScalar(droplets)
  rig.sweat.node.position.y = rig.sweat.height + 0.045 * Math.sin(time * 20)
  rig.sweat.node.rotation.z = -0.14 + 0.10 * Math.sin(time * 13)

  rig.arms.forEach(({ side, shoulder, elbow }) => {
    const swing = shift * -side * 0.73 * intensity
    shoulder.node.rotation.set(-side * 0.80 + swing * (1 - tuck * 0.68) - air * 0.35 - dive * 0.76, side * -0.12, side * (0.10 - dive * 0.20))
    elbow.node.rotation.x = elbow.rest.x - 0.10 + swing * 0.23 - dive * 0.19
  })
  const stroke = chaseSettings.trackSpeed * runnerStance / chaseSettings.runnerStrideRate
  rig.legs.forEach((leg, index) => {
    const step = gait((phase + index * 0.5) % 1, stroke, runnerStance, 0.38 * intensity)
    const sole = rollSole(step, 0.121, -0.07, 0.24)
    const leapZ = leg.side * (dive > 0.3 ? 0.15 : 0.29) - dive * 0.32
    const kick = Math.sin(time * 25 + index * Math.PI)
    const windup = index === 0 ? Math.max(0, -action.kick) : 0
    const follow = index === 0 ? Math.max(0, action.kick) : 0
    const normalY = mix(mix(sole.y - groundCorrection, 0.40 + tuck * 0.13, air), 0.40 + kick * 0.17, grip)
    const normalZ = mix(mix(sole.z, leapZ, air), -0.17 + kick * 0.18, grip)
    poseLeg(leg, mix(mix(normalY, 0.50, windup), 0.62, follow), mix(mix(normalZ, -0.46, windup), 0.66, follow), mix(mix(step.pitch, -0.49, air), -0.24, follow), 0.029 + air * 0.045)
  })
  steps(rig.legs, rig.steps, phase, runnerStance, air < 0.16 && grip < 0.15, false, footfall)
}

export function aimRunnerArm(rig: RunnerRig, side: -1 | 1, target: Vector3, weight: number) {
  const arm = rig.arms[side === -1 ? 0 : 1]
  const shoulder = arm.shoulder.node
  goal.copy(target)
  shoulder.parent!.worldToLocal(goal).sub(shoulder.position)
  solveLimb(arm)
  shoulder.quaternion.slerp(solvedUpper, weight)
  arm.elbow.node.quaternion.slerp(solvedLower, weight)
}

export function gripRunner(rig: RunnerRig, target: Vector3, weight: number, time: number) {
  aimRunnerArm(rig, -1, target, weight * (0.89 + 0.11 * Math.sin(time * 20) ** 2))
}

export function aimRunnerKick(rig: RunnerRig, target: Vector3, weight: number) {
  const leg = rig.legs[0]
  localKick.copy(target)
  localKick.z -= 0.235
  localKick.y += 0.05
  rig.root.worldToLocal(localKick)
  savedHip.copy(leg.hip.quaternion)
  savedKnee.copy(leg.knee.quaternion)
  savedAnkle.copy(leg.ankle.quaternion)
  poseLeg(leg, localKick.y, localKick.z, -0.21, (localKick.x - leg.hip.position.x) / leg.side)
  leg.hip.quaternion.slerp(savedHip, 1 - weight)
  leg.knee.quaternion.slerp(savedKnee, 1 - weight)
  leg.ankle.quaternion.slerp(savedAnkle, 1 - weight)
}

export function poseMonster(rig: MonsterRig, phase: number, reach: number, reachHeading: number, steer: number, sidelong: number, stepUp: number, footfall: Footfall) {
  const intensity = chaseSettings.animationIntensity
  const swing = Math.cos(phase * tau) * intensity
  const impact = 0.5 + 0.5 * Math.cos(phase * tau * 2)
  const rise = (1 - impact) * 0.13
  rig.root.position.y += rise + stepUp * 0.60
  rig.root.rotation.set(0, steer * 0.075 - sidelong * 0.52, -steer * 0.025)
  rig.body.node.rotation.set(rig.body.rest.x + reach * 0.19, swing * 0.085 + reachHeading * reach * 0.45, rig.body.rest.z + swing * 0.072)
  rig.body.node.scale.set(1 + impact * 0.036, 1 - impact * 0.048 + reach * 0.037, 1)
  rig.body.node.position.y = rig.body.height - impact * 0.066
  rig.mouth.scale.set(1 + impact * 0.10, 0.90 + (1 - impact) * 0.17 + reach * 0.18, 1)
  rig.brows.forEach(({ node }, i) => { node.rotation.z = (i ? 1 : -1) * (swing * 0.08 + reach * 0.14) })
  rig.arms.forEach(({ side, shoulder, elbow }) => {
    const extended = reach * (side === -1 ? 1 : 0.44)
    shoulder.node.rotation.set(swing * side * 0.42 - extended * 0.27, side * (-0.17 - extended * 0.63) + reachHeading * extended * 0.52, side * (0.04 + extended * 0.095))
    elbow.node.rotation.x = swing * side * 0.35 - extended * 0.34
    elbow.node.rotation.y = -side * extended * 0.27
  })
  const stroke = chaseSettings.trackSpeed * monsterStance / chaseSettings.monsterStrideRate / rig.root.scale.z
  rig.legs.forEach((leg, index) => {
    const step = gait((phase + index * 0.5) % 1, stroke, monsterStance, 0.47 * intensity)
    const sole = rollSole(step, 0.318, -0.24, 0.51)
    const highStep = mix(-0.47, 0.54, smooth(0, 0.27, step.lift)) * stepUp
    // The authored stepping pose has a short far leg. Bring its pivot within reach of the paving.
    leg.hip.position.y = leg.hipHeight - 0.24
    poseLeg(leg, sole.y + highStep - rise / rig.root.scale.y, sole.z, step.pitch, 0.08)
  })
  steps(rig.legs, rig.steps, phase, monsterStance, true, true, footfall)
}

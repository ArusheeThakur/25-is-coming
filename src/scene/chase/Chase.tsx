import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PointLight, Vector3 } from 'three'
import type { SoundCue } from '../../audio/chaseAudio'
import { Contact, gardenEdge } from '../clay'
import { Garden, segmentLength } from '../Garden'
import { Monster } from '../Monster'
import { Briefcase, Obstacle } from '../Obstacles'
import { Runner } from '../Runner'
import { bindMini, MiniBody, MiniLegs, miniProfiles } from './Army'
import { Dust, bindDust } from './Dust'
import { bindVortex, crisisEnd, crisisStart, escapeCue, makeCrisis, suctionCue } from './Crisis'
import { bindBriefcase, bindKickedRing, kickBeat, makeCareerBeat, makeMarriageBeat, pickupBeat } from './FeaturedBeats'
import { aimRunnerKick, bindMonster, bindRunner, bindWardrobe, gripRunner, poseMonster, poseRunner, requireNode } from './rig'
import {
  chaseSettings, clamp, crossfadePose, distanceToFinale, makeAvoidance, makeComedy, minimumGap, mix, neutralAction,
  obstacleDepth, obstacleOffset, obstaclePlan, pulse, pursuitDistance, runnerLane, runnerMark, smooth, trackTop, wrap,
} from './choreography'

const tilePeriod = 5 * segmentLength
const decorPeriod = 15.6
const maxFrameDelta = 0.072
const kickTarget = new Vector3()
type PlaySound = (cue: SoundCue, strength?: number) => void

const encounters = obstaclePlan.flatMap((profile, index) => {
  const mini = miniProfiles[profile.kind]
  const copies = mini ? [0, 1] : [undefined]
  return copies.map((copy) => ({ profile, index, mini, copy, name: profile.kind + (copy === 1 ? '-alternate' : '') }))
})
const armyExit = 5.75
const wardrobeReset = 4.70

function collectGarden(root: Object3D) {
  const tiles: { node: Object3D; start: number }[] = []
  const decor: { node: Object3D; start: number; anchorX: number; light: PointLight | undefined }[] = []
  root.traverse((node) => {
    if (node.name === 'garden-segment') tiles.push({ node, start: node.position.z })
    if (node.name === 'garden-decoration') {
      const light = node.getObjectByName('garden-lamp-light')
      decor.push({ node, start: node.position.z, anchorX: node.children[0]?.position.x ?? 0, light: light instanceof PointLight ? light : undefined })
    }
  })
  return (travel: number) => {
    for (const { node, start } of tiles) {
      node.position.z = wrap(start - travel, tilePeriod, -tilePeriod / 2)
      node.visible = Math.abs(node.position.z) <= gardenEdge + segmentLength / 2
    }
    for (const { node, start, anchorX, light } of decor) {
      const z = wrap(start - travel, decorPeriod, -decorPeriod / 2)
      const spread = 1 - smooth(5.03, 6.04, Math.abs(z))
      node.visible = spread > 0.003 || Boolean(light)
      // Grow the decoration in place on its grassy border while it enters the diorama.
      node.position.set(anchorX * (1 - spread), -(1 - spread) * 0.17, z)
      node.scale.setScalar(Math.max(spread, 0.0001))
      if (light) light.intensity = spread * 2.4
    }
  }
}

function bindPropReaction(prop: Object3D) {
  const parts: { object: Object3D; at: Vector3; tilt: number; yaw: number; roll: number; box: boolean }[] = []
  prop.traverse((object) => {
    const box = object.name.startsWith('responsibility-box-')
    if (box || object.name.startsWith('paper-flight-')) {
      parts.push({ object, at: object.position.clone(), tilt: object.rotation.x, yaw: object.rotation.y, roll: object.rotation.z, box })
    }
  })
  return (reaction: number) => {
    parts.forEach(({ object, at, tilt, yaw, roll, box }, i) => {
      const side = i % 2 === 0 ? 1 : -1
      const displacement = box ? 0.32 + i * 0.25 : 0.21 + i * 0.14
      object.position.set(at.x + side * reaction * displacement, at.y + reaction * (0.17 + i * 0.13), at.z + reaction * displacement * 0.65)
      object.rotation.set(tilt + reaction * (0.42 + i * 0.22), yaw + side * reaction * 0.28, roll + side * reaction * (box ? 1.18 : 0.52 + i * 0.16))
    })
  }
}

function bindChase(root: Object3D, dustMesh: InstancedMesh, playSound: PlaySound) {
  const runner = bindRunner(requireNode(root, 'runner'))
  const monster = bindMonster(requireNode(root, 'monster'))
  const runnerContact = requireNode(root, 'runner-contact')
  const runnerShadow = (runnerContact.children[0] as Mesh).material as MeshBasicMaterial
  const monsterContact = requireNode(root, 'monster-contact')
  const garden = collectGarden(root)
  const props = encounters.map(({ profile, index, mini, copy, name }) => {
    const node = requireNode(root, 'obstacle-root-' + name)
    return {
      profile, index, copy, node, avoid: makeAvoidance(profile), scatter: bindPropReaction(node),
      mini: mini && bindMini(node, profile.kind, mini, profile.scale, profile.yaw),
      ring: profile.kind === 'marriage' ? bindKickedRing(node) : null,
      vortex: profile.kind === 'existentialCrisis' ? bindVortex(node) : null,
      offset: -Infinity, previousOffset: -Infinity, encounter: -Infinity, kicked: false,
    }
  })
  const careerProp = props.find(({ profile }) => profile.kind === 'career')!
  const marriageProps = props.filter(({ ring }) => ring)
  const crisisProps = props.filter(({ vortex }) => vortex)
  const nearestPass = ([a, b]: typeof props) => Math.abs(a.offset) < Math.abs(b.offset) ? a : b
  const career = makeCareerBeat()
  const marriage = makeMarriageBeat()
  const outfit = bindWardrobe(runner.root)
  const briefcase = bindBriefcase(
    requireNode(careerProp.node, 'career-ground-case'),
    requireNode(careerProp.node, 'career-shadow'),
    requireNode(root, 'runner-carried-case'),
  )
  const crisis = makeCrisis()
  const comedy = makeComedy()
  const dust = bindDust(dustMesh)
  let time = 0
  let distance = 0
  let trackRate = chaseSettings.trackSpeed
  let runnerPhase = 0.31
  let monsterPhase = 0.62
  let shakeStrength = 0
  let monsterX = -0.52
  let lastKick = -3
  let heavyStep = 0
  let pursuit = 0
  let monsterArc = 0
  let previousLift = 0
  let lastLanding = -2
  let carrying = false
  let lastMiniSound = -2
  let lastMiniPop = -2
  const effectOrigin = new Vector3()

  function footfall(foot: Object3D, heavy: boolean, event: 'land' | 'push') {
    if (event === 'push') {
      dust.burst(foot, heavy, heavy ? 1 + monsterArc * 0.42 : 0.88)
      return
    }
    if (heavy || time - lastLanding > 0.12) playSound(heavy ? 'monsterStep' : 'runnerStep', heavy ? 0.88 + monsterArc * 0.24 : 0.78)
    // Every third landing is a heavier stomp. The regular step stays softer.
    if (heavy && ++heavyStep % 3 === 1) {
      shakeStrength = chaseSettings.cameraShake * (0.65 + pursuit * 0.35 + monsterArc * 0.32)
      lastKick = time
    }
  }

  return {
    tick(delta: number) {
      const dt = Math.min(maxFrameDelta, delta)
      const travel = trackRate * dt
      time += dt
      distance += travel
      let runnerAction = neutralAction
      let comedyProgress = 0
      let closestRunner = Infinity
      let anticipation = 0

      props.forEach((prop) => {
        prop.previousOffset = prop.offset
        prop.offset = obstacleOffset(prop.index, distance, prop.copy)
        if (prop.offset < prop.previousOffset) {
          prop.mini?.reset()
          prop.kicked = false
          prop.encounter = -Infinity
        }
        anticipation = Math.max(anticipation, pulse(prop.offset, -4.75, -4.04, -2.70) * 0.50)
        const avoid = prop.avoid
        if (avoid && prop.offset >= avoid.start && prop.offset <= avoid.end && Math.abs(prop.offset) < closestRunner) {
          avoid.timeline.progress((prop.offset - avoid.start) / (avoid.end - avoid.start))
          runnerAction = avoid.value
          closestRunner = Math.abs(prop.offset)
        }
        if (prop.profile.kind === 'taxes' || prop.profile.kind === 'responsibilities') {
          const progress = (prop.offset + 9.95) / 6.54
          if (progress > 0 && progress < 1) comedyProgress = progress
        }
      })
      const marriageProp = nearestPass(marriageProps)
      const crisisProp = nearestPass(crisisProps)
      const ring = marriageProp.ring!
      const vortex = crisisProp.vortex!
      const resetOutfit = carrying && crisisProp.previousOffset < wardrobeReset && crisisProp.offset >= wardrobeReset
      if (resetOutfit) carrying = false
      const pickup = !carrying && careerProp.previousOffset < pickupBeat && careerProp.offset >= pickupBeat && careerProp.offset < 0
      const strike = !marriageProp.kicked && marriageProp.previousOffset < kickBeat && marriageProp.offset >= kickBeat && marriageProp.offset < 0
      const careerPose = career.scan(careerProp.offset)
      const marriagePose = marriage.scan(marriageProp.offset)
      if (careerPose) runnerAction = careerPose
      if (marriagePose) runnerAction = marriagePose
      comedy.timeline.progress(comedyProgress)
      const playingComedy = runnerAction === neutralAction && comedyProgress > 0
      if (playingComedy) runnerAction = comedy.value
      const finale = crisisProp.offset >= crisisStart && crisisProp.offset <= crisisEnd ? crisis.scan(crisisProp.offset) : null
      const handoff = finale && careerPose ? smooth(crisisEnd - 0.65, crisisEnd, crisisProp.offset) : 0
      if (finale) {
        // Only the finale's recovery shares the body pose with the next pickup.
        runnerAction = careerPose && handoff > 0 ? crossfadePose(finale, careerPose, handoff) : finale
        if (crisisProp.previousOffset < suctionCue && crisisProp.offset >= suctionCue) playSound('suction')
        if (crisisProp.previousOffset < escapeCue && crisisProp.offset >= escapeCue) playSound('pop')
      }
      if (anticipation > runnerAction.lookDown && (!finale || handoff > 0)) {
        runnerAction = { ...runnerAction, lookDown: anticipation }
      }
      const lookBack = pulse(crisisProp.offset, 2.87, 4.02, 5.18)
      const burst = Math.max(pulse(crisisProp.offset, 3.71, 4.90, 6.06), playingComedy ? comedy.value.burst : 0)
      if (lookBack > 0 || burst > 0) {
        runnerAction = {
          ...runnerAction, glance: Math.max(runnerAction.glance, lookBack * 0.90),
          panic: Math.max(runnerAction.panic, lookBack * 0.82, burst * 0.91),
          pitch: runnerAction.pitch + burst * 0.13,
        }
      }
      pursuit = Math.max(pulse(comedyProgress, 0.035, 0.54, 0.96), finale?.pursuit ?? 0)

      trackRate = chaseSettings.trackSpeed * (finale?.pace ?? 1) + burst * 0.58
      garden(distance)
      const previousRunnerZ = runner.root.position.z
      const previousMonsterZ = monster.root.position.z
      const runnerZ = finale ? mix(runnerMark + finale.forward, runnerMark - crisisProp.offset + 0.045, finale.lock) : runnerMark + burst * 0.38
      runner.root.position.set(runnerLane + runnerAction.x, trackTop + runnerAction.lift, runnerZ)
      const gap = Math.max(minimumGap, pursuitDistance + Math.sin(distance * 0.38) * 0.42 - pursuit * 2.74 + burst * 0.62)
      const desiredMonsterZ = runner.root.position.z - gap
      // Keep the oncoming prop moving past the monster even while the pursuit gap opens back up.
      monster.root.position.z = Math.min(
        runner.root.position.z - minimumGap,
        previousMonsterZ + clamp(desiredMonsterZ - previousMonsterZ, -travel * 0.65, Math.max(travel * 1.25, dt * (finale?.pursuit ?? 0) * 3.2)),
      )

      let steering = 0
      monsterArc = 0
      let sidelong = 0
      let nearest = Infinity
      for (const prop of props) {
        const { profile } = prop
        const z = obstacleDepth(prop.offset)
        const mini = miniProfiles[profile.kind]
        const x = profile.x + (profile.kind === 'existentialCrisis' ? smooth(1.52, 2.38, prop.offset) * 0.52 : 0)
        if (mini && prop.mini) {
          const ready = prop.ring
            ? prop.kicked && prop.ring.age(time) >= mini.convert
            : prop.previousOffset < mini.convert && prop.offset >= mini.convert
          if (!prop.mini.active && ready) {
            prop.scatter(0)
            prop.mini.start(time)
          }
          if (prop.mini.active) {
            const departure = (prop.offset - distanceToFinale(prop.index) - armyExit) / chaseSettings.trackSpeed
            const event = prop.mini.update(time, x, z, departure)
            if (event) {
              prop.ring?.update(prop.kicked, time, event.ringRecovery)
              prop.mini.followRing()
              prop.vortex?.update(dt, event.vortexActivity, time)
              if (event.pop) {
                dust.burst(prop.mini.effectAnchor, false, 1.20 + mini.weight * 0.55)
                const heavy = mini.weight > 0.6
                playSound(heavy ? 'impact' : 'miniPop', heavy ? 0.43 + mini.weight * 0.11 : 0.53 + mini.weight * 0.26)
                if (profile.kind === 'taxes') playSound('paper', 0.59)
                lastMiniPop = time
              } else if (event.step && time - lastMiniSound > 0.12 && time - lastMiniPop > 0.15) {
                playSound(mini.weight > 0.6 ? 'miniStomp' : 'miniStep', 0.25 + mini.weight * 0.26)
                lastMiniSound = time
              }
            }
            continue
          }
        }
        const range = profile.halfDepth * profile.scale
        const entrance = 1 - smooth(gardenEdge - Math.max(0.79, range), gardenEdge + 0.10, z)
        const exit = smooth(-gardenEdge - 0.14, -gardenEdge + Math.max(0.78, range), z)
        const visible = entrance * exit
        prop.node.visible = visible > 0.005
        if (!prop.node.visible) {
          prop.encounter = -Infinity
          continue
        }

        if ((profile.kind === 'career' && (carrying || pickup)) || (prop.ring && (prop.kicked || strike))) {
          prop.node.position.set(profile.x, trackTop + (1 - visible) * 0.01, z)
          prop.node.rotation.set(0, profile.yaw, 0)
          prop.node.scale.setScalar(profile.scale * visible)
          prop.ring?.update(prop.kicked, time)
          continue
        }
        prop.ring?.update(false, time)
        prop.vortex?.update(dt, finale?.storm ?? 0, time)

        const atMonster = monster.root.position.z - z
        const big = profile.kind === 'marriage' || profile.kind === 'rent' || profile.kind === 'existentialCrisis'
        const paper = profile.kind === 'taxes'
        if (prop.encounter < 0.10 && atMonster >= 0.10) {
          if (paper) playSound('paper')
          else if (profile.kind !== 'existentialCrisis' && profile.kind !== 'marriage') playSound('impact', big ? 0.60 : 0.86)
        }
        prop.encounter = atMonster
        const bypass = smooth(-3.48 - range, -1.12 - range, atMonster) * (1 - smooth(0.92 + range, 2.55 + range, atMonster))
        if (Math.abs(atMonster) < nearest) {
          nearest = Math.abs(atMonster)
          steering = -bypass * (big ? (profile.kind === 'marriage' ? 2.33 : 1.94) : paper ? 0.15 : 1.48)
          monsterArc = (paper ? 0.58 : big ? 0.38 : 0.51) * pulse(atMonster, -1.63 - range, -0.13, 1.68 + range)
          sidelong = big ? bypass : 0
        }
        const bonk = !big && !paper ? pulse(atMonster, -0.82, 0.10, 2.04) : 0
        const flutter = paper ? pulse(atMonster, -0.55, 0.58, 3.11) : bonk
        const wobble = profile.kind === 'rent' && atMonster > -0.19
          ? Math.sin((atMonster + 0.19) * 12.5) * 0.055 * (1 - smooth(-0.15, 1.22, atMonster)) : 0
        const settling = smooth(1.70, 3.02, atMonster)
        prop.node.position.set(x + bonk * 0.29, trackTop + (1 - visible) * 0.01, z)
        prop.node.rotation.set(-bonk * 0.17 * (1 - settling), profile.yaw + bonk * 0.18 + wobble * 0.43, -bonk * 0.22 * (1 - settling) + wobble)
        prop.node.scale.setScalar(profile.scale * visible)
        prop.scatter(flutter)
      }
      if (strike) {
        const at = ring.kick(time)
        dust.flash(at, 'kick')
        playSound('kick')
        marriageProp.kicked = true
      }
      if (pickup) {
        briefcase.pickup(time)
        carrying = true
        runner.root.localToWorld(effectOrigin.set(0.10, 1.01, 0.28))
        dust.flash(effectOrigin, 'change')
        playSound('wardrobe')
      }
      outfit(carrying)
      if (resetOutfit) {
        runner.root.localToWorld(effectOrigin.set(0.13, 1.00, 0.18))
        dust.flash(effectOrigin, 'change')
      }

      monsterX = mix(monsterX, -0.52 + steering + Math.sin(phaseRadians(monsterPhase)) * 0.055, 1 - Math.exp(-dt * 9))
      monster.root.position.x = monsterX
      monster.root.position.y = trackTop
      runnerPhase += Math.max(0, travel + runner.root.position.z - previousRunnerZ) * chaseSettings.runnerStrideRate / chaseSettings.trackSpeed
      monsterPhase += Math.max(0, travel + monster.root.position.z - previousMonsterZ) * chaseSettings.monsterStrideRate / chaseSettings.trackSpeed
      const grip = finale?.grip ?? 0
      const landing = previousLift > 0.135 && runnerAction.lift <= 0.135
      if (landing) lastLanding = time
      if (!finale && !marriagePose && previousLift < 0.135 && runnerAction.lift >= 0.135) playSound('jump')
      poseRunner(runner, runnerPhase, time, runnerAction, footfall, grip)
      if (grip > 0.005) gripRunner(runner, vortex.gripTarget(time), grip, time)
      if (marriagePose && marriagePose.reach > 0.01) aimRunnerKick(runner, ring.target(marriageProp.kicked, Math.min(1, ring.age(time) * 4)), marriagePose.reach)
      briefcase.update(runner, carrying, careerPose?.reach ?? 0, runnerPhase, time, grip, runnerAction.kick)
      if (landing) {
        playSound('land', finale ? 1.2 : 0.82)
        dust.burst(runner.legs[0].ankle, false, finale ? 2.35 : 1.30)
      }
      previousLift = runnerAction.lift
      const reachHeading = Math.atan2(runner.root.position.x - monsterX, runner.root.position.z - monster.root.position.z)
      poseMonster(monster, monsterPhase, Math.max(playingComedy ? comedy.value.reach : 0, finale?.reach ?? 0) * (1 - sidelong), reachHeading, steering, sidelong, monsterArc, footfall)
      monster.body.node.scale.x *= 1 - sidelong * 0.11

      runnerContact.position.set(runner.root.position.x, 0.174, runner.root.position.z + 0.20)
      runnerContact.scale.setScalar(1 + Math.max(0, runnerAction.lift) * 0.16)
      runnerShadow.opacity = 0.64 - smooth(0.04, 1.6, runnerAction.lift) * 0.31 - grip * 0.15
      monsterContact.position.set(monster.root.position.x, 0.173, monster.root.position.z + 0.25)
      dust.update(dt, travel)

      const shakeTime = time - lastKick
      const envelope = shakeStrength * Math.exp(-shakeTime * 16)
      return kickTarget.set(envelope * Math.sin(shakeTime * 40) * 0.45, -envelope * Math.cos(shakeTime * 37), 0)
    },
    dispose() {
      props.forEach(({ avoid }) => avoid?.timeline.kill())
      comedy.timeline.kill()
      career.dispose()
      marriage.dispose()
      crisis.dispose()
    },
  }
}

function phaseRadians(cycle: number) {
  return cycle * Math.PI * 2
}

export function Chase({ cameraRest, playSound }: { cameraRest: RefObject<Vector3>; playSound: PlaySound }) {
  const stage = useRef<Object3D>(null)
  const dust = useRef<InstancedMesh>(null)
  const runtime = useRef<ReturnType<typeof bindChase> | null>(null)

  useLayoutEffect(() => {
    if (!stage.current || !dust.current) return
    const bound = bindChase(stage.current, dust.current, playSound)
    runtime.current = bound
    bound.tick(0)
    return () => {
      bound.dispose()
      runtime.current = null
    }
  }, [playSound])

  useFrame(({ camera }, delta) => {
    const offset = runtime.current?.tick(delta)
    if (offset) camera.position.copy(cameraRest.current).add(offset)
  })

  return (
    <group ref={(node) => { stage.current = node }}>
      <group scale-x={1.09}><Garden /></group>
      {encounters.map(({ profile, copy, mini, name }) => (
        <Obstacle key={name} kind={profile.kind} suffix={copy === 1 ? '-alternate' : ''} position={[0, 0, -30]}
          body={mini && <MiniBody kind={profile.kind} profile={mini} />} legs={mini && <MiniLegs profile={mini} />} />
      ))}
      <group name="runner-contact">
        <Contact position={[0, 0, 0]} size={[1.80, 1.6]} opacity={0.64} />
      </group>
      <group name="monster-contact">
        <Contact position={[0, 0, 0]} size={[4.28, 2.87]} opacity={0.65} />
      </group>
      <Runner position={[runnerLane, trackTop, runnerMark]} />
      <group name="runner-carried-case" visible={false}><Briefcase /></group>
      <Monster position={[-0.52, trackTop, runnerMark - pursuitDistance]} />
      <Dust meshRef={dust} />
    </group>
  )
}

export function StillChase() {
  const stage = useRef<Object3D>(null)
  useLayoutEffect(() => {
    if (stage.current) collectGarden(stage.current)(0)
  }, [])

  return (
    <group ref={(node) => { stage.current = node }}>
      <group scale-x={1.09}><Garden /></group>
      <Obstacle kind="career" position={[-2.73, 0.16, 0.56]} yaw={-0.30} scale={1.03} />
      <Obstacle kind="taxes" position={[-2.70, 0.16, 4.68]} yaw={-0.23} />
      <Obstacle kind="rent" position={[3.53, 0.16, 1.89]} yaw={-0.34} scale={1.15} />
      <Contact position={[-0.48, 0.169, -3.55]} size={[4.28, 2.87]} opacity={0.70} />
      <Contact position={[0.43, 0.17, 5.00]} size={[1.82, 1.60]} opacity={0.66} />
      <Monster position={[-0.55, 0.168, -3.65]} />
      <Runner position={[0.34, 0.27, 4.76]} />
    </group>
  )
}

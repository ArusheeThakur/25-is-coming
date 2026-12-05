import { useRef, type RefObject } from 'react'
import { DynamicDrawUsage, InstancedMesh, Object3D, Vector3 } from 'three'
import { clay, gardenEdge, seeded } from '../clay'
import { chaseSettings, smooth, trackTop } from './choreography'

const count = 64

export function Dust({ meshRef }: { meshRef: RefObject<InstancedMesh | null> }) {
  const mesh = useRef<InstancedMesh | null>(null)
  return (
    <instancedMesh
      ref={(node) => {
        mesh.current = node
        meshRef.current = mesh.current
        if (node) {
          node.count = 0
          node.instanceMatrix.setUsage(DynamicDrawUsage)
        }
      }}
      args={[undefined, clay('#e6ccab'), count]}
      frustumCulled={false}
      receiveShadow
    >
      <icosahedronGeometry args={[1, 2]} />
    </instancedMesh>
  )
}

type Puff = { age: number; x: number; z: number; y: number; spin: number; radius: number; dx: number; dy: number; dz: number; conveyor: number; life: number }

export function bindDust(mesh: InstancedMesh) {
  const random = seeded(46137)
  const puffs: Puff[] = Array.from({ length: count }, () => ({ age: 3, life: 1, x: 0, z: 0, y: 0, spin: 0, radius: 0, dx: 0, dy: 0, dz: 0, conveyor: 0.88 }))
  const dummy = new Object3D()
  const footPosition = new Vector3()
  let next = 0

  return {
    burst(foot: Object3D, heavy: boolean, emphasis = 1) {
      foot.getWorldPosition(footPosition)
      const cloud = heavy ? 7 : 3
      const size = (heavy ? 0.19 : 0.093) * Math.sqrt(emphasis)
      for (let j = 0; j < Math.min(count, Math.round(cloud * chaseSettings.particleDensity * emphasis)); j++) {
        const puff = puffs[next++ % puffs.length]
        puff.age = 0
        puff.life = (heavy ? 0.70 : 0.45) + random() * 0.17
        puff.x = footPosition.x + (random() - 0.5) * size * 3.9
        puff.y = trackTop + size * (0.28 + random() * 0.63)
        puff.z = footPosition.z - size * (0.48 + random() * 1.65)
        puff.dx = (random() - 0.5) * (heavy ? 1.20 : 0.68)
        puff.dy = 0
        puff.dz = (heavy ? -0.94 : -1.17) + random() * 0.62
        puff.conveyor = 0.88
        puff.radius = size * (0.67 + random() * 1.04)
        puff.spin = random() * 4
      }
    },
    flash(origin: Vector3, kind: 'change' | 'kick') {
      const change = kind === 'change'
      for (let j = 0; j < (change ? 13 : 8); j++) {
        const puff = puffs[next++ % puffs.length]
        const angle = j * 2.39996
        const spread = 0.09 + random() * (change ? 0.27 : 0.12)
        const speed = 0.66 + random() * 1.25
        puff.age = 0
        puff.life = 0.25 + random() * (change ? 0.29 : 0.19)
        puff.x = origin.x + Math.cos(angle) * spread
        puff.y = origin.y + Math.sin(angle) * spread
        puff.z = origin.z + 0.11 + random() * 0.21
        puff.dx = Math.cos(angle) * speed + (change ? 0 : 0.85)
        puff.dy = Math.sin(angle) * speed + 0.44
        puff.dz = (random() - 0.5) * 0.75
        puff.radius = (change ? 0.105 : 0.075) + random() * 0.095
        puff.spin = angle
        puff.conveyor = change ? 0.12 : 0.63
      }
    },
    update(delta: number, travelStep: number) {
      let index = 0
      for (const puff of puffs) {
        if (puff.age >= puff.life) continue
        puff.age += delta
        puff.x += puff.dx * delta
        puff.y += puff.dy * delta
        puff.z += puff.dz * delta - travelStep * puff.conveyor
        const t = puff.age / puff.life
        const radius = puff.radius * (0.47 + 0.61 * smooth(0, 0.28, t)) * (1 - smooth(0.50, 1, t))
          * smooth(-gardenEdge, -gardenEdge + 0.52, puff.z)
        if (radius < 0.002) continue
        dummy.position.set(puff.x, puff.y + puff.radius * 0.87 * smooth(0, 0.75, t), puff.z)
        dummy.rotation.set(puff.spin, puff.age * 0.9, puff.spin * 0.71)
        dummy.scale.set(radius, radius * 0.79, radius * 0.88)
        dummy.updateMatrix()
        mesh.setMatrixAt(index++, dummy.matrix)
      }
      mesh.count = index
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}

import type { ReactNode } from 'react'
import { MeshStandardMaterial } from 'three'
import { Block, Contact, Lump, Strand, clay, palette as p, seeded, type Point } from './clay'

const grassColors = ['#939857', '#7d884a', '#a1a155', '#758348']
const treeColors = ['#818a4c', '#96a055', '#758446', '#a2a45a', '#87934e']
const tileColors = ['#c58b6d', '#d6ab8b', '#cf9b7f', '#d3a181', '#deb49a', '#d5a787', '#c99174']
const stem = '#778048'
const ground = 0.16

export function Tuft({ position, scale = 1 }: { position: Point; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {[-1, 0, 1].map((side) => (
        <Strand key={side} color={grassColors[side + 1]} radii={[0.035, 0.064, 0.006]}
          points={[[side * 0.042, -0.01, 0], [side * 0.086, 0.12 + side * 0.009, side * 0.027], [side * 0.16, 0.24 - Math.abs(side) * 0.074, side * -0.035]]}
          steps={10} sides={7} castShadow={false} />
      ))}
    </group>
  )
}

export function Daisy({ position, scale = 1, tint = '#fff0d8' }: { position: Point; scale?: number; tint?: string }) {
  return (
    <group position={position} scale={scale}>
      <Strand color={stem} radii={[0.012, 0.021, 0.016]} points={[[0, -0.02, 0], [-0.023, 0.13, 0.008], [0.004, 0.255, 0.023]]} sides={6} steps={8} castShadow={false} />
      <Lump color="#8c9851" size={[0.099, 0.026, 0.042]} position={[-0.073, 0.105, 0.014]} rotation-z={-0.46} castShadow={false} />
      <Lump color="#899349" size={[0.078, 0.028, 0.039]} position={[0.065, 0.083, 0.035]} rotation-z={0.37} castShadow={false} />
      <group position={[0.008, 0.258, 0.029]} rotation-x={-0.99} rotation-z={0.42}>
        {Array.from({ length: 5 }, (_, index) => {
          const angle = index / 5 * Math.PI * 2
          return <Lump key={index} color={tint} size={[0.052, 0.078, 0.032]}
            position={[Math.sin(angle) * 0.073, Math.cos(angle) * 0.073, 0.016]} rotation-z={-angle} castShadow={false} smoothSurface />
        })}
        <Lump color="#eab348" size={[0.053, 0.050, 0.039]} position-z={0.043} smoothSurface />
      </group>
    </group>
  )
}

export function Shrub({ position, scale = 1, flowers = false }: { position: Point; scale?: number; flowers?: boolean }) {
  const mounds = [
    [-0.29, 0.18, 0.08, 0.24], [-0.10, 0.29, -0.12, 0.34], [0.17, 0.23, -0.11, 0.30],
    [0.27, 0.14, 0.15, 0.22], [0.039, 0.18, 0.24, 0.245], [-0.21, 0.11, 0.28, 0.175],
  ]
  return (
    <group position={position} scale={scale}>
      {mounds.map(([x, y, z, s], i) => (
        <Lump key={i} color={treeColors[i % treeColors.length]} position={[x, y, z]} size={[s, s * 1.04, s * 0.92]} variant={i} />
      ))}
      {flowers && <>
        <Daisy position={[-0.19, 0.30, 0.15]} scale={0.80} />
        <Daisy position={[0.15, 0.21, 0.28]} scale={0.65} />
        <Daisy position={[0.24, 0.39, -0.07]} scale={0.50} tint="#f6dba8" />
      </>}
    </group>
  )
}

function Tree({ position, scale = 1, turn = 0 }: { position: Point; scale?: number; turn?: number }) {
  const crown = [
    [-0.36, 1.19, 0.12, 0.37], [0.34, 1.33, -0.03, 0.37], [-0.10, 1.44, 0.04, 0.46],
    [0.25, 1.55, -0.20, 0.32], [-0.17, 1.75, -0.09, 0.38], [0.085, 1.30, 0.33, 0.34],
    [-0.07, 1.54, -0.38, 0.32], [0.25, 1.84, -0.10, 0.29], [-0.43, 1.42, -0.19, 0.28],
  ]
  return (
    <group position={position} scale={scale} rotation-y={turn}>
      <Contact position={[0, 0.012, 0]} size={[1.58, 1.43]} opacity={0.37} />
      <Strand color="#86563a" radii={[0.21, 0.149, 0.125, 0.081]} points={[[0, -0.024, 0], [-0.03, 0.42, 0.011], [0.022, 0.84, -0.037], [-0.015, 1.41, -0.025]]} />
      {[-1, 1].map((side) => (
        <Strand key={side} color={side < 0 ? '#966648' : '#8e5a39'} radii={[0.08, 0.105, 0.031]}
          points={[[0, 0.58, -0.033], [side * 0.25, 0.87, 0.018], [side * 0.37, 1.19, side * -0.10]]} />
      ))}
      {[-1, 0, 1].map((i) => (
        <Strand key={i} color="#a57450" radii={[0.068, 0.051, 0.004]} points={[[i * 0.105, 0.12, 0.10], [i * 0.19, 0.048, 0.18], [i * 0.29, 0.02, 0.27]]} steps={8} />
      ))}
      <Strand color="#ab7954" radii={[0.003, 0.016, 0.018, 0.003]}
        points={[[0.026, 0.08, 0.183], [-0.025, 0.34, 0.156], [0.028, 0.68, 0.123], [0.061, 0.96, 0.088]]} steps={13} castShadow={false} />
      {crown.map(([x, y, z, s], i) => (
        <Lump key={i} color={treeColors[i % treeColors.length]} position={[x, y, z]} size={[s, s * 1.07, s * 0.96]} variant={i} />
      ))}
      {[[0.01, 1.37, 0.53], [-0.52, 1.28, 0.32], [0.28, 1.55, 0.12], [-0.25, 1.81, 0.21]].map(([x, y, z], i) => (
        <Lump key={i} color={treeColors[(i + 1) % treeColors.length]} position={[x, y, z]} size={[0.13, 0.16, 0.13]} variant={i} />
      ))}
    </group>
  )
}

function Fence({ position, rotation = Math.PI / 2, scale = 1 }: { position: Point; rotation?: number; scale?: number }) {
  return (
    <group position={position} rotation-y={rotation} scale={scale}>
      {[0.21, 0.43].map((y, i) => (
        <Block key={y} size={[1.53, 0.125, 0.13]} color={i ? '#ad7850' : '#996440'} position={[0, y, 0.015]} rotation-z={i ? -0.031 : 0.028} radius={0.045} />
      ))}
      {[-0.72, 0.03, 0.72].map((x, i) => (
        <group position-x={x} key={x} rotation-z={i ? -0.039 : 0.032}>
          <Block size={[0.135, 0.64 - i * 0.028, 0.17]} color={i === 1 ? '#a6714e' : '#bd885a'} position-y={0.31} radius={0.062} />
          <Strand color="#855437" points={[[0.024, 0.10, 0.086], [0.015, 0.37, 0.087], [0.026, 0.52, 0.081]]}
            radii={[0.001, 0.009, 0.001]} castShadow={false} steps={9} sides={6} />
          <Lump size={[0.015, 0.015, 0.009]} color="#603d2d" position={[0.005, 0.424, 0.089]} castShadow={false} smoothSurface />
        </group>
      ))}
    </group>
  )
}

const rustedIron = '#465966'
const glass = new MeshStandardMaterial({
  color: '#ffcc66',
  emissive: '#ff9e35',
  emissiveIntensity: 1.04,
  roughness: 0.44,
})
const glow = new MeshStandardMaterial({
  color: '#ffebaa',
  emissive: '#ffbf4f',
  emissiveIntensity: 1.55,
  roughness: 0.5,
})

function Lamp({ position, turn = 0 }: { position: Point; turn?: number }) {
  return (
    <group position={position} rotation-y={turn}>
      <Contact size={[0.86, 0.69]} position={[0, 0.012, 0]} />
      <Block size={[0.48, 0.12, 0.45]} color="#67717a" radius={0.055} position-y={0.058} />
      <mesh position-y={0.206} material={clay(rustedIron)} castShadow receiveShadow>
        <cylinderGeometry args={[0.142, 0.173, 0.22, 12]} />
      </mesh>
      <Lump position-y={0.34} size={[0.135, 0.073, 0.135]} color="#4b606c" />
      <Strand points={[[0, 0.21, 0], [0, 0.61, 0], [0, 1.45, 0], [0.025, 1.96, 0], [0.22, 2.13, 0], [0.443, 2.04, 0], [0.465, 1.81, 0]]}
        radii={[0.111, 0.086, 0.072, 0.069, 0.074, 0.072, 0.058]} color={rustedIron} steps={30} />
      <group position={[0.463, 1.58, 0]}>
        <mesh material={glass} position-y={-0.011}>
          <cylinderGeometry args={[0.178, 0.105, 0.37, 4, 1]} />
        </mesh>
        <mesh material={glow} position={[0, -0.015, 0.122]} scale={[0.078, 0.13, 0.017]}>
          <sphereGeometry args={[1, 18, 12]} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) => (
          <group key={angle} rotation-y={angle}>
            <Strand color={rustedIron} points={[[0.175, 0.159, 0], [0.137, -0.025, 0], [0.103, -0.191, 0]]}
              radii={[0.020, 0.018, 0.019]} steps={7} sides={6} />
          </group>
        ))}
        <Lump color={rustedIron} position-y={-0.207} size={[0.146, 0.056, 0.146]} />
        <Lump color="#3e505c" position-y={-0.263} size={[0.070, 0.053, 0.069]} />
        <Lump color="#556b74" position-y={0.199} size={[0.221, 0.056, 0.220]} />
        <mesh position-y={0.263} material={clay(rustedIron)} castShadow>
          <coneGeometry args={[0.198, 0.155, 12]} />
        </mesh>
        <Lump color="#526975" position-y={0.339} size={[0.059, 0.047, 0.058]} />
        <pointLight name="garden-lamp-light" color="#ffa74c" intensity={2.4} distance={2.15} decay={2} position={[0, -0.23, 0.08]} />
      </group>
    </group>
  )
}

function Stone({ position, scale = 1, tint = '#a3917f' }: { position: Point; scale?: number; tint?: string }) {
  return (
    <group position={position} scale={scale}>
      <Lump size={[0.212, 0.107, 0.151]} color={tint} position-y={0.072} rotation={[0.1, 0.38, -0.14]} />
      <Lump size={[0.112, 0.059, 0.091]} color="#b6a28b" position={[-0.196, 0.041, 0.091]} variant={2} />
    </group>
  )
}

export const segmentLength = 4.20
const tileWidth = 1.53
const tileDepth = segmentLength / 3

export function GardenSegment({ z, seed }: { z: number; seed: number }) {
  const random = seeded(seed)
  return (
    <group position-z={z} name="garden-segment">
      {Array.from({ length: 15 }, (_, index) => {
        const col = index % 5
        const row = Math.floor(index / 5)
        const color = tileColors[Math.floor(random() * tileColors.length)]
        const x = (col - 2) * tileWidth + (random() - 0.5) * 0.032
        const tileZ = (row - 1) * tileDepth + (random() - 0.5) * 0.036
        const width = tileWidth - 0.026 - random() * 0.027
        const depth = tileDepth - 0.019 - random() * 0.028
        return <Block key={index} size={[width, 0.20, depth]} radius={0.065} irregular={0.012 + random() * 0.008} color={color} clippedTrack
          position={[x, 0.044 + random() * 0.019, tileZ]} rotation={[0, (random() - 0.5) * 0.022, (random() - 0.5) * 0.016]} />
      })}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block size={[0.83, 0.17, segmentLength - 0.012]} color={side < 0 ? '#9b985e' : '#a19b5d'} radius={0.082} position={[side * 4.24, 0.054, 0]} clippedTrack />
        </group>
      ))}
    </group>
  )
}

function MovingDecoration({ z, children }: { z: number; children: ReactNode }) {
  return <group name="garden-decoration" position-z={z}>{children}</group>
}

export function Garden() {
  return (
    <group name="miniature-garden">
      <Block size={[9.36, 0.38, 12.7]} color="#b7805c" radius={0.155} position={[0, -0.179, 0]} />
      <Block size={[9.22, 0.105, 12.56]} color="#ba865f" radius={0.05} position={[0, -0.01, 0]} />
      {[-1, 1].map((end) => (
        <group key={end} position-z={end * 6.22}>
          <Block size={[7.66, 0.188, 0.246]} color="#c79675" radius={0.055} position-y={0.076} />
          {[-1, 1].map((side) => (
            <Block key={side} size={[0.86, 0.161, 0.28]} color={side < 0 ? '#9b985e' : '#a19b5d'} radius={0.060} position={[side * 4.24, 0.070, 0]} />
          ))}
        </group>
      ))}
      <Shrub position={[-4.24, ground, 5.93]} scale={0.67} flowers />
      <Shrub position={[4.23, ground, 5.91]} scale={0.58} flowers />
      {[-2, -1, 0, 1, 2].map((slot) => <GardenSegment key={slot} z={slot * segmentLength} seed={382 + slot * 189} />)}
      {[-1, 1].flatMap((side) => Array.from({ length: 9 }, (_, index) => (
        <MovingDecoration key={side * 10 + index} z={-7.1 + index * 1.72 + side * 0.36}>
          <Tuft position={[side * (3.88 + index % 3 * 0.18), 0.13, 0]} scale={0.5 + index % 3 * 0.12} />
        </MovingDecoration>
      )))}
      <MovingDecoration z={-2.78}>
        <Tree position={[-4.12, ground, 0]} scale={1.32} turn={0.3} />
      </MovingDecoration>
      <MovingDecoration z={-3.88}>
        <Tree position={[4.11, ground, 0]} scale={1.17} turn={-0.8} />
      </MovingDecoration>
      <MovingDecoration z={-5.03}>
        <Tree position={[-4.22, ground, 0]} scale={0.69} turn={1.4} />
      </MovingDecoration>
      <MovingDecoration z={-5.34}>
        <Tree position={[4.24, ground, 0]} scale={0.77} turn={0.6} />
      </MovingDecoration>
      <MovingDecoration z={2.27}>
        <Lamp position={[-4.20, ground, 0]} turn={-0.28} />
      </MovingDecoration>
      <MovingDecoration z={-1.95}>
        <Lamp position={[4.27, ground, 0]} turn={2.72} />
      </MovingDecoration>
      <MovingDecoration z={4.32}>
        <Fence position={[-4.39, ground, 0]} rotation={1.57} scale={1.03} />
      </MovingDecoration>
      <MovingDecoration z={2.52}>
        <Fence position={[4.38, ground, 0]} rotation={1.57} scale={1.03} />
      </MovingDecoration>
      <MovingDecoration z={-4.62}>
        <Fence position={[4.33, ground, 0]} scale={0.87} />
      </MovingDecoration>
      <MovingDecoration z={-4.52}>
        <Fence position={[-4.25, ground, 0]} scale={0.75} />
      </MovingDecoration>
      <MovingDecoration z={5.67}>
        <Shrub position={[-4.20, ground, 0]} scale={1.22} flowers />
      </MovingDecoration>
      <MovingDecoration z={5.67}>
        <Shrub position={[4.13, ground, 0]} scale={1.07} flowers />
      </MovingDecoration>
      <MovingDecoration z={0.75}>
        <Shrub position={[-4.19, ground, 0]} scale={1} flowers />
      </MovingDecoration>
      <MovingDecoration z={0.07}>
        <Shrub position={[4.17, ground, 0]} scale={0.91} flowers />
      </MovingDecoration>
      <MovingDecoration z={-3.96}>
        <Shrub position={[-3.96, ground, 0]} scale={0.69} />
      </MovingDecoration>
      <MovingDecoration z={-2.75}>
        <Shrub position={[4.18, ground, 0]} scale={0.76} />
      </MovingDecoration>
      <MovingDecoration z={3.73}>
        <Daisy position={[-3.95, ground, 0]} scale={1.07} />
      </MovingDecoration>
      <MovingDecoration z={3.96}>
        <Daisy position={[-3.76, ground, 0]} scale={0.72} />
      </MovingDecoration>
      <MovingDecoration z={3.85}>
        <Daisy position={[4.36, ground, 0]} scale={0.89} />
      </MovingDecoration>
      <MovingDecoration z={-4.26}>
        <Daisy position={[3.91, ground, 0]} scale={0.67} />
      </MovingDecoration>
      <MovingDecoration z={-1.27}>
        <Daisy position={[-4.37, ground, 0]} scale={0.74} />
      </MovingDecoration>
      <MovingDecoration z={5.07}>
        <Stone position={[3.62, ground, 0]} scale={1.08} />
      </MovingDecoration>
      <MovingDecoration z={4.74}>
        <Stone position={[-3.60, ground, 0]} scale={0.71} />
      </MovingDecoration>
      <MovingDecoration z={-0.72}>
        <Stone position={[3.54, ground, 0]} scale={0.84} />
      </MovingDecoration>
      <MovingDecoration z={-3.71}>
        <Stone position={[-3.64, ground, 0]} scale={0.64} />
      </MovingDecoration>
    </group>
  )
}

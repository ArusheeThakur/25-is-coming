import { ExtrudeGeometry, MeshStandardMaterial, Shape } from 'three'
import type { ReactNode } from 'react'
import { Vortex } from './chase/Crisis'
import { Block, Contact, Lump, Plaque, Strand, clay, palette as p, seeded, type Point } from './clay'
import { Daisy, Shrub } from './Garden'

export const briefcaseHandle: Point = [0, 1.36, 0.005]

export function Briefcase() {
  return (
    <group>
      <group name="briefcase-handle" position={briefcaseHandle} />
      <Block size={[1.93, 1.10, 0.64]} color="#4c6378" radius={0.17} position-y={0.58} />
      <Block size={[1.87, 0.77, 0.18]} color="#5c7891" radius={0.085} position={[0, 0.745, 0.34]} />
      <Block size={[1.70, 0.024, 0.019]} color="#7890a2" radius={0.009} position={[0, 0.454, 0.431]} />
      <Strand color="#9d533b" points={[[-0.39, 1.095, 0], [-0.35, 1.31, 0.002], [-0.18, 1.36, 0.002], [0.15, 1.36, 0.002], [0.36, 1.29, 0.002], [0.39, 1.10, 0.002]]}
        radii={[0.072, 0.093, 0.087, 0.087, 0.093, 0.072]} />
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.58}>
          <Block size={[0.265, 0.12, 0.24]} color="#d7a356" radius={0.046} position={[-side * 0.17, 1.09, 0.004]} />
          <Block size={[0.188, 0.35, 0.10]} color="#a95b43" radius={0.047} position={[0, 0.403, 0.396]} />
          <Block size={[0.219, 0.183, 0.077]} color="#dda853" radius={0.033} position={[0, 0.373, 0.457]} />
          <Block size={[0.106, 0.078, 0.045]} color="#79503e" radius={0.018} position={[0, 0.373, 0.497]} />
          <Block size={[0.022, 0.104, 0.024]} color="#ebbf70" radius={0.009} position={[0, 0.385, 0.524]} />
        </group>
      ))}
      <Plaque width={1.45} height={0.34} label="CAREER" position={[0, 0.785, 0.438]} />
    </group>
  )
}

function Career() {
  return (
    <group name="obstacle-career">
      <group name="career-shadow">
        <Contact position={[0, 0.007, 0]} size={[2.72, 1.47]} opacity={0.69} />
      </group>
      <group name="career-ground-case" rotation-z={-0.048}>
        <Briefcase />
      </group>
      <group position={[-0.89, 0.11, 0.45]} rotation-y={-0.22}>
        <Block size={[0.65, 0.119, 0.43]} color="#aa5d48" radius={0.036} />
        <Block size={[0.55, 0.073, 0.438]} color="#debf97" radius={0.014} position-x={0.052} />
        <Block size={[0.58, 0.111, 0.39]} color="#818858" radius={0.032} position={[0.04, 0.105, 0.011]} rotation-y={0.25} />
        <Block size={[0.483, 0.070, 0.396]} color="#dfc8a3" radius={0.013} position={[0.079, 0.110, 0.016]} rotation-y={0.25} />
      </group>
    </group>
  )
}

function Paper({ position, rotation, color, marked = false, name }: {
  position: Point
  rotation?: Point
  color: string
  marked?: boolean
  name?: string
}) {
  return (
    <group position={position} rotation={rotation} name={name}>
      <Block size={[1.26, 0.04, 0.87]} color={color} radius={0.019} />
      {marked && [0, 1, 2, 3].map((i) => (
        <Block key={i} size={[0.77 - i % 2 * 0.22, 0.005, 0.016]} color="#b99b77" radius={0.002} position={[-0.11 - (i % 2) * 0.11, 0.022, -0.21 + i * 0.104]} castShadow={false} />
      ))}
    </group>
  )
}

function JobMarket() {
  const random = seeded(3816)
  const colors = ['#d7dfd1', '#eddec2', '#e6b9a7', '#f1dec0']
  return (
    <group name="obstacle-job-market">
      <Block size={[1.53, 0.13, 0.99]} color="#758b7c" radius={0.055} position-y={0.073} />
      {Array.from({ length: 10 }, (_, i) => (
        <Paper key={i} name={i >= 8 ? 'paper-flight-' + i : undefined} color={colors[i % colors.length]}
          position={[(random() - 0.5) * 0.19, 0.157 + i * 0.052, (random() - 0.5) * 0.10]}
          rotation={[0, (random() - 0.5) * 0.38, (random() - 0.5) * 0.075]} marked={i >= 8} />
      ))}
      <group name="paper-flight-letter" position={[-0.36, 0.74, 0.08]} rotation={[0.51, -0.18, 0.19]}>
        <Block size={[0.79, 0.49, 0.067]} color="#eccab0" radius={0.031} />
        <Strand color="#bc8f71" points={[[-0.35, 0.17, 0.04], [0, -0.05, 0.043], [0.35, 0.17, 0.04]]} radii={[0.009, 0.014, 0.009]} steps={10} castShadow={false} />
        <Block size={[0.17, 0.14, 0.033]} color="#b65f51" radius={0.035} position={[0.01, -0.08, 0.049]} rotation-z={0.12} />
        <Plaque label="REJECTED" width={0.45} height={0.13} position={[0.09, 0.11, 0.049]} rotation={[0, 0, -0.18]} ink="#a6483b" />
      </group>
      <Plaque width={1.58} height={0.36} label="JOB MARKET" position={[0, 0.42, 0.56]} rotation={[-0.14, 0, 0.037]} />
    </group>
  )
}

function Taxes() {
  const random = seeded(7750)
  const paper = ['#ecd7b6', '#f2dfc0', '#e6cba6', '#f5e5ca']
  return (
    <group name="obstacle-taxes">
      {Array.from({ length: 15 }, (_, i) => (
        <Paper key={i} name={i > 11 ? 'paper-flight-' + (i - 12) : undefined} color={paper[i % 4]} position={[(random() - 0.5) * 0.20, 0.041 + i * 0.044, (random() - 0.5) * 0.13]}
          rotation={[(random() - 0.5) * 0.055, (random() - 0.5) * 0.29, (random() - 0.5) * 0.059]} marked={i === 14} />
      ))}
      <group name="paper-flight-3" position={[-0.35, 0.76, -0.20]} rotation={[0.025, -0.33, 0.075]}>
        <Paper color="#f3e3c4" marked position={[0, 0, 0]} />
      </group>
      <group position={[-0.075, 0.49, 0.602]} rotation={[-0.11, 0.035, 0.055]}>
        <Plaque width={1.23} height={0.37} label="TAXES" />
      </group>
      <group position={[0.70, 0.12, 0.485]} rotation={[0.13, -0.17, -0.12]}>
        <Block size={[0.62, 0.17, 0.80]} color="#50697b" radius={0.08} />
        <Block size={[0.485, 0.022, 0.19]} color="#354d4e" position={[0, 0.087, -0.238]} radius={0.010} />
        <Block size={[0.427, 0.023, 0.135]} color="#aeb77f" position={[0, 0.098, -0.24]} radius={0.010} />
        {[0, 1, 2].map((row) => [0, 1, 2, 3].map((col) => (
          <Block key={row * 4 + col} size={[0.093, 0.041, 0.071]} radius={0.020}
            color={col === 3 ? '#cf8360' : row === 0 ? '#e2d2b3' : '#acbbc1'} position={[(col - 1.5) * 0.121, 0.093, -0.065 + row * 0.122]} />
        )))}
      </group>
    </group>
  )
}

const gable = new Shape()
gable.moveTo(-0.79, 0)
gable.lineTo(-0.79, 0.13)
gable.quadraticCurveTo(-0.79, 0.17, -0.74, 0.21)
gable.lineTo(-0.06, 0.77)
gable.quadraticCurveTo(0, 0.82, 0.067, 0.76)
gable.lineTo(0.75, 0.20)
gable.quadraticCurveTo(0.79, 0.17, 0.79, 0.12)
gable.lineTo(0.79, 0)
gable.closePath()
const gableGeometry = new ExtrudeGeometry(gable, {
  steps: 1, curveSegments: 8, bevelThickness: 0.043, bevelSize: 0.039, bevelSegments: 3, depth: 1,
})
const windowLight = new MeshStandardMaterial({ color: '#ffd27c', emissive: '#ffb746', emissiveIntensity: 0.50, roughness: 0.69 })

function Window({ position }: { position: Point }) {
  return (
    <group position={position}>
      <Block size={[0.60, 0.49, 0.09]} color="#b98b60" radius={0.067} />
      <mesh material={windowLight} position-z={0.047}>
        <boxGeometry args={[0.47, 0.365, 0.026]} />
      </mesh>
      <Block size={[0.043, 0.41, 0.043]} color="#bd8a58" position-z={0.071} radius={0.018} />
      <Block size={[0.49, 0.045, 0.043]} color="#bd8a58" position-z={0.071} radius={0.016} />
      <Block size={[0.65, 0.069, 0.16]} color="#e3bf91" position={[0, -0.238, 0.043]} radius={0.030} />
    </group>
  )
}

function Rent() {
  const roofColors = ['#b65e43', '#ca7855', '#bd6b4b', '#a9523f', '#cc795c']
  return (
    <group name="obstacle-rent">
      <Block size={[1.58, 1.10, 1.13]} color="#e4cbaa" radius={0.085} position-y={0.56} />
      <mesh geometry={gableGeometry} material={clay('#e3c4a0')} position={[0, 0.96, -0.50]} castShadow receiveShadow dispose={null} />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.466, 1.41, 0]} rotation-z={-side * 0.687}>
          <Block size={[1.18, 0.103, 1.55]} color="#a7533d" radius={0.043} />
          {Array.from({ length: 15 }, (_, i) => {
            const row = Math.floor(i / 5)
            const col = i % 5
            return <Block key={i} size={[0.412, 0.121, 0.302]} color={roofColors[(i * 3 + (side > 0 ? 2 : 0)) % 5]}
              position={[(row - 1) * 0.373, 0.058 + (side * (row - 1) + 1) * 0.014, (col - 2) * 0.302]} radius={0.055} rotation-y={i % 2 ? 0.022 : -0.016} />
          })}
          <Block size={[1.204, 0.107, 0.119]} color="#aa543b" position={[0, 0.023, 0.756]} radius={0.046} />
        </group>
      ))}
      <Strand color="#b96749" points={[[0, 1.815, -0.767], [0, 1.824, -0.32], [0, 1.824, 0.31], [0, 1.815, 0.786]]} radii={[0.031, 0.078, 0.078, 0.035]} />
      <group position={[-0.41, 1.50, -0.34]}>
        <Block size={[0.259, 0.50, 0.267]} color="#c9a582" radius={0.036} />
        <Block size={[0.348, 0.091, 0.350]} color="#bd7053" position-y={0.248} radius={0.039} />
        <Block size={[0.166, 0.014, 0.167]} color="#754937" position-y={0.296} radius={0.006} />
      </group>
      <Window position={[0.29, 0.78, 0.56]} />
      <group position={[-0.32, 0.35, 0.585]}>
        <Block size={[0.46, 0.64, 0.102]} color="#91603d" radius={0.078} />
        {[-1, 0, 1].map((board) => (
          <Block key={board} size={[0.129, 0.571, 0.04]} color={board === 0 ? '#b47f51' : '#a87046'} radius={0.039} position={[board * 0.132, -0.006, 0.048]} />
        ))}
        <Lump size={[0.031, 0.033, 0.030]} color="#e0aa52" position={[0.11, -0.013, 0.078]} />
      </group>
      <Block size={[0.46, 0.10, 0.23]} color="#cfad8c" radius={0.039} position={[-0.31, 0.045, 0.68]} />
      <Shrub position={[-0.79, 0, 0.37]} scale={0.57} />
      <Shrub position={[0.76, 0, 0.34]} scale={0.67} />
      <Daisy position={[-0.68, 0.15, 0.66]} scale={0.66} />
      <group position={[0.33, 0.36, 0.83]} rotation={[-0.06, -0.13, 0.055]}>
        <Block size={[0.095, 0.57, 0.086]} color={p.wood} radius={0.026} position={[0.024, -0.13, -0.056]} />
        <Plaque width={1.19} height={0.37} label="RENT" />
      </group>
    </group>
  )
}

function Marriage() {
  return (
    <group name="obstacle-marriage">
      <Block name="marriage-stand" size={[1.40, 0.19, 0.96]} color="#a87964" radius={0.09} position-y={0.105} />
      <group name="marriage-hoop" position={[0, 0.69, 0]} rotation={[0.015, -0.16, -0.09]}>
        <mesh material={clay('#d5a150')} castShadow receiveShadow>
          <torusGeometry args={[0.545, 0.090, 14, 45]} />
        </mesh>
        <mesh position-y={0.716} material={clay('#c5ddd8', 0.004)} castShadow>
          <octahedronGeometry args={[0.257, 0]} />
        </mesh>
        {[-1, 1].map((side) => (
          <Strand key={side} color="#d8aa61" points={[[side * 0.12, 0.53, 0.04], [side * 0.205, 0.65, 0.055], [side * 0.168, 0.775, 0.032]]} radii={[0.031, 0.036, 0.017]} />
        ))}
      </group>
      <group name="marriage-ground-label" position={[-0.92, 0, 0.53]} scale={0.78}>
        <Block size={[0.084, 0.30, 0.085]} color="#a87964" radius={0.026} position-y={0.15} />
        <Plaque label="MARRIAGE" width={1.43} height={0.33} position={[0, 0.25, 0.07]} />
      </group>
    </group>
  )
}

function Responsibilities() {
  const boxes = [
    { position: [0.08, 0.28, 0] as Point, size: [1.57, 0.55, 0.82] as Point, turn: 0.02, color: '#b78754' },
    { position: [-0.23, 0.746, 0.06] as Point, size: [1.15, 0.41, 0.75] as Point, turn: -0.14, color: '#c29763' },
    { position: [0.13, 1.112, 0.029] as Point, size: [0.83, 0.33, 0.62] as Point, turn: 0.19, color: '#b48757' },
  ]
  return (
    <group name="obstacle-responsibilities">
      {boxes.map(({ position, size: [w, h, d], turn, color }, index) => (
        <group key={position[1]} name={index > 0 ? 'responsibility-box-' + index : undefined} position={position} rotation-y={turn}>
          <Block size={[w, h, d]} color={color} radius={0.070} />
          <Block size={[0.15, 0.024, d * 0.98]} color="#deb583" radius={0.011} position-y={h / 2} />
          <Block size={[0.15, 0.106, 0.022]} color="#deb583" radius={0.010} position={[0, h / 2 - 0.054, d / 2]} />
          <Block size={[w * 0.23, 0.085, 0.02]} color="#ecd0a4" radius={0.009} position={[w * -0.30, -h * 0.20, d / 2]} />
        </group>
      ))}
      <Plaque label="RESPONSIBILITIES" width={1.84} height={0.32} position={[0.09, 0.38, 0.494]} />
    </group>
  )
}

function ExistentialCrisis() {
  return (
    <group name="obstacle-existential-crisis">
      <Block size={[1.66, 0.17, 1.01]} color="#8f746c" radius={0.081} position-y={0.105} />
      <Vortex />
      <Plaque label="EXISTENTIAL CRISIS" width={1.94} height={0.35} position={[0, 0.226, 0.495]} />
    </group>
  )
}

const obstacleModels = {
  career: Career,
  jobMarket: JobMarket,
  taxes: Taxes,
  rent: Rent,
  marriage: Marriage,
  responsibilities: Responsibilities,
  existentialCrisis: ExistentialCrisis,
}

export type ObstacleKind = keyof typeof obstacleModels

const contacts = {
  jobMarket: { position: [0, 0.008, 0] as Point, size: [1.95, 1.46] as [number, number] },
  taxes: { position: [0.13, 0.008, 0] as Point, size: [2.55, 1.67] as [number, number], opacity: 0.73 },
  rent: { position: [0, 0.007, 0.05] as Point, size: [2.76, 1.95] as [number, number], opacity: 0.66 },
  marriage: { position: [0, 0.008, 0] as Point, size: [1.85, 1.18] as [number, number] },
  responsibilities: { position: [0, 0.009, 0] as Point, size: [2, 1.4] as [number, number] },
  existentialCrisis: { position: [0, 0.008, 0] as Point, size: [2.4, 1.60] as [number, number] },
}

export function Obstacle({ kind, position, yaw = 0, scale = 1, body, legs, suffix = '' }: {
  kind: ObstacleKind
  position: Point
  yaw?: number
  scale?: number
  body?: ReactNode
  legs?: ReactNode
  suffix?: string
}) {
  const Model = obstacleModels[kind]
  return (
    <group position={position} rotation-y={yaw} scale={scale} name={'obstacle-root-' + kind + suffix}>
      {kind !== 'career' && <group name="mini-contact"><Contact {...contacts[kind]} /></group>}
      <group name="army-body"><Model />{body}</group>
      {legs}
    </group>
  )
}

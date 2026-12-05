import { Block, Lump, Plaque, Strand, clay, palette as p, type Point } from './clay'
import { ExtrudeGeometry, Shape } from 'three'

const fleece = '#e9d2ad'
const rib = '#d8bd96'
const thread = '#a8a3a0'
const hairShades = ['#543427', '#644234', '#4b2d24']
const blazer = '#555164'
const lapel = '#6d687a'
const shirt = '#fff4e6'

export const formalFabric: Record<string, string> = {
  [fleece]: blazer, [rib]: shirt, [p.denim]: '#4b4b5b', [p.denimLight]: '#585767', [thread]: '#737181',
}

const lapelShape = new Shape()
lapelShape.moveTo(0.051, -0.128)
lapelShape.lineTo(0.106, 0.178)
lapelShape.quadraticCurveTo(0.122, 0.249, 0.218, 0.259)
lapelShape.lineTo(0.258, 0.139)
lapelShape.lineTo(0.190, 0.105)
lapelShape.lineTo(0.218, 0.071)
lapelShape.closePath()
const lapelGeometry = new ExtrudeGeometry(lapelShape, { depth: 0.017, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.011, bevelSegments: 2, steps: 1 })

function OfficeJacket() {
  return (
    <group name="runner-office-jacket" visible={false}>
      <Block size={[0.69, 0.72, 0.48]} position={[0, -0.042, 0]} color={blazer} radius={0.16} />
      <Block size={[0.26, 0.52, 0.10]} position={[0, 0.017, 0.212]} color={shirt} radius={0.047} />
      <Block size={[0.23, 0.12, 0.20]} position={[0, 0.301, 0.061]} color={shirt} radius={0.045} />
      {[-1, 1].map((side) => (
        <group key={side} scale-x={side}>
          <mesh geometry={lapelGeometry} material={clay(lapel)} position={[0, 0, 0.247]} castShadow receiveShadow dispose={null} />
          <Block size={[0.125, 0.024, 0.046]} position={[0.237, -0.12, 0.234]} color="#777184" radius={0.011} />
        </group>
      ))}
      <Block size={[0.071, 0.235, 0.025]} position={[0, 0.106, 0.273]} color="#a65548" radius={0.020} />
      <Lump size={[0.030, 0.030, 0.014]} position={[0.034, -0.211, 0.259]} color="#b69573" smoothSurface />
      <Lump size={[0.027, 0.027, 0.014]} position={[0.035, -0.296, 0.236]} color="#b69573" smoothSurface />
    </group>
  )
}

function Hair() {
  const locks: Point[][] = [
    [[-0.22, 0.24, -0.22], [-0.45, 0.17, -0.36], [-0.69, 0.28, -0.50], [-0.81, 0.20, -0.65], [-0.77, 0.14, -0.74]],
    [[-0.33, 0.10, -0.16], [-0.53, -0.03, -0.29], [-0.72, 0.05, -0.49], [-0.95, 0.10, -0.56], [-1.04, 0.00, -0.67]],
    [[-0.34, -0.04, -0.04], [-0.55, -0.19, -0.23], [-0.74, -0.12, -0.37], [-0.90, -0.22, -0.49], [-0.99, -0.19, -0.60]],
    [[-0.29, -0.21, -0.12], [-0.44, -0.35, -0.23], [-0.64, -0.34, -0.38], [-0.81, -0.42, -0.48], [-0.91, -0.35, -0.62]],
    [[-0.15, -0.24, -0.29], [-0.32, -0.47, -0.36], [-0.57, -0.46, -0.44], [-0.72, -0.52, -0.61], [-0.66, -0.54, -0.67]],
    [[0.22, 0.24, -0.23], [0.45, 0.09, -0.29], [0.49, -0.17, -0.35], [0.36, -0.34, -0.46], [0.42, -0.49, -0.52]],
    [[0.28, 0.09, -0.1], [0.43, -0.09, -0.12], [0.47, -0.36, -0.23], [0.31, -0.44, -0.39], [0.27, -0.52, -0.50]],
    [[0.20, -0.09, -0.26], [0.27, -0.31, -0.37], [0.17, -0.41, -0.51], [-0.03, -0.51, -0.62], [-0.04, -0.49, -0.74]],
  ]
  const fringe: Point[][] = [
    [[0.09, 0.40, 0.20], [0.00, 0.40, 0.30], [-0.13, 0.31, 0.41], [-0.31, 0.24, 0.35], [-0.43, 0.10, 0.25]],
    [[0.06, 0.44, 0.14], [-0.11, 0.43, 0.25], [-0.25, 0.34, 0.32], [-0.39, 0.22, 0.28], [-0.47, 0.09, 0.19]],
    [[0.10, 0.40, 0.20], [0.25, 0.38, 0.26], [0.33, 0.29, 0.30], [0.40, 0.18, 0.27], [0.49, 0.14, 0.20]],
  ]
  return (
    <group name="runner-hair">
      <Lump color={p.hair} size={[0.493, 0.498, 0.384]} position={[0, 0.053, -0.108]} />
      {locks.map((points, index) => (
        <group key={index} name={'runner-hair-lock-' + index}>
          <Strand points={points} radii={[0.06, 0.106, 0.098, 0.064, 0.004]} color={hairShades[index % 3]} steps={22} />
          {[-1, 1].map((side) => (
            <Strand
              key={side}
              points={points.map(([x, y, z], i): Point => [x, y + side * 0.037, z + [0.043, 0.098, 0.09, 0.057, 0.003][i]])}
              radii={[0.001, 0.009, 0.008, 0.005, 0.001]}
              color={side < 0 ? '#704938' : '#462a22'}
              castShadow={false}
            />
          ))}
        </group>
      ))}
      {fringe.map((points, index) => (
        <group key={index}>
          <Strand points={points} radii={[0.037, 0.10, 0.105, 0.088, 0.003]} color={hairShades[index]} />
          {[-1, 1].map((side) => (
            <Strand key={side} points={points.map(([x, y, z], i): Point => [x, y + side * 0.030, z + [0.025, 0.089, 0.093, 0.075, 0.001][i]])}
              radii={[0.002, 0.009, 0.009, 0.008, 0.002]} color={side === 1 ? '#795443' : '#493026'} castShadow={false} />
          ))}
        </group>
      ))}
    </group>
  )
}

function Headphones() {
  const band: Point[] = [[-0.45, -0.03, 0.06], [-0.50, 0.23, 0.04], [-0.31, 0.46, 0.02], [-0.03, 0.55, 0.012], [0.29, 0.47, 0.015], [0.46, 0.24, 0.04], [0.47, -0.04, 0.06]]
  return (
    <group name="runner-headphones">
      <Strand points={band} radii={[0.035, 0.043, 0.041, 0.039, 0.041, 0.043, 0.035]} color={p.ivory} steps={26} />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.465, -0.043, 0.073]} rotation-y={side * -0.28}>
          <Lump color={rib} size={[0.104, 0.174, 0.142]} />
          <Lump color={p.ivory} size={[0.079, 0.151, 0.118]} position-x={side * 0.054} />
          <Lump color="#dfc8a2" size={[0.045, 0.102, 0.079]} position-x={side * 0.116} />
          <Lump color="#f1ddbb" size={[0.024, 0.078, 0.058]} position-x={side * 0.148} />
        </group>
      ))}
    </group>
  )
}

function Face() {
  return (
    <group name="runner-expression">
      <Lump size={[0.443, 0.465, 0.366]} color={p.skin} position={[0, -0.012, 0.065]} smoothSurface />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Lump size={[0.090, 0.123, 0.087]} color={p.skin} position={[side * 0.425, -0.106, 0.069]} smoothSurface />
          <Lump size={[0.100, 0.066, 0.018]} color={p.blush} position={[side * 0.268, -0.132, 0.326]} rotation-y={side * 0.58} smoothSurface />
          <group name={'runner-eye-' + side} position={[side * 0.144, 0.036, 0.409]}>
            <Lump size={[0.065, 0.087, 0.022]} color={p.ivory} rotation-y={side * 0.15} smoothSurface />
            <Lump size={[0.049, 0.069, 0.030]} color="#39241e" position={[-side * 0.005 + 0.008, 0, 0.02]} rotation-y={side * 0.15} smoothSurface />
            <Lump size={[0.016, 0.020, 0.007]} color="#fff4dd" position={[-side * 0.005 - 0.003, 0.026, 0.048]} smoothSurface />
          </group>
          <group name={'runner-brow-' + side} position={[side * 0.162, 0.146, 0.4]}>
            <Strand points={[[-side * 0.065, 0.018, 0.002], [0, 0, 0], [side * 0.063, -0.036, -0.025]]} radii={[0.004, 0.025, 0.005]} color={p.hair} />
          </group>
          <Strand points={[[side * 0.181, 0.094, 0.426], [side * 0.207, 0.112, 0.410], [side * 0.222, 0.1, 0.398]]} radii={[0.009, 0.010, 0.002]} color={p.dark} />
          <mesh position={[side * 0.398, -0.225, 0.15]} rotation-y={side * 0.3} material={clay(p.gold)}>
            <torusGeometry args={[0.051, 0.012, 8, 20]} />
          </mesh>
        </group>
      ))}
      <Lump size={[0.062, 0.041, 0.045]} color="#e68e65" position={[0, -0.054, 0.434]} smoothSurface />
      <group name="runner-mouth" position={[0.023, -0.20, 0.389]}>
        <Lump size={[0.100, 0.107, 0.031]} color="#b85f49" rotation-z={-0.20} smoothSurface />
        <Lump size={[0.078, 0.085, 0.016]} color="#5b261e" position={[0.001, -0.003, 0.027]} rotation-z={-0.20} smoothSurface />
        <Lump size={[0.051, 0.025, 0.014]} color="#eb987e" position={[0.013, -0.046, 0.040]} rotation-z={0.1} smoothSurface />
        <Lump size={[0.043, 0.016, 0.015]} color={p.ivory} position={[-0.013, 0.053, 0.036]} rotation-z={-0.20} smoothSurface />
      </group>
      <group name="runner-grimace" visible={false} position={[0.021, -0.201, 0.417]}>
        <Strand points={[[-0.083, -0.013, -0.013], [-0.036, 0.007, 0.003], [0.020, 0.013, 0.003], [0.083, -0.009, -0.008]]} radii={[0.006, 0.017, 0.019, 0.005]} color="#66372d" />
      </group>
    </group>
  )
}

function Backpack() {
  return (
    <group name="runner-backpack" position={[0, -0.035, -0.28]} rotation-z={-0.12}>
      <Block size={[0.56, 0.60, 0.31]} position-y={0.02} color={p.maroon} radius={0.14} />
      <Block size={[0.44, 0.30, 0.12]} position={[0, -0.081, -0.167]} color="#aa5946" radius={0.055} />
      <Strand points={[[-0.18, 0.04, -0.213], [-0.08, 0.075, -0.227], [0.10, 0.073, -0.227], [0.19, 0.025, -0.207]]} radii={[0.003, 0.012, 0.012, 0.003]} color="#613229" />
      <Block size={[0.047, 0.077, 0.035]} position={[-0.13, 0.034, -0.243]} color={p.gold} radius={0.016} />
      {[-1, 1].map((side) => (
        <Strand key={side} points={[[side * 0.17, 0.21, -0.03], [side * 0.24, 0.27, 0.25], [side * 0.24, 0.125, 0.48], [side * 0.21, -0.08, 0.53], [side * 0.22, -0.20, 0.31]]}
          radii={[0.025, 0.052, 0.047, 0.044, 0.028]} color="#9d4d3e" />
      ))}
    </group>
  )
}

function Sleeve({ side }: { side: number }) {
  const reaching = side < 0
  const elbow: Point = reaching ? [-0.16, -0.15, 0.20] : [0.21, -0.18, -0.26]
  const wrist: Point = reaching ? [0.02, 0.18, 0.23] : [0.12, 0.11, -0.13]
  return (
    <group name={'runner-shoulder-' + side} position={[side * 0.29, 0.13, 0.035]}>
      <Strand points={[[0.005 * side, 0.025, 0], [elbow[0] * 0.5, elbow[1] * 0.4, elbow[2] * 0.35], elbow]} radii={[0.08, 0.148, 0.131]} color={fleece} />
      <group name={'runner-elbow-' + side} position={elbow}>
        <Lump size={[0.132, 0.133, 0.133]} color={fleece} />
        <Strand points={[[0, 0, 0], [wrist[0] * 0.6, wrist[1] * 0.55, wrist[2] * 0.53], wrist]} radii={[0.132, 0.132, 0.097]} color={fleece} />
        <group name={'runner-hand-' + side} position={wrist} rotation-y={side * 0.27}>
          <Lump size={[0.107, 0.105, 0.061]} color={rib} rotation-x={-0.46} />
          {[-0.073, -0.045, -0.016, 0.016, 0.047, 0.073].map((x) => (
            <Lump key={x} position={[x, Math.sqrt(0.0102 - x * x) * 0.76, 0.020]} size={[0.012, 0.022, 0.041]} color={p.ivory} castShadow={false} />
          ))}
          <Lump size={[0.103, 0.095, 0.088]} color={p.skin} position={[0.015 * side, 0.043, reaching ? 0.067 : -0.055]} smoothSurface />
          {[0, 1, 2].map((finger) => (
            <Lump key={finger} size={[0.029, 0.039, 0.037]} color={p.skin} position={[(finger - 1) * 0.040 + 0.016 * side, 0.089 - finger * 0.012, reaching ? 0.115 : -0.096]} smoothSurface />
          ))}
          <Lump size={[0.047, 0.064, 0.046]} color="#f0b082" rotation-z={side * -0.47} position={[-0.064 * side, 0.053, reaching ? 0.122 : -0.093]} smoothSurface />
        </group>
      </group>
    </group>
  )
}

function Sneaker({ forward }: { forward: boolean }) {
  return (
    <group rotation-x={forward ? -0.31 : 0.92} name="runner-sneaker">
      <Block size={[0.240, 0.098, 0.363]} color="#d7b893" radius={0.047} position={[0, -0.068, 0.085]} />
      <Block size={[0.239, 0.074, 0.365]} color="#fff0db" radius={0.036} position={[0, -0.034, 0.086]} />
      <Lump size={[0.113, 0.105, 0.170]} position={[0, 0.008, 0.083]} color={p.ivory} />
      <Lump size={[0.110, 0.058, 0.088]} position={[0, -0.011, 0.169]} color="#f9ecdc" />
      {[0, 1, 2, 3].map((i) => (
        <Strand key={i} points={[[-0.064, 0.075 - i * 0.008, 0.035 + i * 0.03], [0, 0.093 - i * 0.009, 0.049 + i * 0.03], [0.061, 0.074 - i * 0.008, 0.065 + i * 0.03]]}
          radii={[0.003, 0.009, 0.003]} color="#fff6e6" castShadow={false} />
      ))}
    </group>
  )
}

function JeansLeg({ side }: { side: number }) {
  const forward = side > 0
  const knee: Point = forward ? [0.11, -0.15, 0.45] : [-0.14, -0.34, -0.32]
  const ankle: Point = forward ? [0.092, -0.29, 0.28] : [-0.08, 0.10, -0.36]
  return (
    <group name={'runner-hip-' + side} position={[side * 0.157, 0.86, 0.035]}>
      <Lump size={[0.170, 0.163, 0.168]} color={p.denim} />
      <Strand points={[[0, 0.03, -0.095], [knee[0] * 0.3, knee[1] * 0.59, knee[2] * 0.42], knee]} radii={[0.105, 0.165, 0.141]} color={p.denim} />
      <Strand points={[[side * 0.151, -0.016, 0], [knee[0] * 0.3 + side * 0.149, knee[1] * 0.59, knee[2] * 0.42], [knee[0] + side * 0.137, knee[1], knee[2]]]}
        radii={[0.005, 0.010, 0.006]} color={thread} castShadow={false} />
      <group name={'runner-knee-' + side} position={knee}>
        <Lump size={[0.143, 0.148, 0.145]} color={p.denim} />
        <Strand points={[[0, 0, 0], [ankle[0] * 0.4, ankle[1] * 0.53, ankle[2] * 0.55], ankle]} radii={[0.135, 0.129, 0.103]} color={p.denim} />
        <Lump size={[0.115, 0.084, 0.117]} color={p.denimLight} position={[ankle[0], ankle[1] + (forward ? 0.024 : -0.021), ankle[2]]} rotation-x={forward ? -0.37 : 0.67} />
        <group name={'runner-ankle-' + side} position={[ankle[0], ankle[1] - 0.062, ankle[2] + 0.02]}>
          <Sneaker forward={forward} />
        </group>
      </group>
    </group>
  )
}

export function Runner({ position }: { position: Point }) {
  return (
    <group name="runner" position={position} rotation-y={0.27}>
      <JeansLeg side={-1} />
      <JeansLeg side={1} />
      <group name="runner-torso" position={[0, 1.12, 0.072]} rotation-x={0.16} rotation-z={-0.09}>
        <group name="runner-casual-knit">
        <Lump size={[0.344, 0.348, 0.254]} color={fleece} />
        <Lump size={[0.296, 0.087, 0.226]} color={rib} position-y={-0.254} />
        {Array.from({ length: 11 }, (_, i) => {
          const x = (i - 5) * 0.044
          return <Lump key={i} size={[0.011, 0.066, 0.023]} position={[x, -0.245, 0.216 * Math.sqrt(1 - (x / 0.29) ** 2)]} color={fleece} castShadow={false} />
        })}
        {[-0.15, -0.08, 0, 0.08, 0.15].map((x) => (
          <Strand key={x} points={[[x * 0.73, 0.221, 0.176], [x, 0.10, 0.227], [x, -0.059, 0.239], [x * 0.89, -0.179, 0.197]]}
            radii={[0.002, 0.011, 0.011, 0.002]} color="#f1dec0" castShadow={false} />
        ))}
        <Lump size={[0.136, 0.107, 0.116]} color={rib} position={[0, 0.297, 0.043]} />
        </group>
        <OfficeJacket />
        <Lump size={[0.100, 0.120, 0.090]} color={p.skin} position={[0, 0.360, 0.054]} smoothSurface />
        <Backpack />
        <Sleeve side={-1} />
        <Sleeve side={1} />
        <group name="runner-head" position={[0.03, 0.713, 0.102]} rotation={[-0.22, -0.34, 0.06]} scale={[1.07, 1, 1.05]}>
          <Hair />
          <Face />
          <Headphones />
        </group>
      </group>
      <group name="runner-plaque" position={[-0.20, 2.57, -0.085]} rotation={[-0.075, -0.22, 0.13]}>
        <Block size={[0.042, 0.40, 0.044]} color={p.wood} position={[0.20, -0.21, -0.019]} radius={0.019} />
        <Plaque label="2002" width={1.16} height={0.51} ink="#874631" />
      </group>
      <group position={[0.43, 2.12, 0.05]} rotation-y={-0.22} name="runner-sweat">
        <Strand color="#92b5c3" points={[[0.05, 0.17, 0.06], [0.14, 0.30, 0.05], [0.18, 0.38, 0.045]]} radii={[0.004, 0.039, 0.006]} />
        <Strand color="#a6c4cb" points={[[0.11, 0.09, 0.08], [0.24, 0.15, 0.07], [0.32, 0.17, 0.06]]} radii={[0.003, 0.039, 0.004]} />
      </group>
    </group>
  )
}

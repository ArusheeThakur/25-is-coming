import { ExtrudeGeometry, Shape } from 'three'
import { Block, Lump, Strand, clay, palette as p, type Point } from './clay'

function makeNumerals() {
  const two = new Shape()
  two.moveTo(-2.04, 2.20)
  two.bezierCurveTo(-1.99, 2.61, -1.56, 2.94, -1.00, 2.92)
  two.bezierCurveTo(-0.48, 2.91, -0.12, 2.66, -0.09, 2.22)
  two.bezierCurveTo(-0.04, 1.84, -0.33, 1.48, -0.72, 1.12)
  two.bezierCurveTo(-0.89, 0.97, -0.99, 0.89, -1.14, 0.72)
  two.quadraticCurveTo(-0.88, 0.76, -0.45, 0.76)
  two.bezierCurveTo(-0.21, 0.76, -0.12, 0.65, -0.15, 0.43)
  two.bezierCurveTo(-0.14, 0.19, -0.28, 0.11, -0.50, 0.12)
  two.bezierCurveTo(-0.93, 0.10, -1.43, 0.12, -1.90, 0.12)
  two.bezierCurveTo(-2.13, 0.12, -2.15, 0.26, -2.12, 0.46)
  two.bezierCurveTo(-2.07, 0.97, -1.48, 1.33, -1.08, 1.74)
  two.bezierCurveTo(-0.76, 2.08, -0.73, 2.30, -0.96, 2.38)
  two.bezierCurveTo(-1.17, 2.44, -1.27, 2.29, -1.32, 2.10)
  two.bezierCurveTo(-1.38, 1.89, -1.59, 1.81, -1.80, 1.87)
  two.bezierCurveTo(-1.99, 1.90, -2.08, 2.00, -2.04, 2.20)

  const five = new Shape()
  five.moveTo(0.34, 2.85)
  five.bezierCurveTo(0.70, 2.91, 1.37, 2.93, 1.93, 2.88)
  five.bezierCurveTo(2.12, 2.86, 2.15, 2.76, 2.12, 2.51)
  five.bezierCurveTo(2.10, 2.30, 2.00, 2.24, 1.78, 2.24)
  five.lineTo(1.05, 2.22)
  five.quadraticCurveTo(0.91, 2.22, 0.92, 1.96)
  five.bezierCurveTo(1.14, 2.05, 1.47, 2.03, 1.74, 1.92)
  five.bezierCurveTo(2.13, 1.74, 2.30, 1.40, 2.24, 0.99)
  five.bezierCurveTo(2.19, 0.38, 1.80, 0.07, 1.20, 0.06)
  five.bezierCurveTo(0.80, 0.04, 0.44, 0.16, 0.20, 0.37)
  five.bezierCurveTo(0.06, 0.52, 0.14, 0.71, 0.29, 0.84)
  five.bezierCurveTo(0.46, 0.95, 0.61, 0.89, 0.75, 0.79)
  five.bezierCurveTo(1.00, 0.61, 1.38, 0.64, 1.49, 0.88)
  five.bezierCurveTo(1.61, 1.13, 1.43, 1.34, 1.20, 1.40)
  five.bezierCurveTo(0.98, 1.44, 0.83, 1.38, 0.68, 1.28)
  five.bezierCurveTo(0.49, 1.17, 0.28, 1.21, 0.20, 1.38)
  five.bezierCurveTo(0.10, 1.54, 0.15, 1.85, 0.18, 2.10)
  five.lineTo(0.23, 2.62)
  five.quadraticCurveTo(0.25, 2.80, 0.34, 2.85)

  return [two, five].map((shape) => new ExtrudeGeometry(shape, {
    depth: 0.58,
    bevelEnabled: true,
    bevelThickness: 0.145,
    bevelSize: 0.132,
    bevelSegments: 6,
    curveSegments: 24,
  }))
}

const numerals = makeNumerals()

function Horn({ side }: { side: number }) {
  const points: Point[] = [[0, 0, 0], [0.005 * side, 0.17, 0.035], [0.058 * side, 0.37, 0.041], [0.14 * side, 0.54, 0.025], [0.11 * side, 0.68, 0.01]]
  return (
    <group position={[side * 1.38, 2.83, 0.22]} rotation-z={side * -0.22} name={'monster-horn-' + side}>
      <Strand points={points} radii={[0.155, 0.184, 0.136, 0.076, 0.004]} color={p.ivory} steps={26} sides={14} />
      <Strand points={[[-0.127, 0.161, 0.092], [0, 0.138, 0.197], [0.133, 0.175, 0.117]]} radii={[0.002, 0.010, 0.002]} color="#d5b688" castShadow={false} />
      <Strand points={[[-0.082 + side * 0.07, 0.310, 0.10], [side * 0.07, 0.288, 0.171], [0.094 + side * 0.07, 0.324, 0.119]]} radii={[0.002, 0.009, 0.002]} color="#d5b688" castShadow={false} />
    </group>
  )
}

function Expression() {
  return (
    <group name="monster-expression">
      {[-1, 1].map((side) => (
        <group position={[side * 0.49 + 0.06, 2.30, 0.50]} rotation-y={side * 0.12} key={side} name={'monster-eye-' + side}>
          <Lump size={[0.307, 0.317, 0.169]} color={p.ivory} smoothSurface />
          <Lump size={[0.125, 0.148, 0.076]} color="#573426" position={[-side * 0.067 + 0.045, -0.044, 0.142]} smoothSurface />
          <Lump size={[0.089, 0.107, 0.042]} color="#2e201d" position={[-side * 0.067 + 0.050, -0.045, 0.186]} smoothSurface />
          <Lump size={[0.034, 0.032, 0.012]} color="#fff0d8" position={[-side * 0.067 + 0.022, 0.012, 0.217]} smoothSurface />
          <Strand name={'monster-brow-' + side} points={[[side * 0.30, 0.285, 0.072], [side * 0.23, 0.25, 0.157], [side * 0.04, 0.163, 0.182], [-side * 0.20, 0.085, 0.155]]}
            radii={[0.033, 0.103, 0.107, 0.025]} color="#592e24" />
        </group>
      ))}
      <group position={[0.103, 1.53, 0.47]} rotation={[0.02, -0.10, -0.07]} name="monster-mouth">
        <Lump size={[0.527, 0.487, 0.231]} color="#ae4935" />
        <Lump size={[0.464, 0.423, 0.105]} color="#56271e" position-z={0.16} smoothSurface />
        <Lump size={[0.294, 0.145, 0.063]} color="#bc5a48" position={[0.03, -0.218, 0.241]} smoothSurface />
        <Lump size={[0.158, 0.076, 0.038]} color="#cf6c55" position={[-0.084, -0.171, 0.264]} smoothSurface />
        {[-1, 1].map((side) => (
          <group key={side}>
            <Strand points={[[side * 0.25, 0.293, 0.23], [side * 0.23, 0.231, 0.277], [side * 0.24, 0.098, 0.269]]}
              radii={[0.074, 0.087, 0.003]} color={p.ivory} />
            <Strand points={[[side * 0.24, -0.29, 0.23], [side * 0.23, -0.231, 0.271], [side * 0.255, -0.135, 0.253]]}
              radii={[0.059, 0.064, 0.003]} color={p.ivory} />
          </group>
        ))}
        <Lump size={[0.113, 0.065, 0.037]} color={p.ivory} position={[0.009, 0.303, 0.226]} smoothSurface />
      </group>
    </group>
  )
}

function Arm({ side }: { side: number }) {
  const raised = side < 0
  const elbow: Point = [side * 0.54, raised ? 0.19 : -0.03, 0.02]
  const wrist: Point = [side * 0.31, raised ? 0.12 : -0.20, 0.52]
  return (
    <group position={[side * 1.88, raised ? 2.0 : 1.83, 0.06]} name={'monster-shoulder-' + side}>
      <Strand color={p.red} points={[[0, 0, 0], [side * 0.28, 0.20, -0.071], elbow]} radii={[0.13, 0.263, 0.236]} />
      <group position={elbow} name={'monster-elbow-' + side}>
        <Lump color={p.red} size={[0.245, 0.222, 0.244]} />
        <Strand color={p.red} points={[[0, 0, 0], [side * 0.23, wrist[1] * 0.25, 0.22], wrist]} radii={[0.235, 0.228, 0.195]} />
        <group position={wrist} rotation={[raised ? -0.38 : -0.13, side * 0.28, side * -0.22]} name={'monster-hand-' + side}>
          <Lump color={p.redLight} size={[0.331, 0.292, 0.247]} />
          {[0, 1, 2, 3].map((finger) => {
            const x = (finger - 1.55) * 0.171
            const length = [0.20, 0.31, 0.30, 0.22][finger]
            return <Strand key={finger} color={finger % 2 === 0 ? p.redLight : '#bd513d'} points={[[x, 0.12, 0.067], [x * 1.28, length, 0.133], [x * 1.39, length * 0.76, 0.332], [x * 1.30, length * 0.27, 0.366]]} radii={[0.079, 0.108, 0.108, 0.011]} />
          })}
          <Strand color="#c15844" points={[[side * -0.21, -0.094, 0.057], [side * -0.32, -0.035, 0.187], [side * -0.29, 0.023, 0.31]]} radii={[0.065, 0.125, 0.008]} />
        </group>
      </group>
    </group>
  )
}

function MonsterLeg({ side }: { side: number }) {
  const lifted = side < 0
  const knee: Point = [side * 0.085, -0.37, lifted ? 0.38 : -0.23]
  const ankle: Point = [side * 0.07, -0.35, lifted ? 0.23 : -0.08]
  return (
    <group position={[side * 0.99, 1.23, 0.025]} name={'monster-hip-' + side}>
      <Strand color={p.red} points={[[0, 0.16, -0.09], [0, -0.13, knee[2] * 0.30], knee]} radii={[0.20, 0.36, 0.285]} />
      <group position={knee} name={'monster-knee-' + side}>
        <Lump color={p.red} size={[0.29, 0.285, 0.29]} />
        <Strand color={p.red} points={[[0, 0, 0], [ankle[0] * 0.5, -0.20, ankle[2] * 0.5], ankle]} radii={[0.27, 0.26, 0.22]} />
        <group position={ankle} rotation={[lifted ? -0.55 : 0.16, side * 0.13, side * 0.12]} name={'monster-foot-' + side}>
          <Lump size={[0.371, 0.297, 0.494]} color={p.red} position={[0, -0.061, 0.147]} />
          <Block size={[0.684, 0.132, 0.847]} color="#8e3e2d" position={[0, -0.239, 0.149]} radius={0.063} />
          {[-1, 0, 1].map((toe) => (
            <Lump key={toe} size={[0.129, 0.143, 0.163]} color={p.redLight} position={[toe * 0.197, -0.066, 0.42 - Math.abs(toe) * 0.061]} />
          ))}
          {lifted && [0, 1, 2, 3].map((i) => (
            <Block key={i} size={[0.48, 0.018, 0.034]} color="#a54f38" position={[0, -0.302, -0.065 + i * 0.122]} radius={0.008} />
          ))}
        </group>
      </group>
    </group>
  )
}

export function Monster({ position }: { position: Point }) {
  return (
    <group position={position} scale={1.27} rotation-y={-0.09} name="monster">
      <MonsterLeg side={-1} />
      <MonsterLeg side={1} />
      <group position={[0, 1.14, 0]} rotation={[0.017, 0.02, -0.035]} name="monster-body">
        {numerals.map((geometry, i) => (
          <mesh key={i} name={i === 0 ? 'monster-numeral-two' : 'monster-numeral-five'} geometry={geometry} material={clay(i === 0 ? '#be5945' : '#bf5944', 0.095)}
            position-z={-0.203} castShadow receiveShadow dispose={null} />
        ))}
        <Arm side={-1} />
        <Arm side={1} />
        <Horn side={-1} />
        <Horn side={1} />
        <Expression />
        <group position={[2.36, 2.92, 0.14]}>
          <Strand points={[[0, 0.02, 0], [0.085, 0.24, 0], [0.125, 0.42, 0]]} radii={[0.015, 0.079, 0.035]} color={p.gold} />
          <Strand points={[[0.16, -0.12, 0], [0.38, 0.01, 0], [0.53, 0.095, 0]]} radii={[0.014, 0.074, 0.032]} color="#f1b24d" />
          <Strand points={[[0.24, -0.32, 0], [0.44, -0.30, 0], [0.57, -0.312, 0]]} radii={[0.013, 0.060, 0.029]} color="#edac47" />
        </group>
      </group>
    </group>
  )
}

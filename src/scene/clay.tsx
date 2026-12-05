import type { ThreeElements } from '@react-three/fiber'
import {
  CanvasTexture,
  CatmullRomCurve3,
  MeshStandardMaterial,
  Plane,
  PlaneGeometry,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BufferAttribute, BufferGeometry } from 'three'

export type Point = [number, number, number]
type MeshProps = Omit<ThreeElements['mesh'], 'geometry' | 'material'>

export const palette = {
  ivory: '#f5e5c9',
  paper: '#f6e4c8',
  hair: '#503126',
  skin: '#ecaa79',
  blush: '#df765d',
  red: '#b74835',
  redLight: '#c35b46',
  maroon: '#8d3e32',
  denim: '#557895',
  denimLight: '#7796ad',
  dark: '#42271f',
  wood: '#9d6946',
  gold: '#eaa649',
  sage: '#858951',
} as const

export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function canvasContext(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D is unavailable')
  return context
}

function clayGrain() {
  const size = 256
  const context = canvasContext(size, size)
  const colorContext = canvasContext(size, size)
  const pixels = context.createImageData(size, size)
  const colorPixels = colorContext.createImageData(size, size)
  const random = seeded(39)
  const layers = [8, 19, 46, 87].map((scale) => ({
    scale, cells: Float32Array.from({ length: scale * scale }, random),
  }))
  const noise = (x: number, y: number, { scale, cells }: typeof layers[number]) => {
    const sx = x / size * scale
    const sy = y / size * scale
    const ix = Math.floor(sx)
    const iy = Math.floor(sy)
    const tx = (sx - ix) ** 2 * (3 - 2 * (sx - ix))
    const ty = (sy - iy) ** 2 * (3 - 2 * (sy - iy))
    const at = (dx: number, dy: number) => cells[(ix + dx) % scale + ((iy + dy) % scale) * scale]
    const a = at(0, 0) * (1 - tx) + at(1, 0) * tx
    const b = at(0, 1) * (1 - tx) + at(1, 1) * tx
    return a * (1 - ty) + b * ty
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (x + y * size) * 4
      const [coarse, medium, fine, pores] = layers.map((layer) => noise(x, y, layer))
      const pit = Math.max(0, 0.36 - pores)
      const value = 96 + coarse * 44 + medium * 60 + fine * 55 - pit * 118 + random() * 11
      pixels.data.set([value, value, value, 255], index)
      const stain = 224 + coarse * 15 + medium * 8 + fine * 7 - pit * 42
      colorPixels.data.set([stain, stain, stain, 255], index)
    }
  }
  context.putImageData(pixels, 0, 0)
  colorContext.putImageData(colorPixels, 0, 0)
  const bump = new CanvasTexture(context.canvas)
  const surface = new CanvasTexture(colorContext.canvas)
  surface.colorSpace = SRGBColorSpace
  for (const texture of [bump, surface]) {
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.anisotropy = 4
  }
  return { bump, surface }
}

const grain = clayGrain()
const materials = new Map<string, MeshStandardMaterial>()
export const gardenEdge = 6.22
const trackEdge = gardenEdge - 0.045
const gardenClip = [new Plane(new Vector3(0, 0, 1), trackEdge), new Plane(new Vector3(0, 0, -1), trackEdge)]

export function clay(color: string, grainScale = 0.045) {
  const key = color + '/' + grainScale
  let material = materials.get(key)
  if (!material) {
    material = new MeshStandardMaterial({
      color,
      roughness: 0.88,
      map: grainScale > 0.015 ? grain.surface : null,
      bumpMap: grain.bump,
      bumpScale: grainScale,
    })
    materials.set(key, material)
  }
  return material
}

function trackClay(color: string) {
  const key = color + '/track'
  let material = materials.get(key)
  if (!material) {
    material = clay(color).clone()
    material.clippingPlanes = gardenClip
    material.clipShadows = true
    materials.set(key, material)
  }
  return material
}

const boxes = new Map<string, RoundedBoxGeometry>()

function roundedBox(size: Point, radius = 0.08, irregular = 0) {
  const key = [...size, radius, irregular].join('/')
  let geometry = boxes.get(key)
  if (!geometry) {
    geometry = new RoundedBoxGeometry(...size, 3, radius)
    if (irregular) {
      const vertices = geometry.attributes.position
      for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i)
        const y = vertices.getY(i)
        const z = vertices.getZ(i)
        vertices.setXYZ(i,
          x + irregular * Math.sin(z * 11 + x * 3),
          y + irregular * 0.47 * Math.cos(z * 11 - x * 7),
          z + irregular * Math.sin(x * 13 - z * 4),
        )
      }
    }
    boxes.set(key, geometry)
  }
  return geometry
}

function sculptBlob(variant: number) {
  const geometry = new SphereGeometry(1, 24, 18)
  const vertices = geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    const y = vertices.getY(i)
    const z = vertices.getZ(i)
    const offset = 1 + 0.028 * Math.sin(x * 8 + y * 5 + variant) * Math.cos(z * 8 - x * 4)
      + 0.018 * Math.sin(y * 10 - z * 4 + variant * 2)
    vertices.setXYZ(i, x * offset, y * offset, z * offset)
  }
  geometry.computeVertexNormals()
  return geometry
}

const blobs = [sculptBlob(1), sculptBlob(3), sculptBlob(5)]
const smooth = new SphereGeometry(1, 24, 18)

export function Lump({ size, color, smoothSurface = false, variant = 0, ...props }: MeshProps & {
  size: Point
  color: string
  smoothSurface?: boolean
  variant?: number
}) {
  return (
    <mesh
      castShadow
      receiveShadow
      {...props}
      geometry={smoothSurface ? smooth : blobs[variant % blobs.length]}
      material={clay(color, smoothSurface ? 0.007 : undefined)}
      scale={size}
      dispose={null}
    />
  )
}

export function Block({ size, color, radius, irregular, clippedTrack = false, ...props }: MeshProps & {
  size: Point
  color: string
  radius?: number
  irregular?: number
  clippedTrack?: boolean
}) {
  return (
    <mesh
      castShadow
      receiveShadow
      {...props}
      material={clippedTrack ? trackClay(color) : clay(color)}
      geometry={roundedBox(size, radius, irregular)}
      dispose={null}
    />
  )
}

function sculptTube(points: Point[], radii: number[], steps: number, sides: number) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)))
  const frames = curve.computeFrenetFrames(steps, false)
  const vertices: number[] = []
  const indices: number[] = []
  const uv: number[] = []
  const point = new Vector3()
  for (let ring = 0; ring <= steps; ring++) {
    const distance = ring / steps
    const t = curve.getUtoTmapping(distance, distance * curve.getLength())
    const radiusIndex = t * (radii.length - 1)
    const from = Math.floor(radiusIndex)
    const radius = radii[from] + ((radii[from + 1] ?? radii[from]) - radii[from]) * (radiusIndex - from)
    curve.getPointAt(distance, point)
    const normal = frames.normals[ring]
    const binormal = frames.binormals[ring]
    for (let side = 0; side <= sides; side++) {
      const angle = side / sides * Math.PI * 2
      const a = Math.cos(angle) * radius
      const b = Math.sin(angle) * radius
      vertices.push(point.x + normal.x * a + binormal.x * b, point.y + normal.y * a + binormal.y * b, point.z + normal.z * a + binormal.z * b)
      uv.push(side / sides, distance)
      if (ring > 0 && side > 0) {
        const corner = ring * (sides + 1) + side
        const previous = corner - sides - 1
        indices.push(previous - 1, previous, corner - 1, previous, corner, corner - 1)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  // Average the UV seam normals so broad highlights wrap smoothly around the clay.
  const normals = geometry.attributes.normal
  for (let ring = 0; ring <= steps; ring++) {
    const first = ring * (sides + 1)
    const last = first + sides
    point.set(normals.getX(first) + normals.getX(last), normals.getY(first) + normals.getY(last), normals.getZ(first) + normals.getZ(last)).normalize()
    normals.setXYZ(first, point.x, point.y, point.z)
    normals.setXYZ(last, point.x, point.y, point.z)
  }
  return geometry
}

export function Strand({ points, radii, color, steps = 18, sides = 10, ...props }: MeshProps & {
  points: Point[]
  radii: number[]
  color: string
  steps?: number
  sides?: number
}) {
  return (
    <mesh
      castShadow
      receiveShadow
      {...props}
      geometry={sculptTube(points, radii, steps, sides)}
      material={clay(color)}
    />
  )
}

const plaqueTextures = new Map<string, CanvasTexture>()

function plaqueTexture(label: string, width: number, height: number, foreground: string) {
  const key = [label, width, height, foreground].join('/')
  let texture = plaqueTextures.get(key)
  if (texture) return texture

  const ratio = width / height
  const context = canvasContext(Math.round(230 * ratio), 230)
  const { width: w, height: h } = context.canvas
  context.strokeStyle = '#b98b64'
  context.lineWidth = 4
  context.setLineDash([10, 7])
  context.beginPath()
  context.roundRect(12, 12, w - 24, h - 24, 23)
  context.stroke()
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  const family = '"Arial Rounded MT Bold", "Trebuchet MS", sans-serif'
  const maxFont = 140
  context.font = '900 ' + maxFont + 'px ' + family
  const measured = context.measureText(label).width
  const font = Math.min(maxFont, Math.floor(maxFont * (w - 62) / measured))
  context.font = '900 ' + font + 'px ' + family
  context.lineJoin = 'round'
  context.lineWidth = 8
  context.strokeStyle = '#7e4832'
  context.strokeText(label, w / 2, h / 2 + 6)
  context.fillStyle = foreground
  context.fillText(label, w / 2, h / 2 + 1)
  texture = new CanvasTexture(context.canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  plaqueTextures.set(key, texture)
  return texture
}

export function Plaque({ label, width, height, position, rotation, ink = palette.dark }: {
  label: string
  width: number
  height: number
  position?: Point
  rotation?: Point
  ink?: string
}) {
  const depth = Math.min(0.11, height * 0.24)
  return (
    <group position={position} rotation={rotation}>
      <Block size={[width, height, depth]} color={palette.paper} radius={depth * 0.47} />
      <mesh position-z={depth / 2 + 0.003}>
        <planeGeometry args={[width * 0.94, height * 0.89]} />
        <meshStandardMaterial
          map={plaqueTexture(label, width, height, ink)}
          transparent
          roughness={0.85}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>
    </group>
  )
}

const shadowContext = canvasContext(128, 128)
const fade = shadowContext.createRadialGradient(64, 64, 3, 64, 64, 63)
fade.addColorStop(0, 'rgba(62, 38, 22, .82)')
fade.addColorStop(0.38, 'rgba(62, 38, 22, .55)')
fade.addColorStop(0.7, 'rgba(62, 38, 22, .20)')
fade.addColorStop(1, 'rgba(62, 38, 22, 0)')
shadowContext.fillStyle = fade
shadowContext.fillRect(0, 0, 128, 128)
const shadow = new CanvasTexture(shadowContext.canvas)
shadow.colorSpace = SRGBColorSpace
const shadowPlane = new PlaneGeometry()

export function Contact({ position, size, opacity = 0.55 }: {
  position: Point
  size: [number, number]
  opacity?: number
}) {
  return (
    <mesh geometry={shadowPlane} position={position} rotation-x={-Math.PI / 2} scale={[...size, 1]} renderOrder={2}>
      <meshBasicMaterial map={shadow} opacity={opacity} transparent depthWrite={false} />
    </mesh>
  )
}

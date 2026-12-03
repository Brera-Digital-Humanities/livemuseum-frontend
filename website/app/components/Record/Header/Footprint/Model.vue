<template>
  <div ref="canvas" class="footprint" />
</template>

<script setup lang="ts">
import type { Material, Object3D } from 'three'
import type { Coords, Footprint } from '#shared/types/footprint'

import { until, useElementSize } from '@vueuse/core'
import { AmbientLight, Box3, BufferGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LineBasicMaterial, LineLoop, Mesh, MeshPhongMaterial, OrthographicCamera, Path, Scene, Shape, Vector3, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

type Point = [number, number]
interface Building {
  rings: {
    outers: Point[][]
    inners: Point[][]
  }
  properties: Record<string, string>
  center: Point
}

const props = defineProps<{
  footprint: Footprint
  scroll: number
  color?: string | number
  camera?: [number, number, number]
  zoom?: number
  rotate?: boolean
}>()

const canvas = useTemplateRef<HTMLDivElement>('canvas')
const { width, height } = useElementSize(canvas)

const withControls = false

let scene: Scene
let camera: OrthographicCamera
let renderer: WebGLRenderer
let controls: OrbitControls | undefined

const footprintMaterial = new MeshPhongMaterial({
  color: props.color ?? 0xF5AECD,
  side: DoubleSide,
  transparent: true,
  opacity: 0,
})

const toPoints = (geometry: Coords[]) => geometry.map((p): Point => [p.lon, p.lat])

const parseFootprint = (el: Footprint): Building => {
  const rings: Building['rings'] = { outers: [], inners: [] }

  if (el.type === 'way') {
    rings.outers.push(toPoints(el.geometry))
  }
  else {
    el.members.forEach((member) => {
      const coords = toPoints(member.geometry)
      if (member.role === 'outer')
        rings.outers.push(coords)
      if (member.role === 'inner')
        rings.inners.push(coords)
    })
  }
  return {
    rings,
    properties: el.tags,
    center: [el.location.lon, el.location.lat],
  }
}

const createShapeContour = (shape: Shape, color = 0xE35B97) => {
  const group = new Group()
  const material = new LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0,
    depthTest: false,
  })

  const addLine = (points: ReturnType<Shape['getPoints']>) => {
    const line = new LineLoop(new BufferGeometry().setFromPoints(points), material)
    line.rotation.x = -Math.PI / 2
    group.add(line)
  }
  addLine(shape.getPoints())
  shape.holes.forEach(hole => addLine(hole.getPoints()))
  return group
}

const makeShapes = ({ rings, center }: Building) => {
  const scale = 100000 // Increased scale for better precision

  // Helper to convert lat/lon to local XY
  const project = ([lon, lat]: Point): Point => [
    (lon - center[0]) * scale,
    (lat - center[1]) * scale,
  ]

  const trace = (path: Path, coords: Point[]) => {
    coords.forEach((coord, i) => {
      const [x, y] = project(coord)
      if (i === 0)
        path.moveTo(x, y)
      else path.lineTo(x, y)
    })
  }

  // 1. Create the main shapes from outer rings
  return rings.outers.map((outerCoords) => {
    const shape = new Shape()
    trace(shape, outerCoords)

    // 2. Add holes from inner rings
    rings.inners.forEach((innerCoords) => {
      const holePath = new Path()
      trace(holePath, innerCoords)
      shape.holes.push(holePath)
    })
    return shape
  })
}

const traceContours = (shapes: Shape[]) => shapes.map(shape => createShapeContour(shape, 0xE35B97))

const extrudeBuilding = ({ properties }: Building, shapes: Shape[]) => {
  const levels = Number.parseFloat(properties['building:levels'] ?? '')
  const height = Number.parseFloat(properties.height ?? '') || levels * 3 || 10

  return shapes.map((shape) => {
    const geometry = new ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
    })

    const mesh = new Mesh(geometry, footprintMaterial)
    mesh.rotation.x = -Math.PI / 2 // Lay flat
    return mesh
  })
}

function setupScene() {
  scene = new Scene()
  // camera = new PerspectiveCamera(30, width.value / height.value, 0.1, 1000)

  // Also the ortographic camera looks cool
  camera = new OrthographicCamera(width.value / -2, width.value / 2, height.value / 2, height.value / -2, 1, 1000)
  camera.zoom = props.zoom ?? 15

  renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width.value, height.value)
  canvas.value!.appendChild(renderer.domElement)

  if (withControls)
    controls = new OrbitControls(camera, renderer.domElement)

  // Add lighting
  const light = new DirectionalLight(0xECE2D7, 2)
  light.position.set(0, 100, 0)

  const light2 = new DirectionalLight(0xC94982, 2)
  light2.position.set(50, 50, 0)

  scene.add(light, light2, new AmbientLight(0xF0F0F0, 1.5), new AmbientLight(0xC94982, 1))

  camera.position.set(...(props.camera ?? [75, 75, 75]))
  camera.updateProjectionMatrix()
  camera.lookAt(0, 0, 0)

  controls?.update()
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

const Easing = {
  linear: (t: number) => t,
  easeOutQuad: (t: number) => t * (2 - t),
  easeInOutQuad: (t: number) => t < 0.5
    ? 2 * t * t
    : -1 + (4 - 2 * t) * t,
}

const mapAndClamp = (x: number, minIn: number, maxIn: number, minOut: number, maxOut: number, easingFn = Easing.linear) => {
  const normalized = (x - minIn) / (maxIn - minIn)
  const clampedProgress = clamp(normalized, 0, 1)
  const easedProgress = easingFn(clampedProgress)
  return minOut + (easedProgress * (maxOut - minOut))
}

const hasMaterial = (obj: Object3D): obj is Object3D & { material: Material } => 'material' in obj

let animationFrameId: number | undefined

onMounted(async () => {
  const buildingData = parseFootprint(props.footprint)

  const shapes = makeShapes(buildingData)

  const meshes = extrudeBuilding(buildingData, shapes)
  const contours = traceContours(shapes)

  await nextTick()

  if (!canvas.value)
    return

  if (width.value === 0 || height.value === 0)
    await until(() => width.value > 0 && height.value > 0).toBe(true)

  setupScene()

  watch([width, height], ([w, h]) => {
    if (!renderer || !camera || w === 0 || h === 0)
      return
    renderer.setSize(w, h)
    camera.left = w / -2
    camera.right = w / 2
    camera.top = h / 2
    camera.bottom = h / -2
    camera.updateProjectionMatrix()
  })

  const group = new Group()
  group.add(...meshes, ...contours)

  const center = new Vector3()
  new Box3().setFromObject(group).getCenter(center)
  group.children.forEach(mesh => mesh.position.sub(center))

  scene.add(group)
  renderer.render(scene, camera)

  function animate() {
    if (props.rotate)
      animationFrameId = requestAnimationFrame(animate)

    group.rotation.y += mapAndClamp(props.scroll, 0.5, 1, 0.005, 0.000375, Easing.easeOutQuad)

    group.scale.x = mapAndClamp(props.scroll, 0, 0.25, 0.8, 1)
    group.scale.z = mapAndClamp(props.scroll, 0, 0.25, 0.8, 1)
    group.scale.y = mapAndClamp(props.scroll, 0.25, 0.75, 0, 1, Easing.easeInOutQuad)

    const opacity = mapAndClamp(props.scroll, 0.25, 0.50, 0, 1)
    group.traverse((obj) => {
      if (hasMaterial(obj))
        obj.material.opacity = opacity
    })

    renderer.render(scene, camera)
    controls?.update()
  }
  animate()
})

onBeforeUnmount(() => {
  if (animationFrameId !== undefined)
    cancelAnimationFrame(animationFrameId)

  controls?.dispose()
  renderer?.dispose()
})
</script>

<style>
.footprint {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
</style>

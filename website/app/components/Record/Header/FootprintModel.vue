<template>
  <div ref="canvas" class="footprint" />
</template>

<script lang="ts">

</script>

<script setup lang="ts">
import { until, useElementSize } from '@vueuse/core'
import { AmbientLight, Box3, BufferGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LineBasicMaterial, LineLoop, Mesh, MeshPhongMaterial, Path, PerspectiveCamera, Scene, Shape, Vector3, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export interface Coords {
  lat: number
  lon: number
}

export interface Footprint {
  id: number
  bounds: {
    minlat: number
    minlon: number
    maxlat: number
    maxlon: number
  }
  type: 'way' | 'relation'
  geometry?: Coords[]
  members: Array<{
    type: string
    role: 'inner' | 'outer'
    geometry: Coords[]
  }>
  tags: { [key: string]: string }
}

const props = defineProps<{
  footprint: Footprint
  scroll: number
}>()

const canvas = useTemplateRef<HTMLDivElement>('canvas')
const { width, height } = useElementSize(canvas)

const withControls = false

let scene, camera, renderer, controls

const footprintMaterial = new MeshPhongMaterial({ color: 0xF5AECD, side: DoubleSide, transparent: true, opacity: 0 })

const parseFootprint = (el: Footprint) => {
  const rings = { outers: [], inners: [] }

  if (el.type === 'way') {
    rings.outers.push(el.geometry.map(p => [p.lon, p.lat]))
  }
  else if (el.type === 'relation') {
    el.members.forEach((member) => {
      const coords = member.geometry.map(p => [p.lon, p.lat])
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

const createShapeContour = (shape, color = 0xFFFFFF) => {
  const group = new Group()
  const material = new LineBasicMaterial({ color, transparent: true, opacity: 0 })

  const outerPoints = shape.getPoints()
  const outerGeometry = new BufferGeometry().setFromPoints(outerPoints)

  const outerLine = new LineLoop(outerGeometry, material)
  outerLine.rotation.x = -Math.PI / 2
  group.add(outerLine)

  if (shape.holes && shape.holes.length > 0) {
    shape.holes.forEach((hole) => {
      const holePoints = hole.getPoints()
      const holeGeometry = new BufferGeometry().setFromPoints(holePoints)
      const holeLine = new LineLoop(holeGeometry, material)
      holeLine.rotation.x = -Math.PI / 2
      group.add(holeLine)
    })
  }
  return group
}

const makeShapes = (buildingData) => {
  if (!buildingData)
    return []
  const { rings, center } = buildingData
  const scale = 100000 // Increased scale for better precision

  // Helper to convert lat/lon to local XY
  const project = coord => [
    (coord[0] - center[0]) * scale,
    (coord[1] - center[1]) * scale,
  ]

  // 1. Create the main shapes from outer rings
  return rings.outers.map((outerCoords) => {
    const shape = new Shape()
    outerCoords.forEach((coord, i) => {
      const [x, y] = project(coord)
      if (i === 0)
        shape.moveTo(x, y)
      else shape.lineTo(x, y)
    })

    // 2. Add holes from inner rings
    rings.inners.forEach((innerCoords) => {
      const holePath = new Path()
      innerCoords.forEach((coord, i) => {
        const [x, y] = project(coord)
        if (i === 0)
          holePath.moveTo(x, y)
        else holePath.lineTo(x, y)
      })
      shape.holes.push(holePath)
    })
    return shape
  })
}

const traceContours = shapes => shapes.map(shape => createShapeContour(shape, 0xE35B97))

const extrudeBuilding = (buildingData, shapes) => {
  const { properties } = buildingData

  return shapes.map((shape) => {
    const height = Number.parseFloat(properties.height || properties['building:levels'] * 3 || 10)
    const geometry = new ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
    })

    const mesh = new Mesh(geometry, footprintMaterial)
    mesh.rotation.x = -Math.PI / 2 // Lay flat
    mesh.userData.isFootprint = true
    return mesh
  })
}

function setupScene() {
  scene = new Scene()
  camera = new PerspectiveCamera(30, width.value / height.value, 0.1, 1000)

  // Also the ortographic camera looks cool
  // camera = new OrthographicCamera(width.value / -2, width.value / 2, height.value / 2, height.value / -2, 1, 1000)
  // camera.zoom = 15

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

  camera.position.set(75, 75, 75)
  camera.updateProjectionMatrix()
  camera.lookAt(0, 0, 0)

  if (withControls)
    controls.update()
}

const clamp = (value, min, max) => Math.max(min, Math.min(value, max))

const Easing = {
  linear: t => t,
  easeInQuad: t => t * t,
  easeOutQuad: t => t * (2 - t),
  easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeOutCubic: t => (--t) * t * t + 1,
}

const mapAndClamp = (x, minIn, maxIn, minOut, maxOut, easingFn = Easing.linear) => {
  const normalized = (x - minIn) / (maxIn - minIn)
  const clampedProgress = clamp(normalized, 0, 1)
  const easedProgress = easingFn(clampedProgress)
  return minOut + (easedProgress * (maxOut - minOut))
}

let animationFrameId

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
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  })

  const group = new Group()

  for (const mesh of [...meshes, ...contours]) {
    group.add(mesh)
  }

  // 1. Calculate the bounding box of the group
  const box = new Box3().setFromObject(group)
  const center = new Vector3()
  box.getCenter(center)

  // 2. Offset every mesh inside the group by the negative center
  group.children.forEach((mesh) => {
    mesh.position.x -= center.x
    mesh.position.y -= center.y
    mesh.position.z -= center.z
  })

  scene.add(group)

  function animate() {
    animationFrameId = requestAnimationFrame(animate)
    group.rotation.y += mapAndClamp(props.scroll, 0.5, 1, 0.01, 0.00075, Easing.easeOutQuad)

    group.scale.x = mapAndClamp(props.scroll, 0, 0.25, 0.8, 1)
    group.scale.z = mapAndClamp(props.scroll, 0, 0.25, 0.8, 1)
    group.scale.y = mapAndClamp(props.scroll, 0.25, 0.75, 0.8, 1, Easing.easeInOutQuad)

    const opacity = mapAndClamp(props.scroll, 0.25, 0.50, 0, 1)
    group.traverse((obj) => {
      if (obj.material)
        obj.material.opacity = opacity
    })

    renderer.render(scene, camera)
    if (withControls)
      controls.update()
  }
  animate()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animationFrameId)
})
</script>

<style lang="postcss">
.footprint {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
</style>

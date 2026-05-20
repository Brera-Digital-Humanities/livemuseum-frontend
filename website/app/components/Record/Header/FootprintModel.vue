<template>
  <div ref="canvas" class="footprint" />
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import { AmbientLight, Box3, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshPhongMaterial, OrthographicCamera, Path, PerspectiveCamera, Scene, Shape, Vector3, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const props = defineProps<{
  footprint: Footprint
  location: Coords
}>()

const { setTheme } = useNavigationTheme()
setTheme('dark')

const canvas = ref<HTMLCanvasElement>()
const { width, height } = useElementSize(canvas)

const withControls = false
let scene, camera, renderer, controls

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

const extrudeBuilding = (buildingData) => {
  if (!buildingData)
    return []
  const { rings, properties, center } = buildingData
  const scale = 100000 // Increased scale for better precision

  // Helper to convert lat/lon to local XY
  const project = coord => [
    (coord[0] - center[0]) * scale,
    (coord[1] - center[1]) * scale,
  ]

  // 1. Create the main shapes from outer rings
  const meshes = rings.outers.map((outerCoords) => {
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

    // 3. Extrude
    const height = Number.parseFloat(properties.height || properties['building:levels'] * 3 || 10)
    const geometry = new ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
    })

    const material = new MeshPhongMaterial({ color: 0xF5AECD, side: DoubleSide })
    const mesh = new Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2 // Lay flat
    return mesh
  })

  return meshes
}

function setupScene() {
  scene = new Scene()
  camera = new PerspectiveCamera(30, width.value / height.value, 0.1, 1000)

  // Also the ortographic camera looks cool
  // camera = new OrthographicCamera(width.value / -2, width.value / 2, height.value / 2, height.value / -2, 1, 1000)
  // camera.zoom = 15

  renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width.value, height.value)
  canvas.value.appendChild(renderer.domElement)

  if (withControls)
    controls = new OrbitControls(camera, renderer.domElement)

  // Add lighting
  const light = new DirectionalLight(0xECE2D7, 1.9)
  light.position.set(0, 100, 0)

  const light2 = new DirectionalLight(0xC94982, 1.9)
  light2.position.set(50, 50, 0)

  scene.add(light, light2, new AmbientLight(0xF0F0F0, 1.4), new AmbientLight(0xC94982, 0.9))

  camera.position.set(75, 75, 75)
  camera.updateProjectionMatrix()
  camera.lookAt(0, 0, 0)

  if (withControls)
    controls.update()
}

let animationFrameId

onMounted(() => {
  const buildingData = parseFootprint(props.footprint)
  const meshes = extrudeBuilding(buildingData)

  setupScene()

  const group = new Group()
  for (const mesh of meshes) {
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
    group.rotation.y += 0.0005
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

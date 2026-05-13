<template>
  <canvas ref="canvas" />
</template>

<script setup lang="ts">
import * as THREE from 'three'

interface Coords {
  lat: number
  lon: number
}

interface Footprint {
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
}>()

const canvas = ref<HTMLCanvasElement>()
let scene, camera, renderer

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
    center: [lon, lat],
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
    const shape = new THREE.Shape()

    outerCoords.forEach((coord, i) => {
      const [x, y] = project(coord)
      if (i === 0)
        shape.moveTo(x, y)
      else shape.lineTo(x, y)
    })

    // 2. Add holes from inner rings
    rings.inners.forEach((innerCoords) => {
      const holePath = new THREE.Path()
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
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
    })

    // const material = new THREE.MeshPhongMaterial({ color: 0xF5AECD, side: THREE.DoubleSide });
    const material = new THREE.MeshPhongMaterial({ color: 0xFFFFFF, side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.rotation.x = -Math.PI / 2 // Lay flat
    return mesh
  })

  return meshes
}

function setupScene() {
  scene = new THREE.Scene()

  camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 1000)
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  document.body.appendChild(renderer.domElement)

  // Add lighting
  const light = new THREE.DirectionalLight(0xF1CDDD, 4)
  light.position.set(0, 20, 10)

  scene.add(light, new THREE.AmbientLight(0xF0F0F0))

  camera.position.set(100, 50, 100)
  camera.zoom = 0.5
  camera.updateProjectionMatrix()
  camera.lookAt(0, 0, 0)
}

onMounted(() => {
  const buildingData = parseFootprint(props.footprint)
  const meshes = extrudeBuilding(buildingData)

  setupScene()

  const group = new THREE.Group()
  for (const mesh of meshes) {
    group.add(mesh)
  }

  // 1. Calculate the bounding box of the group
  const box = new THREE.Box3().setFromObject(group)
  const center = new THREE.Vector3()
  box.getCenter(center)

  // 2. Offset every mesh inside the group by the negative center
  // This "re-centers" the geometry relative to the group's pivot point
  group.children.forEach((mesh) => {
    mesh.position.x -= center.x
    mesh.position.y -= center.y // This might be Z depending on your rotation
    mesh.position.z -= center.z
  })

  scene.add(group)

  function animate() {
    requestAnimationFrame(animate)
    group.rotation.y += 0.001
    renderer.render(scene, camera)
  }
  animate()
})
</script>

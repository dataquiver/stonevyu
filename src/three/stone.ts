import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/**
 * A small photographic studio: long soft boxes in a dark room. Polished stone
 * is mostly the reflection of its lights, so this is what makes a slab read as stone.
 */
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(20, 12, 20),
    new THREE.MeshBasicMaterial({ color: 0x1b1814, side: THREE.BackSide }),
  )
  scene.add(room)
  const box = (w: number, h: number, x: number, y: number, z: number, color: number, power: number) => {
    const light = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    light.position.set(x, y, z)
    light.lookAt(0, 0, 0)
    scene.add(light)
  }
  box(2.2, 9, -8, 1, 4, 0xfff1dc, 9)
  box(1.2, 9, 8.5, 0, 1, 0xffe2bd, 7)
  box(9, 1.6, 0, 5.6, 2, 0xfffaf2, 6)
  box(5, 3, 3, 3, 9, 0xf4f0e9, 1.6)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(scene, 0.03)
  pmrem.dispose()
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  return target.texture
}

export interface VeinUniforms {
  uSweep: { value: number }
  uGold: { value: number }
}

/**
 * Polished stone from a photograph. The shader finds the dark or warm veins in
 * the photo itself and gives them a metallic response, so they flare when a
 * band of light (uSweep, in world units) travels across the face.
 */
export function stoneMaterial(map: THREE.Texture, gold: number) {
  const uniforms: VeinUniforms = { uSweep: { value: -10 }, uGold: { value: gold } }
  const material = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.24,
    metalness: 0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.55,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vStonePosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStonePosition = (modelMatrix * vec4(position, 1.0)).xyz;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vStonePosition;\nuniform float uSweep;\nuniform float uGold;\nfloat vein = 0.0;',
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        {
          float luma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
          float warm = clamp((diffuseColor.r - diffuseColor.b) * 5.0, 0.0, 1.0);
          vein = clamp(smoothstep(0.62, 0.3, luma) * 0.55 + warm * 0.9, 0.0, 1.0) * uGold;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.16, 0.94, 0.68), vein * 0.75);
        }`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, roughnessFactor * 0.7, vein);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vein * 0.45;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          float band = exp(-pow((vStonePosition.x + vStonePosition.y * 0.35 - uSweep) * 1.9, 2.0));
          totalEmissiveRadiance += vec3(1.0, 0.7, 0.36) * band * vein * 0.85;
          totalEmissiveRadiance += vec3(1.0, 0.95, 0.88) * band * 0.035;
        }`,
      )
  }
  return { material, uniforms }
}

/** A slab with softly eased edges; the photo is on both faces, raw stone on the rim. */
export function stoneSlab(map: THREE.Texture, width: number, height: number, depth: number, gold = 0.35) {
  const { material, uniforms } = stoneMaterial(map, gold)
  const edgeMap = map.clone()
  edgeMap.wrapS = edgeMap.wrapT = THREE.MirroredRepeatWrapping
  edgeMap.repeat.set(0.06, 1)
  const edge = new THREE.MeshStandardMaterial({ map: edgeMap, roughness: 0.62, color: 0xcfc6b8, envMapIntensity: 0.7 })
  const geometry = new RoundedBoxGeometry(width, height, depth, 3, Math.min(0.018, depth * 0.3))
  const mesh = new THREE.Mesh(geometry, [edge, edge, edge, edge, material, material])
  return { mesh, material, uniforms }
}

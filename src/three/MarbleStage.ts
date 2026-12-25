import * as THREE from 'three'
import { asset } from '../lib/asset'
import { isCompact } from '../lib/env'
import { clamp, lerp, smooth } from '../lib/math'
import { loadTexture, Stage, textureAspect } from './Stage'
import { stoneSlab, studioEnvironment, type VeinUniforms } from './stone'

/** Where a slab comes from and leaves to, relative to its resting place. */
interface Pose {
  position: [number, number, number]
  rotation: [number, number, number]
}

const ENTRANCES: Pose[] = [
  { position: [-6, 0, -1], rotation: [0, 1.5, 0] },
  { position: [6.4, 0.6, 0.5], rotation: [0, -1.5, 0.12] },
  { position: [0, 5.2, -0.6], rotation: [1.1, 0.2, 0] },
  { position: [0.6, -0.4, -11], rotation: [0, 2.4, 0] },
  { position: [-1.5, -5, 0.5], rotation: [-1, -0.5, 0.2] },
  { position: [6, -1.4, -3], rotation: [0.2, -2, 0] },
]
const EXITS: Pose[] = [
  { position: [5.6, 0.2, -3.5], rotation: [0, 1.7, 0] },
  { position: [-1.2, -5, 0], rotation: [-0.9, -0.3, 0] },
  { position: [-6.2, 0.2, 0.8], rotation: [0, -1.4, 0.1] },
  { position: [0, 5, 0], rotation: [1, 0.3, 0] },
  { position: [6.4, 0.8, 0], rotation: [0, 1.4, 0] },
  { position: [0, 0, -8], rotation: [0, 0, 0] },
]

export class MarbleStage extends Stage {
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40)
  private slabs: { group: THREE.Group; material: THREE.MeshPhysicalMaterial; veins: VeinUniforms }[] = []
  private position = 0
  private readonly spin = { target: new THREE.Vector2(), now: new THREE.Vector2() }
  private polish = { target: 1, now: 1 }

  private readonly images: string[]

  constructor(canvas: HTMLCanvasElement, images: string[]) {
    super(canvas, { alpha: true })
    this.images = images
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.08
    this.scene.environment = studioEnvironment(this.renderer)
    const key = new THREE.SpotLight(0xfff3e2, 80, 20, 0.7, 0.9)
    key.position.set(-3, 4, 5.4)
    const fill = new THREE.DirectionalLight(0xffe6c6, 0.5)
    fill.position.set(4, 1, 3)
    this.scene.add(key, fill)
  }

  async load() {
    const size = isCompact() ? 'sm' : 'lg'
    const textures = await Promise.all(this.images.map((image) => loadTexture(asset(image, size), this.renderer)))
    this.slabs = textures.map((texture) => {
      const aspect = textureAspect(texture)
      // Equal face area on wide screens, so an upright slab feels as large as a wide one;
      // on phones the width is the limit.
      const height = isCompact() ? Math.min(2.25 / aspect, 2.3) : Math.min(Math.sqrt(6.6 / aspect), 3)
      const { mesh, material, uniforms } = stoneSlab(texture, height * aspect, height, 0.09, 0.3)
      const group = new THREE.Group()
      group.add(mesh)
      group.visible = false
      this.scene.add(group)
      return { group, material, veins: uniforms }
    })
    this.invalidate()
  }

  /** 0 = first stone at rest, 1 = second at rest, and so on. Starts below 0. */
  setPosition(value: number) {
    this.position = value
    this.invalidate()
  }

  setSpin(x: number, y: number) {
    this.spin.target.set(clamp(x, -1.1, 1.1), clamp(y, -0.5, 0.5))
    this.invalidate()
  }

  setPolished(polished: boolean) {
    this.polish.target = polished ? 1 : 0
    this.invalidate()
  }

  protected layout() {
    this.camera.aspect = this.aspect
    // Step back on narrow screens so a wide slab still fits.
    this.camera.position.set(0, 0, this.aspect < 1 ? lerp(9.8, 7, clamp((this.aspect - 0.45) / 0.5)) : 6.2)
    this.camera.updateProjectionMatrix()
  }

  protected idle() {
    return this.slabs.length > 0
  }

  protected draw() {
    const { spin, polish } = this
    spin.now.lerp(spin.target, 0.08)
    polish.now = lerp(polish.now, polish.target, 0.08)
    const restX = this.aspect > 1 ? lerp(0.75, 1.3, clamp((this.aspect - 1.2) / 0.7)) : 0
    const restY = this.aspect > 1 ? 0 : 0.62

    this.slabs.forEach(({ group, material, veins }, i) => {
      const t = this.position - i
      group.visible = t > -0.85 && t < 0.85
      if (!group.visible) return
      const pose = t < 0 ? ENTRANCES[i] : EXITS[i]
      const away = Math.pow(smooth(Math.abs(t), 0.16, 0.85), 1.25)
      const [px, py, pz] = pose.position
      const [rx, ry, rz] = pose.rotation
      const sway = Math.sin(this.time * 0.35 + i) * 0.06
      group.position.set(restX + px * away, restY + py * away, pz * away)
      group.rotation.set(
        rx * away + spin.now.y,
        -0.3 + t * 0.55 + sway + ry * away + spin.now.x,
        rz * away,
      )
      material.roughness = lerp(0.62, 0.2, polish.now)
      material.clearcoat = 0.65 * polish.now
      veins.uSweep.value = polish.now > 0.3 ? restX + lerp(-2.8, 2.8, clamp(t + 0.5)) : -10
    })
    this.renderer.render(this.scene, this.camera)
  }
}

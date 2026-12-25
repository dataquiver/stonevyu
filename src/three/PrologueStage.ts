import * as THREE from 'three'
import { asset } from '../lib/asset'
import { isCompact } from '../lib/env'
import { clamp, lerp, range, smooth } from '../lib/math'
import { loadTexture, Stage, textureAspect } from './Stage'
import { roomFragment, screenVertex } from './shaders'
import { stoneSlab, studioEnvironment, type VeinUniforms } from './stone'

const SLAB_W = 2
const SLAB_H = 3
const SLAB_D = 0.12
const FOV = 30

/** Share of the scroll at which the slab fills the screen and the room scene takes over. */
export const HANDOVER = 0.36

/**
 * Scenes one and two on a single canvas, so the cut between them is invisible:
 * the camera walks up to a standing slab until it fills the frame, then that
 * same slab lies down and becomes the floor of a photographed living room.
 */
export class PrologueStage extends Stage {
  private progress = 0
  private pointer = new THREE.Vector2()
  private eased = new THREE.Vector2()
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60)
  private slab?: THREE.Group
  private mirror?: THREE.Group
  private backdrop?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  private dust?: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>
  private veins: VeinUniforms[] = []
  private readonly quadScene = new THREE.Scene()
  private readonly quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private room?: THREE.ShaderMaterial
  private ready = false

  get isReady() {
    return this.ready
  }

  async load() {
    const size = isCompact() ? 'sm' : 'lg'
    const [marble, lobby] = await Promise.all([
      loadTexture(asset('hero/white-marble-gold-veins', size), this.renderer),
      loadTexture(asset('hero/dark-stone-lobby', size), this.renderer),
    ])
    this.buildHero(marble, lobby)
    this.ready = true
    this.layout()
    this.invalidate()

    // The room is needed a little later, so it does not hold up the first view.
    const [photo, zones] = await Promise.all([
      loadTexture(asset('interiors/marble-floor-living-room', size), this.renderer),
      loadTexture('./assets/interiors/marble-floor-living-room-zones.webp', this.renderer),
    ])
    zones.colorSpace = THREE.NoColorSpace
    zones.needsUpdate = true
    this.buildRoom(marble, photo, zones)
    this.invalidate()
  }

  private buildHero(marble: THREE.Texture, lobby: THREE.Texture) {
    const { renderer, scene } = this
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.98
    renderer.autoClear = false
    scene.background = new THREE.Color(0x0d0b09)
    scene.environment = studioEnvironment(renderer)

    const make = () => {
      const { mesh, material, uniforms } = stoneSlab(marble, SLAB_W, SLAB_H, SLAB_D, 1)
      // A white stone needs quieter reflections, or its veins wash out.
      material.envMapIntensity = 0.42
      this.veins.push(uniforms)
      const group = new THREE.Group()
      group.add(mesh)
      return group
    }
    this.slab = make()
    scene.add(this.slab)

    // Polished floor: a mirrored slab seen through a dark, slightly clear plane.
    this.mirror = make()
    scene.add(this.mirror)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshBasicMaterial({ color: 0x0d0b09, transparent: true, opacity: 0.84 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -SLAB_H / 2 - 0.02
    floor.renderOrder = 2
    scene.add(floor)

    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 13.5 / textureAspect(lobby)),
      new THREE.MeshBasicMaterial({ map: lobby, color: 0x8a7a68, toneMapped: false, depthWrite: false }),
    )
    this.backdrop.renderOrder = 3
    scene.add(this.backdrop)
    this.slab.renderOrder = 4
    this.slab.children[0].renderOrder = 4

    const key = new THREE.SpotLight(0xfff0dc, 78, 20, 0.62, 0.9)
    key.position.set(-3.4, 4.6, 5)
    const rim = new THREE.SpotLight(0xffd9a6, 60, 20, 0.7, 1)
    rim.position.set(5, 2.6, -2.6)
    scene.add(key, key.target, rim, rim.target)

    const count = isCompact() ? 110 : 260
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // Golden-ratio sequences: even cover, the same on every visit.
      positions[i * 3] = ((i * 0.618034) % 1) * 8 - 4
      positions[i * 3 + 1] = ((i * 0.754878) % 1) * 4 - 1.5
      positions[i * 3 + 2] = ((i * 0.56984) % 1) * 6 - 2
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    this.dust = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        size: 0.022,
        map: softDot(),
        color: 0xe9d3b0,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    this.dust.renderOrder = 5
    scene.add(this.dust)
  }

  private buildRoom(marble: THREE.Texture, photo: THREE.Texture, zones: THREE.Texture) {
    this.room = new THREE.ShaderMaterial({
      vertexShader: screenVertex,
      fragmentShader: roomFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        uMarble: { value: marble },
        uPhoto: { value: photo },
        uZones: { value: zones },
        uPhotoAspect: { value: textureAspect(photo) },
        uAspect: { value: 1 },
        uMarbleView: { value: new THREE.Vector2(1, 1) },
        uCamera: { value: new THREE.Vector3(0.5, 0.45, 1) },
        uAlpha: { value: 0 },
        uTilt: { value: 0 },
        uSettle: { value: 0 },
        uFloor: { value: 0 },
        uStone: { value: 0 },
        uDaylight: { value: 0 },
        uFurniture: { value: 0 },
        uRest: { value: 0 },
      },
    })
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.room)
    quad.frustumCulled = false
    this.quadScene.add(quad)
  }

  /** World width of the slab visible when it fills the frame. */
  private get closeWidth() {
    return Math.min(SLAB_W * 0.95, SLAB_H * 0.95 * this.aspect)
  }

  protected layout() {
    this.camera.aspect = this.aspect
    this.camera.updateProjectionMatrix()
  }

  setProgress(p: number) {
    this.progress = p
    this.invalidate()
  }

  setPointer(x: number, y: number) {
    this.pointer.set(x, y)
  }

  protected idle() {
    return this.ready && this.progress < HANDOVER
  }

  protected draw() {
    if (!this.ready) return
    this.renderer.clear()
    const handover = smooth(this.progress, HANDOVER - 0.035, HANDOVER)
    if (handover < 1 || !this.room) this.drawHero(range(this.progress, 0, HANDOVER))
    if (this.room && handover > 0) this.drawRoom(range(this.progress, HANDOVER, 1), handover)
  }

  private drawHero(h: number) {
    const { slab, mirror, backdrop, dust, camera } = this
    if (!slab || !mirror || !backdrop || !dust) return
    const approach = smooth(h, 0.08, 0.95)
    const calm = 1 - smooth(h, 0.05, 0.8)
    this.eased.lerp(this.pointer, 0.06)

    const portrait = this.aspect < 1
    const x = portrait ? 0 : lerp(1.0, 1.42, range(this.aspect, 1.3, 2.1))
    const y = portrait ? 1.32 : 0
    const turn = lerp(-0.62, 0, approach) + Math.sin(this.time * 0.22) * 0.13 * calm + this.eased.x * 0.12 * calm
    slab.position.set(lerp(x, 0, approach), 0, 0)
    slab.rotation.set(this.eased.y * 0.03 * calm, turn, 0)
    mirror.position.set(slab.position.x, -SLAB_H - 0.04, 0)
    mirror.rotation.set(-slab.rotation.x, turn, 0)
    mirror.scale.y = -1

    const close = this.closeWidth / this.aspect / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) + SLAB_D / 2
    const far = portrait ? lerp(13, 12, range(this.aspect, 0.45, 0.8)) : 7.7
    camera.position.set(
      this.eased.x * 0.16 * calm,
      lerp(portrait ? -y : 0.1, 0, approach) - this.eased.y * 0.08 * calm,
      lerp(far, close, approach),
    )
    camera.lookAt(camera.position.x * 0.4, lerp(portrait ? -y : 0.12, 0, approach), 0)

    backdrop.position.set(slab.position.x * 1.7 - this.eased.x * 0.15, portrait ? 0.4 : 1.05, -5.2)
    const glow = 1 - smooth(h, 0.45, 0.9)
    backdrop.material.color.setRGB(0.4 * glow, 0.335 * glow, 0.28 * glow)

    // One pass of light while idling, and a second one driven by the scroll.
    const idleSweep = ((this.time * 0.42) % 9) - 3
    this.veins.forEach((u) => (u.uSweep.value = lerp(idleSweep + x, lerp(-1.6, 2.6, h), smooth(h, 0.03, 0.15))))

    dust.position.y = Math.sin(this.time * 0.12) * 0.16
    dust.rotation.y = this.time * 0.008 + h * 0.25
    dust.material.opacity = 0.5 * (1 - smooth(h, 0.6, 0.95))

    this.renderer.render(this.scene, camera)
  }

  private drawRoom(t: number, alpha: number) {
    const u = this.room!.uniforms
    const wide = clamp((this.aspect - 0.5) / 1.1)
    const rise = smooth(t, 0.2, 0.66)
    u.uAspect.value = this.aspect
    u.uAlpha.value = alpha
    u.uMarbleView.value.set(this.closeWidth / SLAB_W, this.closeWidth / this.aspect / SLAB_H)
    u.uTilt.value = smooth(t, 0.03, 0.34)
    u.uSettle.value = smooth(t, 0.24, 0.42)
    u.uFloor.value = smooth(t, 0.22, 0.4)
    u.uStone.value = smooth(t, 0.34, 0.52)
    u.uDaylight.value = smooth(t, 0.5, 0.68)
    u.uFurniture.value = smooth(t, 0.62, 0.78)
    u.uRest.value = smooth(t, 0.7, 0.88)
    // Starts low over the floor, then rises and steps back to take in the room.
    u.uCamera.value.set(
      lerp(lerp(0.62, 0.56, wide), lerp(0.56, 0.5, wide), rise),
      lerp(0.25, lerp(0.5, 0.455, wide), rise),
      lerp(1.28, 1.02, smooth(t, 0.2, 0.95)),
    )
    this.renderer.render(this.quadScene, this.quadCamera)
  }
}

function softDot() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const ctx = canvas.getContext('2d')!
  const fill = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  fill.addColorStop(0, 'rgba(255,255,255,1)')
  fill.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, 32, 32)
  return new THREE.CanvasTexture(canvas)
}

import * as THREE from 'three'
import { asset } from '../lib/asset'
import { isCompact } from '../lib/env'
import { smooth } from '../lib/math'
import { loadTexture, Stage, textureAspect } from './Stage'
import { screenVertex, spacesFragment } from './shaders'

export interface SpaceImage {
  image: string
  /** Point of the photo to keep in frame, 0..1 from bottom left. */
  focus: [number, number]
}

export class SpacesStage extends Stage {
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private material?: THREE.ShaderMaterial
  private textures: THREE.Texture[] = []
  private position = 0

  private readonly images: SpaceImage[]

  constructor(canvas: HTMLCanvasElement, images: SpaceImage[]) {
    super(canvas)
    this.images = images
  }

  async load() {
    const size = isCompact() ? 'sm' : 'lg'
    this.textures = await Promise.all(this.images.map(({ image }) => loadTexture(asset(image, size), this.renderer)))
    this.material = new THREE.ShaderMaterial({
      vertexShader: screenVertex,
      fragmentShader: spacesFragment,
      depthTest: false,
      toneMapped: false,
      uniforms: {
        uFrom: { value: null },
        uTo: { value: null },
        uFromAspect: { value: 1 },
        uToAspect: { value: 1 },
        uFromFocus: { value: new THREE.Vector2() },
        uToFocus: { value: new THREE.Vector2() },
        uTiles: { value: new THREE.Vector2(8, 5) },
        uAspect: { value: 1 },
        uMix: { value: 0 },
        uPush: { value: 0 },
      },
    })
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material)
    quad.frustumCulled = false
    this.scene.add(quad)
    this.invalidate()
  }

  /** 0 = first space, 1 = second, and so on; fractions are mid-transition. */
  setPosition(value: number) {
    this.position = value
    this.invalidate()
  }

  protected idle() {
    return false
  }

  protected draw() {
    if (!this.material) return
    const last = this.images.length - 1
    const from = Math.min(Math.floor(this.position), last - 1)
    const local = this.position - from
    const u = this.material.uniforms
    const set = (prefix: string, i: number) => {
      u[prefix].value = this.textures[i]
      u[`${prefix}Aspect`].value = textureAspect(this.textures[i])
      u[`${prefix}Focus`].value.set(...this.images[i].focus)
    }
    set('uFrom', from)
    set('uTo', from + 1)
    u.uAspect.value = this.aspect
    // Square-ish tiles on any screen.
    const rows = this.aspect > 1 ? 4 : 7
    u.uTiles.value.set(Math.max(3, Math.round(rows * this.aspect)), rows)
    u.uMix.value = smooth(local, 0.42, 1)
    u.uPush.value = local
    this.renderer.render(this.scene, this.camera)
  }
}

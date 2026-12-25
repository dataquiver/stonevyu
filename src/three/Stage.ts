import gsap from 'gsap'
import * as THREE from 'three'
import { isCompact } from '../lib/env'

/**
 * Owns one WebGL canvas: sizing, pixel ratio, and a draw loop that only runs
 * while the canvas is on screen and something has changed.
 */
export abstract class Stage {
  readonly renderer: THREE.WebGLRenderer
  protected aspect = 1
  /** Seconds since the stage started, for slow idle motion. */
  protected time = 0
  protected dirty = true
  private visible = false
  private ratio: number
  private slowFrames = 0
  private readonly observers: { disconnect(): void }[] = []

  protected readonly canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement, { alpha = false } = {}) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha, antialias: !isCompact(), powerPreference: 'high-performance' })
    this.ratio = Math.min(window.devicePixelRatio, isCompact() ? 1.5 : 1.75)

    const resize = new ResizeObserver(() => this.resize())
    resize.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting
      this.dirty = true
    })
    seen.observe(canvas)
    this.observers.push(resize, seen)
    gsap.ticker.add(this.tick)
  }

  /** Whether the scene moves on its own at the moment, without scrolling. */
  protected abstract idle(): boolean
  protected abstract draw(): void
  protected layout() {}

  invalidate = () => {
    this.dirty = true
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas
    if (!w || !h) return
    this.aspect = w / h
    this.renderer.setPixelRatio(this.ratio)
    this.renderer.setSize(w, h, false)
    this.layout()
    this.dirty = true
  }

  private tick = (_time: number, delta: number) => {
    if (!this.visible || document.hidden || !(this.dirty || this.idle())) return
    this.time += Math.min(delta, 50) / 1000
    this.dirty = false
    this.draw()
    this.adapt(delta)
  }

  /** Drops the pixel ratio a step when frames stay slow, so weak GPUs keep scrolling smoothly. */
  private adapt(delta: number) {
    this.slowFrames = delta > 30 && delta < 250 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1)
    if (this.slowFrames > 24 && this.ratio > 0.8) {
      this.ratio = Math.max(0.75, this.ratio * 0.8)
      this.slowFrames = 0
      this.resize()
    }
  }

  dispose() {
    gsap.ticker.remove(this.tick)
    this.observers.forEach((o) => o.disconnect())
    this.renderer.dispose()
  }
}

const loader = new THREE.TextureLoader()

export async function loadTexture(url: string, renderer: THREE.WebGLRenderer) {
  const texture = await loader.loadAsync(url)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  // Upload now rather than on first draw, which would drop a frame mid-scroll.
  renderer.initTexture(texture)
  return texture
}

export const textureAspect = (t: THREE.Texture) => {
  const image = t.image as { width: number; height: number }
  return image.width / image.height
}

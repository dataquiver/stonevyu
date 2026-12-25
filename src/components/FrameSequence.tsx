import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { frame } from '../lib/asset'
import { isCompact } from '../lib/env'

export interface SequenceHandle {
  /** Draws the frame at 0..1 through the clip. */
  seek: (progress: number) => void
}

interface Props {
  folder: string
  frames: number
  alt: string
  /** Loading starts when this turns true. */
  active: boolean
  ref?: Ref<SequenceHandle>
}

/**
 * Real footage scrubbed by scroll. Frames are stills on a canvas, because
 * seeking a video element on every scroll tick stutters in most browsers.
 */
export function FrameSequence({ folder, frames, alt, active, ref }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const images = useRef<HTMLImageElement[]>([])
  const state = useRef({ progress: 0, drawn: '' })

  const draw = () => {
    const canvas = canvasRef.current
    const list = images.current
    if (!canvas || !list.length || !canvas.clientWidth) return
    const wanted = Math.round(state.current.progress * (list.length - 1))
    // Fall back to the nearest frame that has arrived.
    let best = -1
    for (let d = 0; d < list.length && best < 0; d++) {
      if (list[wanted - d]?.naturalWidth) best = wanted - d
      else if (list[wanted + d]?.naturalWidth) best = wanted + d
    }
    if (best < 0) return
    const ratio = Math.min(window.devicePixelRatio, isCompact() ? 1.5 : 1.25)
    const w = Math.round(canvas.clientWidth * ratio)
    const h = Math.round(canvas.clientHeight * ratio)
    const key = `${best}:${w}:${h}`
    if (key === state.current.drawn) return
    state.current.drawn = key
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const image = list[best]
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
    const dw = image.naturalWidth * scale
    const dh = image.naturalHeight * scale
    canvas.getContext('2d')?.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh)
  }

  useImperativeHandle(ref, () => ({
    seek(progress) {
      state.current.progress = progress
      draw()
    },
  }))

  useEffect(() => {
    if (!active) return
    let cancelled = false
    // Phones load every second frame: half the data, and the steps stay small.
    const step = isCompact() ? 2 : 1
    const order = Array.from({ length: Math.ceil(frames / step) }, (_, i) => i)
    images.current = order.map(() => new Image())
    // Coarse to fine, so scrubbing works before everything has arrived.
    const queue = [...order].sort((a, b) => rank(a) - rank(b))
    const next = () => {
      const i = queue.shift()
      if (i === undefined || cancelled) return
      const image = images.current[i]
      image.onload = image.onerror = () => {
        if (cancelled) return
        state.current.drawn = ''
        draw()
        next()
      }
      image.src = frame(folder, i * step)
    }
    for (let i = 0; i < 6; i++) next()
    const observer = new ResizeObserver(draw)
    if (canvasRef.current) observer.observe(canvasRef.current)
    return () => {
      cancelled = true
      observer.disconnect()
      images.current = []
    }
  }, [active, folder, frames])

  return <canvas ref={canvasRef} className="media" role="img" aria-label={alt} />
}

const rank = (i: number) => (i % 8 === 0 ? 0 : i % 4 === 0 ? 1 : i % 2 === 0 ? 2 : 3)

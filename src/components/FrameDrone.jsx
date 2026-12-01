import { useEffect, useRef } from 'react'
import { CDN } from '../cdn'
import { useImageSequence } from '../hooks/useImageSequence'

// The photo-real drone (rendered frame sequences on ImageKit), scrubbed by
// scroll: progressRef.current (0..1) runs the assembly, then the flight.
// Draws into a canvas that fills its parent; the drone sits in the right part
// of the box on wide screens and across the top on phones.
const SEQUENCES = [
  { key: 'assembly', folder: `${CDN}/frames2`, count: 110 },
  { key: 'flight', folder: `${CDN}/frames`, count: 57 },
]
const SPLIT = 0.6 // share of the scroll spent on the assembly (ends zoomed into the camera)
const FADE = 0.08 // the drone fades in from black over the first bit of scroll

export default function FrameDrone({ progressRef }) {
  const canvasRef = useRef(null)
  const { images } = useImageSequence(SEQUENCES, true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    let raf = 0
    let shown = -1
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)

    const nearest = (arr, idx) => {
      for (let d = 0; d < arr.length; d++) {
        if (arr[idx - d]) return arr[idx - d]
        if (arr[idx + d]) return arr[idx + d]
      }
      return null
    }
    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (!visible) return
      const p = progressRef?.current ?? 0
      const A = images.assembly.length
      const F = images.flight.length
      let img
      if (p < SPLIT) img = nearest(images.assembly, Math.round((p / SPLIT) * (A - 1)))
      else img = nearest(images.flight, Math.round(((p - SPLIT) / (1 - SPLIT)) * (F - 1))) || nearest(images.assembly, A - 1)
      const key = img ? img.src : ''
      const rect0 = canvas.getBoundingClientRect()
      const alpha = Math.min(Math.max(p / FADE, 0), 1)
      const sig = `${key}|${rect0.width}|${rect0.height}|${alpha.toFixed(2)}`
      if (sig === shown) return // nothing changed since the last draw
      shown = sig
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = Math.round(rect.width * dpr)
      const H = Math.round(rect.height * dpr)
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, W, H)
      if (!img) return
      const wide = rect.width > 760
      // Target box for the drone
      const bx = wide ? W * 0.4 : 0
      const bw = wide ? W * 0.62 : W
      const by = wide ? H * 0.12 : H * 0.04
      const bh = wide ? H * 0.78 : H * 0.42
      const s = Math.min(bw / img.naturalWidth, bh / img.naturalHeight)
      const dw = img.naturalWidth * s
      const dh = img.naturalHeight * s
      if (alpha <= 0) return // page just loaded: the hero starts black
      ctx.globalAlpha = alpha
      ctx.drawImage(img, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh)
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [images, progressRef])

  return <canvas ref={canvasRef} className="frame-drone" aria-hidden="true" />
}

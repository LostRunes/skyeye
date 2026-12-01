import { useEffect, useRef } from 'react'
import { CDN } from '../cdn'
import { useImageSequence } from '../hooks/useImageSequence'

// The photo-real drone (rendered frame sequences on ImageKit): it assembles
// part by part, then hovers in flight on a gentle back-and-forth loop.
// Draws into a canvas that fills its parent; the drone sits in the right part
// of the box on wide screens and across the top on phones.
const SEQUENCES = [
  { key: 'assembly', folder: `${CDN}/frames2`, count: 90 },
  { key: 'flight', folder: `${CDN}/frames`, count: 57 },
]
const FPS = 22

export default function FrameDrone() {
  const canvasRef = useRef(null)
  const { images } = useImageSequence(SEQUENCES, true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let start = 0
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
    const draw = (now) => {
      raf = requestAnimationFrame(draw)
      if (!visible) return
      const ready = images.assembly.filter(Boolean).length
      if (ready < 12) return // wait for a usable spread of frames
      if (!start) start = now
      const f = ((now - start) / 1000) * FPS
      const A = images.assembly.length
      const F = images.flight.length
      let img
      if (reduced) img = nearest(images.flight, 0) || nearest(images.assembly, A - 1)
      else if (f < A) img = nearest(images.assembly, Math.floor(f))
      else {
        // flight: ping-pong so the loop never jumps
        const t = Math.floor(f - A) % (F * 2 - 2)
        img = nearest(images.flight, t < F ? t : F * 2 - 2 - t) || nearest(images.assembly, A - 1)
      }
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
      ctx.drawImage(img, bx + (bw - dw) / 2, by + (bh - dh) / 2, dw, dh)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [images])

  return <canvas ref={canvasRef} className="frame-drone" aria-hidden="true" />
}

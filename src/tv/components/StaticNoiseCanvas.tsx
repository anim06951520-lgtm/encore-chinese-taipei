import { type CSSProperties, useEffect, useRef } from 'react'

interface StaticNoiseCanvasProps {
  /** Pixel brightness multiplier (default 1) */
  strength?: number
  /** Optional auto-fade duration in ms; if omitted, snow stays continuously active */
  burstDurationMs?: number
  onBurstEnd?: () => void
  className?: string
}

/**
 * Real-time low-resolution (192x108) pixelated analog television snow canvas
 * with a rolling interference hum bar and occasional horizontal sync jitter.
 */
export function StaticNoiseCanvas({
  strength = 1,
  burstDurationMs,
  onBurstEnd,
  className = '',
}: StaticNoiseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = (canvas.width = 192)
    const h = (canvas.height = 108)
    const img = ctx.createImageData(w, h)
    let raf = 0
    let frame = 0
    const startTime = performance.now()

    const draw = (now: number) => {
      frame += 1
      const roll = (frame * 4) % (h + 36)
      const data = img.data

      // Brief horizontal sync glitch tear band
      const tearY = frame % 7 === 0 ? Math.floor(Math.random() * h) : -10

      for (let y = 0; y < h; y++) {
        const rollingBar = Math.abs(y - roll + 18) < 9 ? 1.38 : 1
        const scanline = y % 2 === 0 ? 0.86 : 1.06
        const tearBoost = Math.abs(y - tearY) < 3 ? 1.55 : 1
        const rowFactor = rollingBar * scanline * tearBoost * strength

        for (let x = 0; x < w; x++) {
          const v = Math.min(255, Math.random() * 255 * rowFactor)
          const idx = (y * w + x) * 4
          data[idx] = v
          data[idx + 1] = v
          data[idx + 2] = v
          data[idx + 3] = 255
        }
      }

      ctx.putImageData(img, 0, 0)

      if (burstDurationMs !== undefined && now - startTime >= burstDurationMs) {
        onBurstEnd?.()
        return
      }

      raf = window.requestAnimationFrame(draw)
    }

    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [strength, burstDurationMs, onBurstEnd])

  return (
    <div
      className={`static-noise-layer ${burstDurationMs ? 'is-burst' : ''} ${className}`}
      style={
        burstDurationMs
          ? ({ '--static-duration': `${burstDurationMs}ms` } as CSSProperties)
          : undefined
      }
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="static-noise-canvas" />
    </div>
  )
}

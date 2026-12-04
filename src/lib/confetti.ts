interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  width: number
  height: number
  color: string
  rotation: number
  vRot: number
  alpha: number
  shape: 'ribbon' | 'rect' | 'star'
}

const CONFETTI_COLORS = ['#0052B4', '#D92B3A', '#F5A623', '#F8F6F0', '#3CE3B4', '#1B76E3']

/**
 * 2D Canvas Encore Confetti controller.
 * Launches ribbons from both bottom corners and responds to horizontal wind gusts.
 */
export class ConfettiCanvasController {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private particles: Particle[] = []
  private rafId: number | null = null
  private windX = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('Could not acquire 2D context for confetti canvas')
    }
    this.ctx = context
    this.resize()
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    this.canvas.width = Math.floor(width * dpr)
    this.canvas.height = Math.floor(height * dpr)
    this.canvas.style.width = `${width}px`
    this.canvas.style.height = `${height}px`
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  public setWind(windX: number): void {
    this.windX = Math.max(-0.45, Math.min(0.45, windX))
  }

  public burst(count = 110): void {
    const width = window.innerWidth
    const height = window.innerHeight

    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0
      const startX = fromLeft ? width * 0.08 : width * 0.92
      const startY = height * 0.92
      const angle = fromLeft
        ? -Math.PI / 2 + (Math.random() * 0.72 + 0.14)
        : -Math.PI / 2 - (Math.random() * 0.72 + 0.14)
      const speed = 10 + Math.random() * 14
      const shapes: Particle['shape'][] = ['ribbon', 'rect', 'rect', 'star']
      const shape = shapes[i % shapes.length]

      this.particles.push({
        x: startX + (Math.random() - 0.5) * 40,
        y: startY + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 4,
        width: shape === 'ribbon' ? 6 : 9,
        height: shape === 'ribbon' ? 22 : 12,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        alpha: 1,
        shape,
      })
    }

    if (this.rafId === null) {
      this.animate()
    }
  }

  private animate = (): void => {
    const width = window.innerWidth
    const height = window.innerHeight
    this.ctx.clearRect(0, 0, width, height)

    const next: Particle[] = []
    for (const p of this.particles) {
      p.vx = p.vx * 0.985 + this.windX
      p.vy = p.vy * 0.988 + 0.34
      p.x += p.vx
      p.y += p.vy
      p.rotation += p.vRot
      if (p.y > height * 0.78) {
        p.alpha -= 0.018
      }

      if (p.alpha > 0.02 && p.y < height + 60) {
        this.ctx.save()
        this.ctx.translate(p.x, p.y)
        this.ctx.rotate(p.rotation)
        this.ctx.globalAlpha = p.alpha
        this.ctx.fillStyle = p.color

        if (p.shape === 'star') {
          this.ctx.beginPath()
          for (let s = 0; s < 5; s++) {
            const outerAngle = (s * 4 * Math.PI) / 5
            const r = 6.5
            const x = Math.cos(outerAngle) * r
            const y = Math.sin(outerAngle) * r
            if (s === 0) this.ctx.moveTo(x, y)
            else this.ctx.lineTo(x, y)
          }
          this.ctx.closePath()
          this.ctx.fill()
        } else {
          this.ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height)
        }

        this.ctx.restore()
        next.push(p)
      }
    }

    this.particles = next
    this.windX *= 0.94

    if (this.particles.length > 0) {
      this.rafId = window.requestAnimationFrame(this.animate)
    } else {
      this.rafId = null
    }
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.particles = []
  }
}

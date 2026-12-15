<template>
  <canvas
    v-show="active"
    ref="canvas"
    class="cursor-trail-canvas"
    aria-hidden="true"
  ></canvas>
</template>

<script>
const PALETTES = {
  sky: {
    core: 'rgba(255, 255, 255, 0.96)',
    mid: 'rgba(156, 230, 255, 0.85)',
    glow: 'rgba(125, 211, 252, 0.9)',
  },
  pink: {
    core: 'rgba(255, 255, 255, 0.96)',
    mid: 'rgba(255, 203, 229, 0.85)',
    glow: 'rgba(244, 114, 182, 0.9)',
  },
  gold: {
    core: 'rgba(255, 255, 255, 0.96)',
    mid: 'rgba(255, 233, 163, 0.85)',
    glow: 'rgba(251, 191, 36, 0.9)',
  },
}

const PALETTE_KEYS = Object.keys(PALETTES)
const MAX_PARTICLES = 150
const LIFETIME_MS = 950

export default {
  name: 'CursorTrail',
  props: {
    enabled: {
      type: Boolean,
      default: true,
    },
    throttleMs: {
      type: Number,
      default: 36,
    },
  },
  data() {
    return {
      prefersReducedMotion: false,
      isCoarsePointer: false,
      lastTrailAt: 0,
      particles: [],
      rafId: null,
      ctx: null,
      dpr: 1,
      width: 0,
      height: 0,
      reducedMotionQuery: null,
      coarsePointerQuery: null,
    }
  },
  computed: {
    active() {
      return this.enabled && !this.prefersReducedMotion && !this.isCoarsePointer
    },
  },
  watch: {
    active(next) {
      if (next) {
        this.$nextTick(() => {
          this.resizeCanvas()
          this.bindListeners()
        })
      } else {
        this.unbindListeners()
        this.stopAndClear()
      }
    },
  },
  mounted() {
    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.coarsePointerQuery = window.matchMedia('(pointer: coarse)')
    this.prefersReducedMotion = this.reducedMotionQuery.matches
    this.isCoarsePointer = this.coarsePointerQuery.matches

    this.reducedMotionQuery.addEventListener?.('change', this.handleMediaChange)
    this.coarsePointerQuery.addEventListener?.('change', this.handleMediaChange)

    if (this.active) {
      this.$nextTick(() => {
        this.resizeCanvas()
        this.bindListeners()
      })
    }
  },
  beforeUnmount() {
    this.unbindListeners()
    this.stopAndClear()
    this.reducedMotionQuery?.removeEventListener?.('change', this.handleMediaChange)
    this.coarsePointerQuery?.removeEventListener?.('change', this.handleMediaChange)
  },
  methods: {
    handleMediaChange() {
      this.prefersReducedMotion = Boolean(this.reducedMotionQuery?.matches)
      this.isCoarsePointer = Boolean(this.coarsePointerQuery?.matches)
    },
    bindListeners() {
      this.unbindListeners()
      window.addEventListener('mousemove', this.handleMouseMove, { passive: true })
      window.addEventListener('resize', this.resizeCanvas, { passive: true })
      document.addEventListener('visibilitychange', this.handleVisibilityChange)
    },
    unbindListeners() {
      window.removeEventListener('mousemove', this.handleMouseMove)
      window.removeEventListener('resize', this.resizeCanvas)
      document.removeEventListener('visibilitychange', this.handleVisibilityChange)
    },
    handleVisibilityChange() {
      if (document.hidden) {
        this.stopAndClear()
      }
    },
    resizeCanvas() {
      const canvas = this.$refs.canvas
      if (!canvas) {
        return
      }
      this.dpr = Math.min(window.devicePixelRatio || 1, 2)
      this.width = window.innerWidth
      this.height = window.innerHeight
      canvas.width = Math.floor(this.width * this.dpr)
      canvas.height = Math.floor(this.height * this.dpr)
      this.ctx = canvas.getContext('2d')
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
      }
    },
    handleMouseMove(event) {
      if (!this.active || document.hidden) {
        return
      }

      const now = performance.now()
      if (now - this.lastTrailAt < this.throttleMs) {
        return
      }
      this.lastTrailAt = now

      for (let i = 0; i < 3; i += 1) {
        const key = PALETTE_KEYS[Math.floor(Math.random() * PALETTE_KEYS.length)]
        const shape = Math.random() > 0.5 ? 'petal' : 'star'
        this.particles.push({
          x: event.clientX + (Math.random() - 0.5) * 22,
          y: event.clientY + (Math.random() - 0.5) * 18,
          driftX: (Math.random() - 0.5) * 42,
          driftY: -20 - Math.random() * 34,
          size: shape === 'petal' ? 6.5 + Math.random() * 2.5 : 5 + Math.random() * 2.5,
          rotation: Math.random() * Math.PI * 2,
          targetScale: 1.4 + Math.random() * 1.4,
          palette: PALETTES[key],
          shape,
          bornAt: now,
        })
      }

      if (this.particles.length > MAX_PARTICLES) {
        this.particles.splice(0, this.particles.length - MAX_PARTICLES)
      }

      if (!this.rafId) {
        this.rafId = window.requestAnimationFrame(this.renderFrame)
      }
    },
    renderFrame(now) {
      const ctx = this.ctx
      if (!ctx) {
        this.rafId = null
        return
      }

      ctx.clearRect(0, 0, this.width, this.height)

      const alive = []
      for (let i = 0; i < this.particles.length; i += 1) {
        const p = this.particles[i]
        const progress = (now - p.bornAt) / LIFETIME_MS
        if (progress >= 1) {
          continue
        }

        // ease-out 曲线
        const eased = 1 - Math.pow(1 - progress, 2.2)
        const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8
        const scale = 0.35 + (p.targetScale - 0.35) * eased
        const x = p.x + p.driftX * eased
        const y = p.y + p.driftY * eased
        const angle = p.rotation + 0.61 * eased

        this.drawParticle(ctx, p, x, y, scale, angle, alpha)
        alive.push(p)
      }

      this.particles = alive

      if (this.particles.length > 0 && this.active && !document.hidden) {
        this.rafId = window.requestAnimationFrame(this.renderFrame)
      } else {
        this.rafId = null
        ctx.clearRect(0, 0, this.width, this.height)
      }
    },
    drawParticle(ctx, particle, x, y, scale, angle, alpha) {
      const { palette, size, shape } = particle
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(scale, scale)
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
      ctx.shadowColor = palette.glow
      ctx.shadowBlur = 10

      if (shape === 'star') {
        const half = size * 0.55
        const thickness = 1.6
        ctx.fillStyle = palette.core
        ctx.beginPath()
        ctx.roundRect?.(-thickness / 2, -half, thickness, half * 2, thickness)
        if (!ctx.roundRect) {
          ctx.rect(-thickness / 2, -half, thickness, half * 2)
        }
        ctx.fill()

        ctx.beginPath()
        ctx.roundRect?.(-half, -thickness / 2, half * 2, thickness, thickness)
        if (!ctx.roundRect) {
          ctx.rect(-half, -thickness / 2, half * 2, thickness)
        }
        ctx.fill()
      } else {
        const rx = size * 0.48
        const ry = size * 0.28
        const grad = ctx.createLinearGradient(0, -rx, 0, rx)
        grad.addColorStop(0, palette.core)
        grad.addColorStop(0.5, palette.mid)
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
        ctx.fillStyle = grad

        ctx.save()
        ctx.rotate(0.38)
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        ctx.save()
        ctx.globalAlpha *= 0.7
        ctx.rotate(-0.38)
        ctx.scale(0.72, 0.72)
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      ctx.restore()
    },
    stopAndClear() {
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId)
        this.rafId = null
      }
      this.particles = []
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.width, this.height)
      }
    },
  },
}
</script>

<style scoped>
.cursor-trail-canvas {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 3000;
  mix-blend-mode: screen;
}
</style>

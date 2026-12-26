import { useEffect, useRef } from "react"

type Shot = { x: number; y: number; life: number }

export default function Stars({ burst = false }: { burst?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const shots = useRef<Shot[]>([])

  useEffect(() => {
    if (!burst) return
    for (let i = 0; i < 5; i++) {
      shots.current.push({ x: Math.random() * 0.7, y: Math.random() * 0.5, life: -i * 0.18 })
    }
  }, [burst])

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")!
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    const touch = matchMedia("(pointer: coarse)").matches
    const stars = Array.from({ length: 130 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + 0.3, p: Math.random() * 6.3,
    }))
    let frame = 0
    let last = 0
    let w = 0
    let h = 0

    const resize = () => {
      const dpr = touch ? 1 : Math.min(devicePixelRatio, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      // About 30 frames a second is plenty for twinkling on a phone
      if (touch && now - last < 32) {
        frame = requestAnimationFrame(draw)
        return
      }
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = "#fff"
      for (const s of stars) {
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(now / 900 + s.p)
        ctx.beginPath()
        ctx.arc(s.x * w, (((s.y - now / 400000) % 1 + 1) % 1) * h, s.r, 0, 7)
        ctx.fill()
      }

      // No random shooting stars on phones; the intro burst still plays
      if (!reduced && !touch && Math.random() < dt / 4) {
        shots.current.push({ x: Math.random() * 0.7, y: Math.random() * 0.4, life: 0 })
      }
      shots.current = shots.current.filter((s) => s.life < 1)
      for (const s of shots.current) {
        s.life += dt * 0.9
        if (s.life < 0 || reduced) continue
        const x = s.x * w + s.life * 500
        const y = s.y * h + s.life * 240
        const g = ctx.createLinearGradient(x - 140, y - 67, x, y)
        g.addColorStop(0, "transparent")
        g.addColorStop(1, "#fff")
        ctx.globalAlpha = Math.max(0, Math.sin(s.life * Math.PI))
        ctx.strokeStyle = g
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x - 140, y - 67)
        ctx.lineTo(x, y)
        ctx.stroke()
      }
      frame = requestAnimationFrame(draw)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    // Only animate while the canvas is on screen
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    visibility.observe(canvas)

    return () => {
      observer.disconnect()
      visibility.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="h-full w-full" />
}
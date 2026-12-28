import { useEffect, useRef, useState, type RefObject } from "react"
import Shapes from "./Shapes"

// x and y are percentages of the stage
const steps = [
  { title: "The Brief", x: 10, y: 44, points: ["Goals and audience", "Scope and deadline", "Examples you like"] },
  { title: "First Task", x: 30, y: 56, points: ["One small deliverable", "Your feedback", "Agree on a direction"] },
  { title: "The Payment", x: 50, y: 44, points: ["Fixed quote", "Milestone schedule", "No surprise fees"] },
  { title: "Final Handoff", x: 70, y: 56, points: ["Source files", "Documentation", "Walkthrough call"] },
  { title: "Maintenance", x: 90, y: 44, points: ["Bug fixes", "Small tweaks", "Updates as needed"] },
]

type Step = (typeof steps)[number]

const clamp = (n: number) => Math.min(1, Math.max(0, n))

// The line and the ball are both built from these points
const nodes = [{ x: 0, y: 56 }, ...steps, { x: 100, y: 56 }]

const path = nodes.slice(1).reduce((d, b, i) => {
  const a = nodes[i]
  const mid = (a.x + b.x) / 2
  return `${d} C ${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`
}, `M ${nodes[0].x} ${nodes[0].y}`)

// Height of the curve at a given x, so the ball stays exactly on the line
function yAt(x: number) {
  const i = Math.max(1, nodes.findIndex((n) => n.x >= x))
  const a = nodes[i - 1]
  const b = nodes[i]
  const mid = (a.x + b.x) / 2
  let lo = 0
  let hi = 1
  for (let k = 0; k < 20; k++) {
    const t = (lo + hi) / 2
    const u = 1 - t
    const bx = u ** 3 * a.x + 3 * u * t * mid + t ** 3 * b.x
    if (bx < x) lo = t
    else hi = t
  }
  return a.y + (b.y - a.y) * lo * lo * (3 - 2 * lo)
}

const samples = Array.from({ length: 201 }, (_, i) => ({ x: i / 2, y: yAt(i / 2) }))

function tracedPath(x: number) {
  const points = [...samples.filter((p) => p.x < x), { x, y: yAt(x) }]
  return "M " + points.map((p) => `${p.x} ${p.y}`).join(" L ")
}

function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [query])
  return matches
}

// Higher = floatier, lower = snappier (milliseconds)
const GLIDE = 180

function useScrollProgress(ref: RefObject<HTMLElement | null>, pinned: boolean) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0
    let last = 0
    let target = 0
    let current = 0
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const read = () => {
        const el = ref.current
        if (!el) return 0
        const { top, height } = el.getBoundingClientRect()
        const vh = window.innerHeight

        if (pinned) return clamp(-top / (height - vh))

        const start = vh * 0.65              // section top here = 0%
        const end = vh - height + 48         // section top here = 100%, 48px early
        return clamp((start - top) / (start - end))
    }

    const tick = (now: number) => {
      const dt = last ? now - last : 16
      last = now
      current += (target - current) * (reduced ? 1 : 1 - Math.exp(-dt / GLIDE))
      if (Math.abs(target - current) < 0.0002) current = target
      setProgress(current)

      if (current !== target) {
        frame = requestAnimationFrame(tick)
      } else {
        frame = 0
        last = 0
      }
    }

    const onScroll = () => {
      target = read()
      if (!frame) frame = requestAnimationFrame(tick)
    }

    target = current = read()
    setProgress(current)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [ref, pinned])

  return progress
}

function StepCard({ step, index, fill }: { step: Step; index: number; fill: number }) {
  return (
    <div className="glass flex h-[4.5rem] flex-col justify-center rounded-3xl px-4">
      <h2 className="whitespace-nowrap text-sm font-semibold">
        <span className="mr-2 text-cyan-300">{index + 1}</span>
        {step.title}
      </h2>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
        <div className="h-full origin-left bg-gradient-to-r from-cyan-300 to-pink-400" style={{ transform: `scaleX(${fill})` }} />
      </div>
    </div>
  )
}

function Gradients() {
  return (
    <svg aria-hidden className="absolute h-0 w-0">
      <defs>
        <linearGradient id="trail" gradientUnits="userSpaceOnUse" x1="0" x2="100" y1="0" y2="0">
          <stop stopColor="#22d3ee" /><stop offset="0.5" stopColor="#818cf8" /><stop offset="1" stopColor="#f472b6" />
        </linearGradient>
        <linearGradient id="edge" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#22d3ee" /><stop offset="1" stopColor="#f472b6" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function DetailCard({ step, show }: { step: Step; show: boolean }) {
  return (
    <div
      className={`relative h-36 rounded-3xl glass p-4 transition duration-700 motion-reduce:transition-none ${
        show ? "scale-100 opacity-100" : "scale-95 opacity-0"
      }`}
    >
      <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible">
        <rect
          width="100%"
          height="100%"
          rx="24"
          fill="none"
          stroke="url(#edge)"
          strokeWidth="1.5"
          pathLength={1}
          strokeDasharray="1.01"
          strokeDashoffset={show ? 0 : 1.01}
          className="transition-[stroke-dashoffset] delay-150 duration-300 ease-in-out motion-reduce:transition-none"
        />
      </svg>
      <ul className="space-y-2 text-sm text-indigo-100/80">
        {step.points.map((point) => (
          <li key={point} className="flex gap-2">
            <span className="text-cyan-400">•</span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Connector({ show, className }: { show: boolean; className: string }) {
  return (
    <div aria-hidden className={`h-6 w-px bg-gradient-to-b from-cyan-300 to-pink-400 transition-transform duration-300 ${className} ${show ? "scale-y-100" : "scale-y-0"}`} />
  )
}

const ball =
  "absolute z-10 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white " +
  "shadow-[0_0_12px_4px_#a5b4fc,0_0_40px_12px_#818cf880]"

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

export default function Journey() {
  const ref = useRef<HTMLElement>(null)
  const pinned = useMedia("(min-width: 1024px) and (min-height: 700px)")
  const progress = useScrollProgress(ref, pinned)

  // Small pause at the start and end of the pinned scroll
  const x = clamp(progress * 1.1 - 0.03) * 100

  if (!pinned) {
    return (
      <section ref={ref} id="journey" className="bg-transparent px-6 py-24">
        <Gradients />
        <Shapes variant="process" />

        <div className="relative mx-auto max-w-sm">
          <div className="absolute inset-y-0 left-2 w-0.5 bg-white/10" />
          <div
            className="absolute left-2 top-0 w-0.5 bg-linear-to-b from-cyan-300 to-pink-400"
            style={{ height: `${progress * smoothstep(0, 1, progress)*100}%` }}
          />
          <div className={ball} style={{ left: 9, top: `${progress * smoothstep(0, 1, progress)*100}%` }} />

          <ol className="space-y-10 pl-10">
            {steps.map((step, i) => {
              const fill = clamp(progress * steps.length - i)
              return (
                <li key={step.title}>
                  <StepCard step={step} index={i} fill={fill} />
                  <Connector show={fill > 0.5} className="mx-auto origin-top" />
                  <DetailCard step={step} show={fill > 0.5} />
                </li>
              )
            })}
          </ol>
        </div>
      </section>
    )
  }

  return (
    <section ref={ref} id="journey" className="h-[500vh] bg-transparent">
      <Gradients />
      <div className="sticky top-0 flex h-screen items-center px-6">
        <div className="relative mx-auto h-[40rem] w-full max-w-6xl">
          <h2 className="absolute left-0 top-0 text-4xl font-semibold">How we work</h2>
          
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <path d={path} fill="none" stroke="#ffffff1f" strokeWidth={3} vectorEffect="non-scaling-stroke" />
          </svg>
          {x > 0 && (
            <>
                {/* Glow: the whole SVG is blurred, so nothing gets cut off */}
                <svg
                aria-hidden
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible opacity-50 blur-md"
                >
                <path d={tracedPath(x)} fill="none" stroke="url(#trail)" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                </svg>
                <svg
                aria-hidden
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible"
                >
                <path d={tracedPath(x)} fill="none" stroke="url(#trail)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                </svg>
            </>
            )}

          <div className={ball} style={{ left: `${x}%`, top: `${yAt(x)}%` }} />

          <ol>
            {steps.map((step, i) => {
              const fill = clamp((x - (step.x - 10)) / 20)
              const show = x >= step.x
              const above = i % 2 === 1
              return (
                <li key={step.title} className="absolute" style={{ left: `${step.x}%`, top: `${step.y}%` }}>
                  <span
                    className={`absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${
                      show ? "border-cyan-300 bg-cyan-300" : "border-white/20 bg-[#070914]"
                    }`}
                  />
                  <div
                    className={`absolute flex w-[11.5rem] -translate-x-1/2 ${
                      above ? "bottom-8 flex-col-reverse" : "top-8 flex-col"
                    }`}
                  >
                    <StepCard step={step} index={i} fill={fill} />
                    <Connector show={show} className={`mx-auto ${above ? "origin-bottom" : "origin-top"}`} />
                    <DetailCard step={step} show={show} />
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
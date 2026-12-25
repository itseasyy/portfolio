import { useRef, type CSSProperties } from "react"
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "motion/react"

type Kind = "cube" | "ring" | "triangle" | "plus" | "orb" | "code"
// kind, left %, top %, size px, parallax depth, label
type Item = [Kind, number, number, number, number, string?]

const layouts: Record<string, Item[]> = {
  landing: [
    ["cube", 10, 18, 56, 40], ["ring", 84, 22, 90, 70], ["code", 76, 76, 18, 50, "local dev = Easy"],
    ["triangle", 16, 74, 48, 90], ["plus", 66, 12, 22, 30], ["orb", 92, 60, 34, 60],
  ],
  about: [
    ["ring", 4, 12, 110, 80], ["code", 8, 86, 16, 60, "return module"], ["plus", 48, 8, 26, 50],
    ["cube", 92, 82, 48, 100], ["orb", 45, 92, 22, 40],
  ],
  works: [
    ["triangle", 90, 10, 64, 90], ["code", 68, 14, 16, 50, "task.spawn()"], ["cube", 5, 70, 44, 70],
    ["ring", 88, 78, 130, 110], ["plus", 8, 18, 24, 40], ["orb", 50, 90, 28, 60],
  ],
  process: [
    ["code", 6, 90, 15, 20, "for i = 1, 5 do"], ["cube", 92, 9, 40, 20], ["plus", 55, 6, 22, 20],
    ["ring", 3, 40, 70, 20], ["triangle", 95, 90, 40, 20], ["orb", 42, 94, 18, 20],
  ],
  payment: [
    ["ring", 88, 10, 100, 70], ["code", 70, 16, 16, 40, "deposit = 0.5"], ["cube", 4, 82, 44, 60],
    ["plus", 94, 76, 24, 40], ["orb", 46, 6, 24, 50],
  ],
  reviews: [
    ["orb", 86, 12, 36, 60], ["triangle", 5, 76, 48, 80], ["code", 70, 90, 16, 40, "rating = 5"],
    ["plus", 52, 10, 24, 30], ["ring", 92, 66, 80, 90],
  ],
  contact: [
    ["ring", 8, 25, 140, 90], ["cube", 86, 20, 60, 60], ["code", 80, 80, 16, 40, "player:Hire()"],
    ["triangle", 12, 80, 46, 70], ["orb", 70, 8, 30, 50], ["plus", 30, 10, 20, 30],
  ],
}

function Visual({ kind, size, label }: { kind: Kind; size: number; label?: string }) {
  const box = { width: size, height: size }

  if (kind === "code") {
    return <span className="whitespace-nowrap font-mono text-indigo-200/40" style={{ fontSize: size }}>{label}</span>
  }
  if (kind === "ring") return <div className="rounded-full border-2 border-cyan-300/30 border-b-pink-400/50" style={box} />
  if (kind === "orb") {
    return <div className="rounded-full bg-gradient-to-br from-white/50 via-indigo-400/30 to-transparent" style={box} />
  }
  if (kind === "plus" || kind === "triangle") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="#a5b4fc66" strokeWidth={1.5} strokeLinejoin="round" style={box}>
        <path d={kind === "plus" ? "M12 3v18M3 12h18" : "M12 3 22 20H2Z"} />
      </svg>
    )
  }

  const faces = ["", "rotateY(90deg)", "rotateY(180deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(-90deg)"]
  return (
    <div className="tumble relative" style={box}>
      {faces.map((turn) => (
        <span
          key={turn}
          className="absolute inset-0 rounded-md border border-indigo-300/40 bg-indigo-400/5"
          style={{ transform: `${turn} translateZ(${size / 2}px)` }}
        />
      ))}
    </div>
  )
}

function Shape({ item, index, progress }: { item: Item; index: number; progress: MotionValue<number> }) {
  const [kind, left, top, size, depth, label] = item
  const reduced = useReducedMotion()
  const y = useTransform(progress, [0, 1], reduced ? [0, 0] : [depth, -depth])

  return (
    <motion.div className={`absolute ${index > 2 ? "hidden sm:block" : ""}`} style={{ left: `${left}%`, top: `${top}%`, y }}>
      <div className="bob" style={{ "--time": `${6 + index}s`, animationDelay: `-${index * 1.7}s` } as CSSProperties}>
        <Visual kind={kind} size={size} label={label} />
      </div>
    </motion.div>
  )
}

export default function Shapes({ variant }: { variant: keyof typeof layouts }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden">
      {layouts[variant].map((item, i) => (
        <Shape key={i} item={item} index={i} progress={scrollYProgress} />
      ))}
    </div>
  )
}
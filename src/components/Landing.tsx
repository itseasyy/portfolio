import { useEffect, useRef, useState } from "react"
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react"
import Stars from "./Stars"
import Shapes from "./Shapes"

const name = "EasyDev"
const languages = ["Luau", "Lua", "TypeScript", "JavaScript", "C#", "Python", "GLSL", "Java"]

const DROP = 0.38 // seconds in the air
const SETTLE = 0.22 // squash and rebound
const TOTAL = DROP + SETTLE
// Scroll effects driven by JavaScript jitter on phones. Touch devices use CSS instead (see .parallax)
const TOUCH = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches
const HIT = DROP / TOTAL
const accelerate = [0.7, 0, 0.95, 0.45] as const // slow start, fast finish

function Letter({ letter, delay, plain }: { letter: string; delay: number; plain: boolean }) {
  // No echoes or filters needed with reduced motion, or once the intro is over
  if (plain) return <span aria-hidden>{letter}</span>

  return (
    <span aria-hidden className="relative inline-block">
      {/* Echoes trailing slightly behind */}
      {(TOUCH ? [] : [4, 3, 2, 1]).map((n) => (
        <motion.span
          key={n}
          className="pointer-events-none absolute inset-0"
          initial={{ scale: 9, opacity: 0, filter: "blur(2px)" }}
          animate={{ scale: 0.75, opacity: [0, 0.4 / n, 0], filter: `blur(${4 + n * 3}px)` }}
          transition={{
            delay: delay + n * 0.022,
            duration: DROP,
            ease: accelerate,
            opacity: { delay: delay + n * 0.022, duration: DROP, times: [0, 0.6, 1] },
          }}
        >
          {letter}
        </motion.span>
      ))}

      {/* The letter itself */}
      <motion.span
        className="relative inline-block"
        initial={{ scale: 9, opacity: 0, filter: "blur(0px)" }}
        animate={{
          scale: [9, 0.7, 1.2, 1],
          opacity: [0, 1, 1, 1],
          ...(!TOUCH && { filter: ["blur(0px)", "blur(14px)", "blur(0px)", "blur(0px)"] }),
        }}
        transition={{
          delay,
          duration: TOTAL,
          times: [0, HIT, 0.82, 1],
          ease: [accelerate, "easeOut", "easeInOut"],
          // Blur peaks just before contact, then snaps sharp
          filter: { delay, duration: TOTAL, times: [0, HIT * 0.92, HIT, 1], ease: "easeIn" },
        }}
      >
        {letter}
      </motion.span>
    </span>
  )
}

export default function Landing({ ready, onReady }: { ready: boolean; onReady: () => void }) {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, (v) => (reduced || TOUCH ? 0 : v * 0.5))
  const opacity = useTransform(scrollY, [0, 700], [1, TOUCH ? 1 : 0.2])

  // Stop painting the landing once the page below has fully covered it
  const section = useRef<HTMLElement>(null)
  const visibility = useTransform(scrollY, (v) =>
    !TOUCH && v > (section.current?.offsetHeight ?? Infinity) + 40 ? "hidden" : "visible",
  )

  // Removes the one-off intro effects after they've played
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => setSettled(true), 3000)
    return () => clearTimeout(timer)
  }, [ready])

  useEffect(() => {
    const timer = setTimeout(onReady, reduced ? 0 : 1200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section ref={section} id="home" className="relative h-svh min-h-[36rem] overflow-x-clip">
      <motion.div style={{ y, opacity, visibility }} className="parallax absolute inset-0 flex flex-col items-center justify-center px-4">
        {ready && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.5 }} className="absolute inset-0">
            <div className="aurora left-[5%] top-[15%] size-96 bg-indigo-500" />
            <div className="aurora bottom-[10%] right-[10%] size-80 bg-fuchsia-500" style={{ animationDelay: "-7s" }} />
            <Stars burst />
            <Shapes variant="landing" />
          </motion.div>
        )}

        {ready && !settled && !reduced && [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            aria-hidden
            className="absolute size-[90vmax] rounded-full border border-white/50"
            initial={{ scale: 0, opacity: 0.8 }}
            animate={{ scale: 1.3, opacity: 0 }}
            transition={{ duration: 2, delay: i * 0.22, ease: "easeOut" }}
          />
        ))}

        {/* Flash and shockwaves */}
{ready && !settled && !reduced && (
  <>
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ background: "radial-gradient(circle, #ffffff 0%, #818cf866 25%, transparent 65%)" }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    />
    {[0, 1, 2, 3].map((i) => (
      <motion.span
        key={i}
        aria-hidden
        className="pointer-events-none absolute size-[100vmax] rounded-full border-white"
        style={{
          borderWidth: 6 - i * 1.5,
          boxShadow: TOUCH ? undefined : "0 0 30px #a5b4fc, inset 0 0 30px #a5b4fc",
        }}
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: 1.4, opacity: 0 }}
        transition={{ duration: 1.4 + i * 0.25, delay: i * 0.12, ease: [0.1, 0.7, 0.2, 1] }}
      />
    ))}
  </>
)}

{/* Screen kick when it expands */}
<motion.div
  animate={ready && !reduced ? { x: [0, -16, 13, -8, 5, 0], y: [0, 11, -9, 5, -2, 0] } : {}}
  transition={{ duration: 0.45 }}
  className="relative"
>
  <motion.div
    animate={reduced ? {} : { y: [0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0, 7, 0] }}
    transition={{ delay: 0.38, duration: 0.56, ease: "linear" }}
  >
    <motion.h1
      aria-label={name}
      className="flex text-[clamp(3rem,13vw,8.5rem)] font-bold leading-none tracking-tighter"
      initial={{ scale: reduced ? 1 : 0.6 }}
      animate={{
        scale: ready || reduced ? 1 : 0.6,
        textShadow: ready
          ? ["0 0 80px #ffffff", "0 0 24px #818cf855"]
          : "0 0 0px #ffffff00",
      }}
      transition={{
        scale: { type: "spring", stiffness: 320, damping: 11 },
        textShadow: { duration: 1.2 },
      }}
    >
      {[...name].map((letter, i) => (
        <Letter key={i} letter={letter} delay={i * 0.08} plain={settled || !!reduced} />
      ))}
    </motion.h1>
  </motion.div>
    </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.4, type: "spring", bounce: 0.35, duration: 1 }}
          className="relative mt-6 text-center"
        >
          <p className="text-lg text-indigo-200/80">Roblox scripter building modular systems</p>
          <ul aria-label="Languages, strongest first" className="mx-auto mt-10 flex max-w-3xl flex-wrap items-baseline justify-center gap-x-5 gap-y-2">
            {languages.map((language, i) => (
              <motion.li
                key={language}
                style={{ fontSize: `${2.25 - i * 0.18}rem`, opacity: 1 - i * 0.07 }}
                className={i === 0 ? "font-bold text-yellow-400" : "font-medium"}
                animate={reduced ? {} : { y: [0, -7, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }}
              >
                {language}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </motion.div>
    </section>
  )
}
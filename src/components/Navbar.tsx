import { useEffect, useState } from "react"
import { motion, useScroll, useSpring, useTransform, useVelocity, useReducedMotion } from "motion/react"
import Glass from "./Glass"
import testimonials from "../data/testimonials.json"

const links = [
  ["home", "Home"], ["about", "About"], ["works", "Works"], ["process", "Process"],
  ...(testimonials.length ? [["reviews", "Reviews"]] : []),
  ["payment", "Payment"], ["contact", "Contact"],
]

export default function Navbar() {
  const [active, setActive] = useState("home")
  const [compact, setCompact] = useState(false)
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()

  // Fast scrolling stretches the pill, then it wobbles back
  const velocity = useVelocity(scrollY)
  const squish = useSpring(
    useTransform(velocity, (v) => (reduced ? 0 : Math.min(Math.abs(v) / 30000, 0.08))),
    { stiffness: 400, damping: 10 },
  )
  const scaleX = useTransform(squish, (s) => 1 + s)
  const scaleY = useTransform(squish, (s) => 1 - s)

  useEffect(() => scrollY.on("change", (y) => setCompact(y > 80)), [scrollY])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    )
    links.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <motion.nav
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-2"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", bounce: 0.5, duration: 1 }}
    >
      <motion.div style={{ scaleX, scaleY }} animate={{ scale: compact ? 0.92 : 1 }}>
        <Glass className="rounded-full p-1.5">
          <ul className="flex">
            {links.map(([id, label]) => (
              <li key={id} className={id === "reviews" ? "hidden sm:block" : ""}>
                <motion.a
                  href={`#${id}`}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.88 }}
                  className="relative block rounded-full px-1.5 py-2 text-xs font-medium min-[420px]:px-2.5 min-[420px]:text-[13px] sm:px-4 sm:text-sm"
                >
                  {active === id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-white/20 shadow-[inset_0_1px_1px_#fff8]"
                      transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </motion.a>
              </li>
            ))}
          </ul>
        </Glass>
      </motion.div>
    </motion.nav>
  )
}
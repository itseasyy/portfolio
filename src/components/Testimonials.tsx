import { motion } from "motion/react"
import Shapes from "./Shapes"
import data from "../data/testimonials.json"

type Testimonial = { username: string; testimonial: string; rating: number }

const testimonials: Testimonial[] = data

// "Cool_Builder" and "CoolBuilder" become CB, "itseasy" becomes I
function initials(username: string) {
  const words = username
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[\s._-]+/)
    .filter(Boolean)
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join("")
}

function Rating({ value }: { value: number }) {
  // Whole stars from 0 to 5
  const filled = Math.min(5, Math.max(0, Math.round(value)))

  return (
    <div role="img" aria-label={`Rated ${filled} out of 5`} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} aria-hidden viewBox="0 0 24 24" className={`size-4 ${n <= filled ? "fill-yellow-400" : "fill-white/15"}`}>
          <path d="m12 2 3 6.3 6.9.9-5 4.8 1.2 6.8L12 17.5l-6.1 3.3L7.1 14l-5-4.8 6.9-.9z" />
        </svg>
      ))}
    </div>
  )
}

export default function Testimonials() {
  // Stays hidden until testimonials.json has entries
  if (testimonials.length === 0) return null

  return (
    <section id="reviews" className="relative mx-auto max-w-6xl px-6 py-24">
      <Shapes variant="reviews" />
      <div className="aurora right-0 top-24 size-80 bg-fuchsia-500" />
      <h2 className="relative text-4xl font-semibold sm:text-6xl">Testimonials</h2>

      <ul className="relative mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((item, i) => (
          <motion.li
            key={`${item.username}-${i}`}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover={{ y: -8 }}
            transition={{ type: "spring", bounce: 0.35, duration: 0.6 }}
            className="flex flex-col rounded-3xl border border-white/10 bg-white/5 p-5"
          >
            <div className="flex items-center gap-3">
              <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan-300 to-pink-400 font-semibold text-black">
                {initials(item.username)}
              </span>
              <div className="min-w-0">
                <h3 className="truncate font-semibold">{item.username}</h3>
                <Rating value={item.rating} />
              </div>
            </div>
            <blockquote className="mt-4 text-sm break-words text-indigo-100/70">{item.testimonial}</blockquote>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
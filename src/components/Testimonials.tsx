import { useState } from "react"
import { useReducedMotion } from "motion/react"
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

// Cards are a fixed size so the loop lines up. Long text is cut off after four lines.
function Card({ item }: { item: Testimonial }) {
  return (
    <div className="h-48 w-72 overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center gap-3">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan-300 to-pink-400 font-semibold text-black">
          {initials(item.username)}
        </span>
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{item.username}</h3>
          <Rating value={item.rating} />
        </div>
      </div>
      <blockquote className="mt-4 line-clamp-4 text-sm break-words text-indigo-100/70">{item.testimonial}</blockquote>
    </div>
  )
}

// One tile of the wall, repeating testimonials until it's bigger than the window
function buildTile(columns: number) {
  // An even number of rows keeps the brick offset lined up when the tile repeats
  const rows = 2 * Math.max(2, Math.ceil(testimonials.length / columns / 2))
  return Array.from({ length: rows * columns }, (_, i) => {
    // With only a few, shift each row so the same one isn't stacked in a column
    const shift = testimonials.length <= columns ? Math.floor(i / columns) : 0
    return testimonials[(i + shift) % testimonials.length]
  })
}

function Wall() {
  const [columns] = useState(() => (window.matchMedia("(max-width: 639px)").matches ? 2 : 4))
  const tile = buildTile(columns)
  // Longer walls take longer, so the speed stays about the same
  const seconds = Math.max(columns * 312, (tile.length / columns) * 216) / 30

  return (
    // Two nested masks fade the sides, then the top and bottom
    <div aria-hidden className="[mask-image:linear-gradient(to_right,transparent,#000_15%,#000_85%,transparent)]">
      <div className="h-[32rem] max-h-[75svh] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]">
        {/* Four copies of the tile: sliding by half its size lands on an identical view */}
        <div className="pan grid w-max grid-cols-2" style={{ animationDuration: `${seconds}s` }}>
          {[0, 1, 2, 3].map((copy) => (
            <div key={copy} className="grid gap-6 pr-6 pb-6" style={{ gridTemplateColumns: `repeat(${columns}, max-content)` }}>
              {tile.map((item, i) => (
                // Every other row slides over by half a card and half a gap, like bricks
                <div key={i} className={Math.floor(i / columns) % 2 ? "-translate-x-32" : "translate-x-3"}>
                  <Card item={item} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Testimonials() {
  const reduced = useReducedMotion()

  // Stays hidden until testimonials.json has entries
  if (testimonials.length === 0) return null

  return (
    <section id="reviews" className="relative mx-auto max-w-6xl px-6 py-24">
      <Shapes variant="reviews" />
      <div className="aurora right-0 top-24 size-80 bg-fuchsia-500" />
      <h2 className="relative text-4xl font-semibold sm:text-6xl">Testimonials</h2>

      <div className="relative mt-10">
        {!reduced && <Wall />}

        {/* Each testimonial once: a still list for reduced motion, otherwise for screen readers only */}
        <ul className={reduced ? "flex max-h-[32rem] flex-wrap gap-6 overflow-y-auto" : "sr-only"}>
          {testimonials.map((item, i) => (
            <li key={i}>
              <Card item={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
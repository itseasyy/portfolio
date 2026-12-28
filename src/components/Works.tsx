import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import Glass from "./Glass"
import data from "../data/works.json"
import Shapes from "./Shapes"
import Media from "./Media"

type Work = { name: string; description: string; tags: string[]; image?: string; video?: string; link?: string }
// A { "section": "Name" } entry starts a new group. Works after it belong to that group.
type Entry = Work | { section: string }
type Group = { title?: string; works: Work[] }

const groups = (data as Entry[]).reduce<Group[]>(
  (list, entry) => {
    if ("section" in entry) list.push({ title: entry.section, works: [] })
    else list[list.length - 1].works.push(entry)
    return list
  },
  [{ works: [] }], // for any works listed before the first section
)
const filters = ["All", ...new Set(groups.flatMap((g) => g.works).flatMap((w) => w.tags))]
const asset = (path: string) => (path.startsWith("https") ? path : import.meta.env.BASE_URL + path)

// Height of the list before "View All" is pressed, in pixels
const LIMIT = 896

export default function Works() {
  const [filter, setFilter] = useState("All")
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  // Which directions have more filters out of view
  const [more, setMore] = useState({ left: false, right: false })
  const checkMore = () => {
    const el = bar.current!
    const left = el.scrollLeft > 1
    const right = el.scrollLeft < el.scrollWidth - el.clientWidth - 1
    setMore((now) => (now.left === left && now.right === right ? now : { left, right }))
  }
  useEffect(() => {
    const observer = new ResizeObserver(checkMore)
    observer.observe(bar.current!)
    return () => observer.disconnect()
  }, [])

  const edge = (on: boolean) => (on ? "transparent 1.75rem, #000 4rem" : "#000 0")
  const barFade = `linear-gradient(to right, ${edge(more.left)}, ${more.right ? "#000 calc(100% - 4rem), transparent calc(100% - 1.75rem)" : "#000 100%"})`

  // Lets a mouse wheel scroll the filters sideways, since the scrollbar is hidden
  useEffect(() => {
    const el = bar.current!
    const onWheel = (e: WheelEvent) => {
      const max = el.scrollWidth - el.clientWidth
      // At either end, let the page scroll as usual
      if (e.deltaY < 0 ? el.scrollLeft <= 0 : el.scrollLeft >= max - 1) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [])

  const shown = groups
    .map((group, id) => ({ ...group, id, works: group.works.filter((w) => filter === "All" || w.tags.includes(filter)) }))
    .filter((group) => group.works.length > 0)

  // Only offer "View All" when something is actually cut off
  useEffect(() => {
    const el = list.current!
    const observer = new ResizeObserver(() => setOverflows(el.offsetHeight > LIMIT))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const toggle = () => {
    if (expanded) document.getElementById("works")?.scrollIntoView()
    setExpanded(!expanded)
  }

  const clipped = overflows && !expanded
  const fade = clipped ? "linear-gradient(to bottom, #000 70%, transparent)" : undefined

  return (
    <section id="works" className="relative mx-auto max-w-6xl px-6 py-24">
      <Shapes variant="works" />

      <div className="aurora right-0 top-20 size-80 bg-violet-500" />
      <h2 className="relative text-4xl font-semibold sm:text-6xl">Works</h2>

      <Glass className="mt-8 w-fit max-w-full rounded-full p-1.5">
        {/* One row that scrolls sideways, with the scrollbar hidden */}
        <div className="relative">
        <motion.div ref={bar} layoutScroll onScroll={checkMore} style={{ maskImage: barFade, WebkitMaskImage: barFade }} className="flex gap-1 overflow-x-auto overscroll-x-contain rounded-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {filters.map((tag) => (
            <motion.button
              key={tag}
              onClick={() => setFilter(tag)}
              aria-pressed={filter === tag}
              whileTap={{ scale: 0.88 }}
              className="relative shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium"
            >
              {filter === tag && (
                <motion.span
                  layoutId="filter-pill"
                  className="absolute inset-0 rounded-full bg-white/20 shadow-[inset_0_1px_1px_#fff8]"
                  transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
                />
              )}
              <span className="relative">{tag}</span>
            </motion.button>
          ))}
        </motion.div>

        {([["left", -1, "left-0", "M15 6l-6 6 6 6"], ["right", 1, "right-0", "M9 6l6 6-6 6"]] as const).map(
          ([side, direction, position, arrow]) =>
            more[side] && (
              <button
                key={side}
                onClick={() => bar.current!.scrollBy({ left: direction * bar.current!.clientWidth * 0.6, behavior: "smooth" })}
                aria-label={`Scroll filters ${side}`}
                className={`absolute inset-y-0 my-auto grid size-7 cursor-pointer place-items-center rounded-full bg-white/20 shadow-[inset_0_1px_1px_#fff8] ${position}`}
              >
                <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4">
                  <path d={arrow} />
                </svg>
              </button>
            ),
        )}
        </div>
      </Glass>

      {/* The top padding leaves room for cards to lift on hover */}
      <div
        className="relative mt-8 overflow-clip pt-2"
        style={{ maxHeight: expanded ? undefined : LIMIT, maskImage: fade, WebkitMaskImage: fade }}
        // Tabbing to something that's cut off opens the full list
        onFocusCapture={(e) => {
          if (clipped && e.target.getBoundingClientRect().bottom > e.currentTarget.getBoundingClientRect().bottom) setExpanded(true)
        }}
      >
        <div ref={list} className="space-y-12">
          {shown.map((group) => (
            <div key={group.id}>
              {group.title && (
                <div className="mb-6 flex items-center gap-4">
                  <h3 className="text-2xl font-semibold">{group.title}</h3>
                  <div aria-hidden className="h-px flex-1 bg-gradient-to-r from-cyan-300/60 via-pink-400/30 to-transparent" />
                </div>
              )}
              <motion.ul layout className="relative grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {group.works.map((work) => (
                    <motion.li
                      layout
                      key={work.name}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      whileHover={{ y: -8 }}
                      transition={{ type: "spring", bounce: 0.35, duration: 0.6 }}
                      className="overflow-hidden rounded-3xl border border-white/10 bg-white/5"
                    >
                      <div className="bg-gradient-to-br from-indigo-900 to-slate-900">
                        {work.video ? (
                          <Media src={asset(work.video)} poster={work.image && asset(work.image)} title={work.name} />
                        ) : work.image ? (
                          <img src={asset(work.image)} alt={work.name} loading="lazy" className="aspect-video w-full object-cover" />
                        ) : (
                          <div className="aspect-video" />
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="text-xl font-semibold">
                          {work.link ? <a href={work.link} className="hover:text-yellow-400">{work.name}</a> : work.name}
                        </h3>
                        <p className="mt-2 text-sm text-indigo-100/70">{work.description}</p>
                        <ul className="mt-4 flex flex-wrap gap-2 text-xs">
                          {work.tags.map((tag) => (
                            <li key={tag} className="rounded-full border border-white/15 px-3 py-1">{tag}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            </div>
          ))}
        </div>
      </div>

      {overflows && (
        <div className="relative mt-6 flex justify-center">
          <motion.button onClick={toggle} aria-expanded={expanded} whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.92 }}>
            <Glass className="cursor-pointer rounded-full px-6 py-3 font-medium">{expanded ? "Show less" : "View All"}</Glass>
          </motion.button>
        </div>
      )}
    </section>
  )
}
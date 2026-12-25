import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import Glass from "./Glass"
import data from "../data/works.json"
import Shapes from "./Shapes"
import Media from "./Media"

type Work = { name: string; description: string; tags: string[]; image?: string; video?: string; link?: string }

const works: Work[] = data
const filters = ["All", ...new Set(works.flatMap((w) => w.tags))]
const asset = (path: string) => (path.startsWith("https") ? path : import.meta.env.BASE_URL + path)

export default function Works() {
  const [filter, setFilter] = useState("All")
  const shown = works.filter((w) => filter === "All" || w.tags.includes(filter))

  return (
    <section id="works" className="relative mx-auto max-w-6xl px-6 py-24">
      <Shapes variant="works" />

      <div className="aurora right-0 top-20 size-80 bg-violet-500" />
      <h2 className="relative text-4xl font-semibold sm:text-6xl">Works</h2>

      <Glass className="mt-8 w-fit max-w-full rounded-3xl p-1.5">
        <div className="flex flex-wrap gap-1">
          {filters.map((tag) => (
            <motion.button
              key={tag}
              onClick={() => setFilter(tag)}
              aria-pressed={filter === tag}
              whileTap={{ scale: 0.88 }}
              className="relative cursor-pointer rounded-full px-4 py-2 text-sm font-medium"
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
        </div>
      </Glass>

      <motion.ul layout className="relative mt-10 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((work) => (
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
    </section>
  )
}
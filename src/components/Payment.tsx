import { motion } from "motion/react"
import Glass from "./Glass"
import Shapes from "./Shapes"

type Item = { title: string; detail: string }

const rates = [
  { period: "Hourly", unit: "per hour", usd: "$15", robux: "5,000" },
  { period: "Weekly", unit: "per week", usd: "$200", robux: "80,000" },
  { period: "Monthly", unit: "per month", usd: "$800", robux: "200,000" },
]

const accepted: Item[] = [
  { title: "USD", detail: "Through PayPal, Remitly or Elevate Pay." },
  { title: "Robux", detail: "3,000 minimum." },
  { title: "Percentage pay", detail: "Only if the game has steady revenue." },
]

const rejected: Item[] = [
  { title: "Zelle, Cash App or Wise", detail: "Please use PayPal, Remitly or Elevate Pay instead." },
  { title: "Robux below 3,000", detail: "I won't take on work for less." },
  { title: "Percentage pay without steady revenue", detail: "A share of future earnings isn't enough." },
]

const lists = [
  { heading: "What I accept", items: accepted, mark: "M5 13l4 4L19 7", tone: "bg-cyan-300/15 text-cyan-300" },
  { heading: "What I don't accept", items: rejected, mark: "M6 6l12 12M18 6 6 18", tone: "bg-pink-400/15 text-pink-400" },
]

const reveal = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
}

export default function Payment() {
  return (
    <section id="payment" className="relative mx-auto max-w-6xl px-6 py-24">
      <Shapes variant="payment" />
      <div className="aurora left-0 top-32 size-80 bg-indigo-500" />

      <div className="relative">
        <h2 className="text-4xl font-semibold sm:text-6xl">Payment</h2>
        <p className="mt-4 max-w-xl text-lg text-indigo-100/70">How I like to get paid, so we're on the same page before we start.</p>

        <h3 className="mt-10 text-2xl font-semibold">Rates and one-time commissions</h3>
        <p className="mt-2 max-w-2xl text-indigo-100/70">
          I work both ways. Hire me at an hourly, weekly or monthly rate, or commission me for a one-time project.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {rates.map((rate, i) => (
            <motion.div
              key={rate.period}
              {...reveal}
              transition={{ type: "spring", bounce: 0.35, duration: 0.8, delay: i * 0.1 }}
              className="rounded-3xl border border-white/10 bg-white/5 p-6"
            >
              <h4 className="text-lg font-medium">{rate.period}</h4>
              <p className="mt-3 text-4xl font-semibold text-cyan-300">{rate.usd}</p>
              <p className="mt-1 text-xl font-semibold text-pink-400">or {rate.robux} Robux</p>
              <p className="mt-2 text-sm text-indigo-100/60">{rate.unit}</p>
            </motion.div>
          ))}
        </div>

        <motion.div {...reveal} transition={{ type: "spring", bounce: 0.35, duration: 0.8 }} className="mt-6">
          <Glass className="rounded-3xl p-6 sm:p-8">
            <h3 className="text-2xl font-semibold">Upfront payment first</h3>
            <p className="mt-2 text-indigo-100/70">
              I start every project with one small task, free of charge. It's a real part of your project, so you can see my skills and speed and we can agree on the direction. I continue once I've received an upfront payment, 50% by default, which we can discuss.
            </p>
            <div aria-hidden className="mt-5 flex h-2 overflow-hidden rounded-full bg-white/10">
              <div className="w-1/2 bg-gradient-to-r from-cyan-300 to-pink-400" />
            </div>
            <div aria-hidden className="mt-2 grid grid-cols-2 text-xs text-indigo-100/60">
              <span>50% upfront</span>
              <span className="text-right">covers 50% of the work</span>
            </div>
          </Glass>
        </motion.div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {lists.map((list, i) => (
            <motion.div
              key={list.heading}
              {...reveal}
              transition={{ type: "spring", bounce: 0.35, duration: 0.8, delay: i * 0.1 }}
              className="rounded-3xl border border-white/10 bg-white/5 p-6"
            >
              <h3 className="text-2xl font-semibold">{list.heading}</h3>
              <ul className="mt-5 space-y-4">
                {list.items.map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full ${list.tone}`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4">
                        <path d={list.mark} />
                      </svg>
                    </span>
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-indigo-100/70">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}